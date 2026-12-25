"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { RESOURCES, type Resource, type ResourceKey } from "@/lib/resources";
import { api } from "./client";

type Item = Record<string, unknown> & { id: string };

const read = (item: Item, path: string): string =>
  String(path.split(".").reduce<unknown>((obj, key) => (obj as Record<string, unknown> | null)?.[key], item) ?? "");

export function ResourceTable({ resource, items, readOnly }: { resource: ResourceKey; items: Item[]; readOnly: boolean }) {
  const config: Resource = RESOURCES[resource];
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const move = (index: number, step: number) => {
    const ids = items.map((i) => i.id);
    [ids[index], ids[index + step]] = [ids[index + step]!, ids[index]!];
    void run(() => api(`/api/admin/${resource}/reorder`, "POST", { ids }));
  };

  const needle = query.trim().toLowerCase();
  const visible = needle ? items.filter((item) => config.search.some((key) => read(item, key).toLowerCase().includes(needle))) : items;
  const canOrder = config.orderable && !readOnly && !needle;

  return (
    <div>
      <input type="search" aria-label="Search" placeholder={`Search ${config.label.toLowerCase()}…`} className="input mb-3 max-w-xs" value={query} onChange={(e) => setQuery(e.target.value)} />
      {error && <p role="alert" className="field-error mb-2 text-sm">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-background text-left text-xs uppercase text-slate-500">
            <tr>
              {config.orderable && <th className="w-20 px-3 py-2">Order</th>}
              {config.columns.map((c) => <th key={c.name} className="px-3 py-2">{c.label}</th>)}
              {config.toggles.map((t) => <th key={t} className="px-3 py-2">{t}</th>)}
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const index = items.indexOf(item);
              const title = read(item, config.titleField);
              return (
                <tr key={item.id} className="border-t border-slate-100">
                  {config.orderable && (
                    <td className="whitespace-nowrap px-3 py-2">
                      <button type="button" aria-label={`Move ${title} up`} disabled={!canOrder || busy || index === 0} onClick={() => move(index, -1)} className="p-1 disabled:opacity-25"><ArrowUp className="h-4 w-4" /></button>
                      <button type="button" aria-label={`Move ${title} down`} disabled={!canOrder || busy || index === items.length - 1} onClick={() => move(index, 1)} className="p-1 disabled:opacity-25"><ArrowDown className="h-4 w-4" /></button>
                    </td>
                  )}
                  {config.columns.map((c) => (
                    <td key={c.name} className="max-w-xs truncate px-3 py-2">
                      {c.name === config.titleField ? <Link href={`/admin/${resource}/${item.id}`} className="font-semibold text-primary hover:underline">{title}</Link> : read(item, c.name) || "—"}
                    </td>
                  ))}
                  {config.toggles.map((t) => (
                    <td key={t} className="px-3 py-2">
                      <button type="button" role="switch" aria-checked={Boolean(item[t])} aria-label={`${t}: ${title}`} disabled={readOnly || busy}
                        onClick={() => void run(() => api(`/api/admin/${resource}/${item.id}`, "PATCH", { [t]: !item[t] }))}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${item[t] ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>
                        {item[t] ? "Yes" : "No"}
                      </button>
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    <Link href={`/admin/${resource}/${item.id}`} aria-label={`Edit ${title}`} className="inline-block p-1.5 text-primary"><Pencil className="h-4 w-4" /></Link>
                    {!readOnly && (
                      <button type="button" aria-label={`Delete ${title}`} disabled={busy} className="p-1.5 text-red-600"
                        onClick={() => { if (window.confirm(`Delete "${title}"? This cannot be undone.`)) void run(() => api(`/api/admin/${resource}/${item.id}`, "DELETE")); }}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && <tr><td colSpan={12} className="px-3 py-8 text-center text-slate-500">Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
