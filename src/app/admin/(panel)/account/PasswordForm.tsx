"use client";
import { useState, type FormEvent } from "react";
import { api } from "@/components/admin/client";

export function PasswordForm() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.newPassword !== data.confirm) return setMessage({ ok: false, text: "The new passwords do not match." });
    try {
      await api("/api/admin/password", "POST", { currentPassword: data.currentPassword, newPassword: data.newPassword });
      form.reset();
      setMessage({ ok: true, text: "Password changed. Other devices have been signed out." });
    } catch (error) {
      setMessage({ ok: false, text: (error as Error).message });
    }
  }

  return (
    <form method="post" onSubmit={submit} className="card max-w-md space-y-3 p-5">
      {([["currentPassword", "Current password", "current-password"], ["newPassword", "New password", "new-password"], ["confirm", "Repeat new password", "new-password"]] as const).map(([name, label, auto]) => (
        <div key={name}>
          <label htmlFor={name} className="label">{label}</label>
          <input id={name} name={name} type="password" required autoComplete={auto} className="input" />
        </div>
      ))}
      {message && <p role="status" className={`text-sm font-semibold ${message.ok ? "text-emerald-700" : "text-red-700"}`}>{message.text}</p>}
      <button type="submit" className="btn-primary w-full">Change password</button>
    </form>
  );
}
