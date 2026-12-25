"use client";
import { useState, type FormEvent } from "react";

export function LoginForm({ next }: { next: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    }).catch(() => null);
    if (res?.ok) {
      window.location.href = next;
      return;
    }
    setError((await res?.json().catch(() => null))?.error ?? "Could not sign in.");
    setBusy(false);
  }

  // method="post" keeps credentials out of the URL if submitted before hydration.
  return (
    <form method="post" onSubmit={submit} className="card w-full max-w-sm p-6">
      <h1 className="font-display text-2xl font-bold">Hicon Admin</h1>
      <p className="mb-5 text-sm text-slate-600">Sign in to manage the website.</p>
      <label htmlFor="email" className="label">Email</label>
      <input id="email" name="email" type="email" required autoComplete="username" className="input mb-3" />
      <label htmlFor="password" className="label">Password</label>
      <input id="password" name="password" type="password" required autoComplete="current-password" className="input mb-4" />
      {error && <p role="alert" className="field-error mb-3 text-sm">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
