import { NextResponse } from "next/server";
import { adminRoute, EDIT_ROLES, HttpError } from "@/lib/api";
import { MAX_UPLOAD_BYTES, saveUpload } from "@/lib/storage";

export const POST = adminRoute<unknown>(EDIT_ROLES, async (req) => {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 100_000) {
    throw new HttpError(413, "File must be 25 MB or smaller.");
  }
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No file received.");
  try {
    return NextResponse.json({ url: await saveUpload(file), name: file.name });
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Upload failed.");
  }
});
