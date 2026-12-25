"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/components/admin/client";

export function LeadActions({ id, status, notes, statuses, readOnly }: { id: string; status: string; notes: string; statuses: string[]; readOnly: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [note, setNote] = useState(notes);

  async function run(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-2">
      <select aria-label="Status" className="input !py-1" value={status} disabled={readOnly}
        onChange={(e) => void run(() => api(`/api/admin/leads/${id}`, "PATCH", { status: e.target.value }))}>
        {statuses.map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}
      </select>
      <textarea aria-label="Internal notes" rows={2} className="input text-xs" placeholder="Internal notes (saved on blur)" value={note} disabled={readOnly}
        onChange={(e) => setNote(e.target.value)}
        onBlur={() => note !== notes && void run(() => api(`/api/admin/leads/${id}`, "PATCH", { notes: note }))} />
      {!readOnly && (
        <button type="button" className="text-xs text-red-600 underline"
          onClick={() => { if (window.confirm("Delete this lead permanently?")) void run(() => api(`/api/admin/leads/${id}`, "DELETE")); }}>
          Delete
        </button>
      )}
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}
