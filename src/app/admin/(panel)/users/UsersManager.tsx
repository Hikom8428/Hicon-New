"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/components/admin/client";

interface User { id: string; name: string; email: string; role: string; active: boolean }
const ROLES = ["ADMIN", "EDITOR", "VIEWER"];

export function UsersManager({ users, meId }: { users: User[]; meId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function run(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      router.refresh();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await run(() => api("/api/admin/users", "POST", Object.fromEntries(new FormData(form))))) form.reset();
  }

  return (
    <div className="max-w-4xl space-y-6">
      {error && <p role="alert" className="field-error text-sm">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <tbody>
            {users.map((u) => {
              const me = u.id === meId;
              return (
                <tr key={u.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-2"><span className="font-semibold">{u.name}</span>{me && " (you)"}<span className="block text-xs text-slate-500">{u.email}</span></td>
                  <td className="px-3 py-2">
                    <select aria-label={`Role for ${u.name}`} className="input !py-1" value={u.role} disabled={me}
                      onChange={(e) => void run(() => api(`/api/admin/users/${u.id}`, "PATCH", { role: e.target.value }))}>
                      {ROLES.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-3 py-2 text-right">
                    {!me && (
                      <span className="flex justify-end gap-3 text-xs font-semibold underline">
                        <button type="button" onClick={() => void run(() => api(`/api/admin/users/${u.id}`, "PATCH", { active: !u.active }))}>{u.active ? "Deactivate" : "Activate"}</button>
                        <button type="button" onClick={() => {
                          const password = window.prompt(`New password for ${u.email} (10+ characters, letters and numbers)`);
                          if (password) void run(() => api(`/api/admin/users/${u.id}`, "PATCH", { password }));
                        }}>Reset password</button>
                        <button type="button" className="text-red-600" onClick={() => { if (window.confirm(`Delete ${u.email}?`)) void run(() => api(`/api/admin/users/${u.id}`, "DELETE")); }}>Delete</button>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <form onSubmit={add} className="card grid gap-3 p-5 sm:grid-cols-2">
        <h2 className="font-display text-lg font-semibold sm:col-span-2">Add a sub-admin</h2>
        <input name="name" required minLength={2} placeholder="Name" aria-label="Name" className="input" />
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className="input" autoComplete="off" />
        <select name="role" aria-label="Role" className="input" defaultValue="EDITOR">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
        <input name="password" type="password" required minLength={10} placeholder="Password (10+ chars)" aria-label="Password" className="input" autoComplete="new-password" />
        <p className="text-xs text-slate-500 sm:col-span-2">Editor: manage content and leads. Viewer: read only. Admin: everything, including users.</p>
        <button type="submit" className="btn-primary sm:col-span-2">Add user</button>
      </form>
    </div>
  );
}
