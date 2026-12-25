// `next start` only serves files that were in /public at build time, so files
// uploaded afterwards are streamed from here.
import { readUpload } from "@/lib/storage";

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const file = await readUpload(path);
  if (!file) return new Response("Not found", { status: 404 });
  const download = file.type === "application/acad" || file.type === "application/dxf";
  return new Response(new Uint8Array(file.body), {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      ...(download ? { "Content-Disposition": "attachment" } : {}),
    },
  });
}
