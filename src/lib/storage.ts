// Local-disk storage. To move to S3/R2/Vercel Blob, reimplement saveUpload/readUpload
// and keep the same signatures; nothing else in the app touches the filesystem.
import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { slugify } from "./utils";

const ROOT = path.join(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  pdf: "application/pdf",
  dwg: "application/acad",
  dxf: "application/dxf",
  mp4: "video/mp4",
};

function looksLike(ext: string, b: Buffer): boolean {
  const ascii = (from: number, to: number) => b.subarray(from, to).toString("latin1");
  switch (ext) {
    case "jpg":
    case "jpeg": return b[0] === 0xff && b[1] === 0xd8;
    case "png": return ascii(1, 4) === "PNG";
    case "gif": return ascii(0, 3) === "GIF";
    case "webp": return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "pdf": return ascii(0, 5) === "%PDF-";
    case "mp4": return ascii(4, 8) === "ftyp";
    case "dwg": return ascii(0, 2) === "AC";
    default: return true; // dxf is plain text
  }
}

export async function saveUpload(file: File): Promise<string> {
  const ext = path.extname(file.name).slice(1).toLowerCase();
  if (!MIME[ext]) throw new Error(`File type .${ext || "?"} is not allowed.`);
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) throw new Error("File must be between 1 byte and 25 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLike(ext, bytes)) throw new Error(`File contents do not match the .${ext} extension.`);
  const folder = new Date().toISOString().slice(0, 7);
  const name = `${slugify(path.basename(file.name, path.extname(file.name))) || "file"}-${randomUUID().slice(0, 8)}.${ext}`;
  await mkdir(path.join(ROOT, folder), { recursive: true });
  await writeFile(path.join(ROOT, folder, name), bytes);
  return `/uploads/${folder}/${name}`;
}

export async function readUpload(segments: string[]): Promise<{ body: Buffer; type: string } | null> {
  const target = path.resolve(ROOT, ...segments);
  if (!target.startsWith(ROOT + path.sep)) return null;
  const type = MIME[path.extname(target).slice(1).toLowerCase()];
  if (!type) return null;
  try {
    return { body: await readFile(target), type };
  } catch {
    return null;
  }
}
