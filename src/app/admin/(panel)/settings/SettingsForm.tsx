"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api, type ApiError } from "@/components/admin/client";
import { FILE_ACCEPT, IMAGE_ACCEPT, UploadField } from "@/components/admin/UploadField";

type Kind = "text" | "textarea" | "color" | "toggle" | "image" | "media";
type Spec = [name: string, label: string, kind?: Kind, help?: string];

const GROUPS: [string, Spec[]][] = [
  ["Brand", [["companyName", "Company name"], ["tagline", "Tagline"], ["logoUrl", "Logo", "image", "Use /logo.svg for the built-in wordmark."]]],
  ["Theme colours", [["colorPrimary", "Primary", "color"], ["colorSecondary", "Secondary", "color"], ["colorAccent", "Accent", "color"], ["colorDark", "Neutral dark", "color"], ["colorBackground", "Background", "color"]]],
  ["Homepage hero", [["heroTitle", "Headline"], ["heroSubtitle", "Subtitle", "textarea"], ["heroImage", "Hero image", "image"], ["heroVideoUrl", "Hero video (MP4)", "media", "Optional. Replaces the image."], ["heroCta1Label", "Primary button text"], ["heroCta1Href", "Primary button link"], ["heroCta2Label", "Second button text"], ["heroCta2Href", "Second button link", "text", "Leave blank to link the master catalogue set in Downloads."]]],
  ["Homepage sections", [["showStats", "Trust counters", "toggle"], ["showIndustries", "Explore by industry", "toggle"], ["showCatalog", "Product catalogue", "toggle"], ["showWhy", "Why choose Hicon", "toggle"], ["showProjects", "Projects & case studies", "toggle"], ["showClients", "Client logo marquee", "toggle"], ["showTestimonials", "Testimonials", "toggle"], ["showQuoteForm", "Quote form", "toggle"]]],
  ["Contact details", [["phone", "Phone"], ["landline", "Landline"], ["whatsapp", "WhatsApp number", "text", "With country code, e.g. 917669954777"], ["email", "Email"], ["address", "Address", "textarea"], ["mapEmbedUrl", "Map embed URL", "text", "The src URL from Google Maps → Share → Embed a map."]]],
  ["Social links", [["linkedinUrl", "LinkedIn"], ["facebookUrl", "Facebook"], ["youtubeUrl", "YouTube"], ["instagramUrl", "Instagram"]]],
  ["About pages (Markdown)", [["aboutOverview", "Overview", "textarea"], ["vision", "Vision", "textarea"], ["mission", "Mission", "textarea"], ["companyValues", "Values", "textarea"], ["directorMessage", "Director message", "textarea"]]],
];

export function SettingsForm({ initial, readOnly }: { initial: Record<string, string | boolean>; readOnly: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (name: string, value: string | boolean) => { setMessage(null); setValues((v) => ({ ...v, [name]: value })); };

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await api("/api/admin/settings", "PATCH", values);
      setMessage({ ok: true, text: "Saved. The website is updated." });
      router.refresh();
    } catch (error) {
      setErrors((error as ApiError).fields ?? {});
      setMessage({ ok: false, text: (error as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-4xl space-y-5">
      <fieldset disabled={readOnly || busy} className="space-y-5">
        {GROUPS.map(([title, fields]) => (
          <section key={title} className="card p-5">
            <h2 className="mb-4 font-display text-lg font-semibold">{title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {fields.map(([name, label, kind = "text", help]) => {
                const id = `s-${name}`;
                const text = String(values[name] ?? "");
                if (kind === "toggle") {
                  return (
                    <label key={name} className="flex items-center gap-2 text-sm font-semibold">
                      <input type="checkbox" checked={Boolean(values[name])} onChange={(e) => set(name, e.target.checked)} /> {label}
                    </label>
                  );
                }
                return (
                  <div key={name} className={kind === "textarea" || kind === "image" || kind === "media" ? "md:col-span-2" : ""}>
                    <label htmlFor={id} className="label">{label}</label>
                    {kind === "textarea" ? <textarea id={id} rows={5} className="input" value={text} onChange={(e) => set(name, e.target.value)} />
                      : kind === "color" ? (
                        <div className="flex gap-2">
                          <input type="color" aria-label={`${label} picker`} value={/^#[0-9a-f]{6}$/i.test(text) ? text : "#000000"} onChange={(e) => set(name, e.target.value)} className="h-9 w-12" />
                          <input id={id} className="input font-mono" value={text} onChange={(e) => set(name, e.target.value)} />
                        </div>
                      )
                      : kind === "image" || kind === "media" ? <UploadField id={id} value={text} onChange={(v) => set(name, v)} accept={kind === "image" ? IMAGE_ACCEPT : FILE_ACCEPT} />
                      : <input id={id} className="input" value={text} onChange={(e) => set(name, e.target.value)} />}
                    {help && <p className="mt-1 text-xs text-slate-500">{help}</p>}
                    {errors[name] && <p className="field-error">{errors[name]}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </fieldset>
      {!readOnly && (
        <div className="sticky bottom-0 flex items-center gap-4 border-t border-slate-200 bg-white p-4">
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
          {message && <p role="status" className={`text-sm font-semibold ${message.ok ? "text-emerald-700" : "text-red-700"}`}>{message.text}</p>}
        </div>
      )}
    </form>
  );
}
