"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { RESOURCES, type Field, type ResourceKey } from "@/lib/resources";
import { api, type ApiError } from "./client";
import { FILE_ACCEPT, IMAGE_ACCEPT, UploadField } from "./UploadField";

// Only needed once the editor opens the Preview tab.
const Markdown = dynamic(() => import("@/components/ui/Markdown").then((m) => m.Markdown), {
  ssr: false,
  loading: () => <p className="text-sm text-slate-500">Loading preview…</p>,
});

type Row = Record<string, string>;
type Values = Record<string, unknown>;
export type Options = Record<string, { value: string; label: string }[]>;

function initialValue(field: Field, record: Values | null): unknown {
  const value = record?.[field.name];
  switch (field.type) {
    case "boolean": return (value as boolean | undefined) ?? field.default ?? false;
    case "number": return value ?? "";
    case "multirelation": return value ?? [];
    case "specs": return ((value as Row[] | undefined) ?? []).map((r) => ({ label: r.label, value: r.value }));
    case "images": return ((value as Row[] | undefined) ?? []).map((r) => ({ url: r.url, alt: r.alt }));
    case "files": return ((value as Row[] | undefined) ?? []).map((r) => ({ type: r.type, label: r.label, url: r.url }));
    default: return value ?? field.default ?? "";
  }
}

