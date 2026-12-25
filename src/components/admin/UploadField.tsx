"use client";
import { useId, useState } from "react";
import { Upload } from "lucide-react";
import { api } from "./client";

export function UploadField({ value, onChange, accept, id, placeholder = "/uploads/… or https://…" }: {
  value: string;
  onChange: (url: string, fileName?: string) => void;
  accept: string;
  id?: string;
  placeholder?: string;
}) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      const result = await api<{ url: string; name: string }>("/api/admin/upload", "POST", form);
      onChange(result.url, result.name);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const isImage = /\.(png|jpe?g|webp|gif|svg)$/i.test(value);
  return (
    <div>
      <div className="flex items-center gap-2">
        {isImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-10 w-14 rounded border border-slate-200 bg-slate-50 object-contain" />
        )}
        <input id={id} className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        <label htmlFor={inputId} className="btn-outline shrink-0 cursor-pointer !px-3 !py-2">
          <Upload className="h-4 w-4" /> {busy ? "Uploading…" : "Upload"}
        </label>
        <input id={inputId} type="file" accept={accept} className="sr-only" disabled={busy}
          onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}

export const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif";
export const FILE_ACCEPT = ".pdf,.dwg,.dxf,.jpg,.jpeg,.png,.webp,.mp4";