export function ResourceForm({ resource, record, options, readOnly }: {
  resource: ResourceKey;
  record: Values | null;
  options: Options;
  readOnly: boolean;
}) {
  const config = RESOURCES[resource];
  const router = useRouter();
  const [values, setValues] = useState<Values>(() => Object.fromEntries(config.fields.map((f) => [f.name, initialValue(f as Field, record)])));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (name: string, value: unknown) => setValues((v) => ({ ...v, [name]: value }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      await api(`/api/admin/${resource}${record ? `/${record.id}` : ""}`, record ? "PATCH" : "POST", values);
      router.push(`/admin/${resource}`);
      router.refresh();
    } catch (error) {
      setErrors((error as ApiError).fields ?? {});
      setMessage((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card max-w-4xl p-6">
      <fieldset disabled={readOnly || busy} className="grid gap-5">
        {(config.fields as Field[]).map((field) => (
          <FieldInput key={field.name} field={field} value={values[field.name]} onChange={(v) => set(field.name, v)} options={field.source ? options[field.source] : undefined} error={errors[field.name]} />
        ))}
      </fieldset>
      {message && <p role="alert" className="field-error mt-4 text-sm">{message}</p>}
      <div className="sticky bottom-0 -mx-6 -mb-6 mt-6 flex gap-3 rounded-b-xl border-t border-slate-200 bg-white px-6 py-4">
        {!readOnly && <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>}
        <button type="button" className="btn-outline" onClick={() => router.push(`/admin/${resource}`)}>{readOnly ? "Back" : "Cancel"}</button>
      </div>
    </form>
  );
}

function FieldInput({ field, value, onChange, options, error }: {
  field: Field;
  value: unknown;
  onChange: (value: unknown) => void;
  options?: { value: string; label: string }[];
  error?: string;
}) {
  const id = `f-${field.name}`;
  const [preview, setPreview] = useState(false);
  const text = String(value ?? "");
  let control;

  switch (field.type) {
    case "boolean":
      return (
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--color-primary))]" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          {field.label}
        </label>
      );
    case "textarea":
      control = <textarea id={id} rows={3} className="input" value={text} maxLength={field.max} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "markdown":
      control = (
        <div>
          <div className="mb-1 flex gap-3 text-xs font-semibold">
            <button type="button" className={preview ? "text-slate-500" : "text-primary underline"} onClick={() => setPreview(false)}>Write</button>
            <button type="button" className={preview ? "text-primary underline" : "text-slate-500"} onClick={() => setPreview(true)}>Preview</button>
            <span className="font-normal text-slate-500">## heading · **bold** · - list · [link](/path)</span>
          </div>
          {preview ? <div className="min-h-40 rounded-md border border-slate-200 p-4"><Markdown className="prose-sm">{text || "_Nothing to preview_"}</Markdown></div>
            : <textarea id={id} rows={12} className="input font-mono" value={text} maxLength={field.max} onChange={(e) => onChange(e.target.value)} />}
        </div>
      );
      break;
    case "number":
      control = <input id={id} type="number" min={field.min ?? 0} max={field.max} className="input" value={text} required={field.required} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "select":
      control = (
        <select id={id} className="input" value={text} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
      break;
    case "relation":
      control = (
        <select id={id} className="input" value={text} onChange={(e) => onChange(e.target.value)}>
          <option value="">{field.required ? "Select…" : "None"}</option>
          {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
      break;
    case "multirelation": {
      const selected = value as string[];
      control = (
        <div className="grid max-h-56 gap-1 overflow-y-auto rounded-md border border-slate-200 p-3 sm:grid-cols-2">
          {options?.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selected.includes(o.value)}
                onChange={(e) => onChange(e.target.checked ? [...selected, o.value] : selected.filter((v) => v !== o.value))} />
              {o.label}
            </label>
          ))}
        </div>
      );
      break;
    }
    case "image":
    case "file":
      control = <UploadField id={id} value={text} onChange={onChange} accept={field.type === "image" ? IMAGE_ACCEPT : FILE_ACCEPT} />;
      break;
    case "specs":
    case "images":
    case "files":
      control = <Repeater type={field.type} rows={value as Row[]} onChange={onChange} />;
      break;
    default:
      control = <input id={id} className="input" value={text} maxLength={field.max} required={field.required} onChange={(e) => onChange(e.target.value)} />;
  }

  return (
    <div>
      <label htmlFor={id} className="label">{field.label}{field.required && <span className="text-accent"> *</span>}</label>
      {control}
      {field.help && <p className="mt-1 text-xs text-slate-500">{field.help}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function Repeater({ type, rows, onChange }: { type: "specs" | "images" | "files"; rows: Row[]; onChange: (rows: Row[]) => void }) {
  const blank: Row = type === "specs" ? { label: "", value: "" } : type === "images" ? { url: "", alt: "" } : { type: "DATASHEET", label: "", url: "" };
  const update = (i: number, patch: Row) => onChange(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  const move = (i: number, step: number) => {
    const next = [...rows];
    const [row] = next.splice(i, 1);
    next.splice(i + step, 0, row!);
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2 rounded-md border border-slate-200 bg-background p-2">
          <div className="grid flex-1 gap-2">
            {type === "specs" && (
              <div className="grid grid-cols-2 gap-2">
                <input aria-label="Specification name" className="input" placeholder="e.g. Density" value={row.label} onChange={(e) => update(i, { label: e.target.value })} />
                <input aria-label="Specification value" className="input" placeholder="e.g. 40 ± 2 kg/m³" value={row.value} onChange={(e) => update(i, { value: e.target.value })} />
              </div>
            )}
            {type === "images" && (
              <>
                <UploadField value={row.url ?? ""} accept={IMAGE_ACCEPT} onChange={(url) => update(i, { url })} />
                <input aria-label="Alt text" className="input" placeholder="Alt text (describe the photo)" value={row.alt} onChange={(e) => update(i, { alt: e.target.value })} />
              </>
            )}
            {type === "files" && (
              <>
                <div className="grid grid-cols-[150px_1fr] gap-2">
                  <select aria-label="File type" className="input" value={row.type} onChange={(e) => update(i, { type: e.target.value })}>
                    <option value="DATASHEET">Datasheet</option><option value="BROCHURE">Brochure</option><option value="CAD">CAD drawing</option>
                  </select>
                  <input aria-label="File label" className="input" placeholder="Label" value={row.label} onChange={(e) => update(i, { label: e.target.value })} />
                </div>
                <UploadField value={row.url ?? ""} accept=".pdf,.dwg,.dxf" onChange={(url) => update(i, { url })} />
              </>
            )}
          </div>
          <div className="flex">
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="p-1.5 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="p-1.5 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" aria-label="Remove" onClick={() => onChange(rows.filter((_, n) => n !== i))} className="p-1.5 text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
      <button type="button" className="btn-outline !px-3 !py-1.5" onClick={() => onChange([...rows, blank])}>
        <Plus className="h-4 w-4" /> Add {type === "specs" ? "specification" : type === "images" ? "image" : "file"}
      </button>
    </div>
  );
}
