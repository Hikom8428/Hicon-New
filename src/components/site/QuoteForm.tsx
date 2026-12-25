"use client";
import { useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";

export interface QuoteFormProps {
  industries: { id: string; name: string }[];
  categories: { name: string; products: { id: string; name: string }[] }[];
  defaultProductId?: string;
  defaultIndustryId?: string;
}

const OTHER = "Other / not sure";

export function QuoteForm({ industries, categories, defaultProductId = "", defaultIndustryId = "" }: QuoteFormProps) {
  const preset = categories.find((c) => c.products.some((p) => p.id === defaultProductId));
  const [categoryName, setCategory] = useState(preset?.name ?? "");
  const [productId, setProduct] = useState(preset ? defaultProductId : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [failure, setFailure] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  const products = categories.find((c) => c.name === categoryName)?.products ?? [];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFailure("");
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const payload = {
      ...data,
      categoryName,
      productId: productId === OTHER ? "" : productId,
      productType: productId === OTHER ? OTHER : (products.find((p) => p.id === productId)?.name ?? ""),
    };
    setStatus("sending"); // before the await, so a double click cannot submit twice
    // Loaded on first submit to keep zod out of the initial bundle. If the chunk
    // cannot be fetched, the server still validates the same schema.
    const schema = await import("@/lib/lead-schema").catch(() => null);
    const parsed = schema?.leadSchema.safeParse(payload);
    if (parsed && !parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])));
      setStatus("idle");
      return;
    }
    setErrors({});
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setWhatsapp(body.whatsappUrl);
      setStatus("done");
    } catch (error) {
      setFailure(error instanceof Error && error.message ? error.message : "Could not send your request. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div role="status" className="card p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 font-display text-2xl font-semibold">Requirement received</h3>
        <p className="mt-2 text-slate-600">Our team will get back to you with a quotation. For a faster reply, send the same details on WhatsApp.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn bg-emerald-600 text-white hover:bg-emerald-700">
            <MessageCircle className="h-4 w-4" /> Continue on WhatsApp
          </a>
          <button type="button" className="btn-outline" onClick={() => setStatus("idle")}>Send another request</button>
        </div>
      </div>
    );
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`q-${name}`} className="label">{label}{props.required && <span className="text-accent"> *</span>}</label>
      <input id={`q-${name}`} name={name} className="input" aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `q-${name}-error` : undefined} {...props} />
      {errors[name] && <p id={`q-${name}-error`} className="field-error">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="card grid gap-4 p-6 text-neutral-dark sm:grid-cols-2 sm:p-8">
      <div>
        <label htmlFor="q-industry" className="label">Industry</label>
        <select id="q-industry" name="industryId" className="input" defaultValue={defaultIndustryId}>
          <option value="">Select industry</option>
          {industries.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="q-category" className="label">Product category</label>
        <select id="q-category" className="input" value={categoryName} onChange={(e) => { setCategory(e.target.value); setProduct(""); }}>
          <option value="">Select category</option>
          {categories.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="q-product" className="label">Door / panel type</label>
        <select id="q-product" className="input" value={productId} onChange={(e) => setProduct(e.target.value)} disabled={!categoryName}>
          <option value="">{categoryName ? "Select type" : "Choose a category first"}</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          {categoryName && <option value={OTHER}>{OTHER}</option>}
        </select>
      </div>
      {field("widthMm", "Opening width (mm)", { type: "number", inputMode: "numeric", min: 100, placeholder: "e.g. 1500" })}
      {field("heightMm", "Opening height (mm)", { type: "number", inputMode: "numeric", min: 100, placeholder: "e.g. 2400" })}
      <div className="sm:col-span-2">{field("temperature", "Temperature requirement (optional)", { placeholder: "e.g. -18°C" })}</div>
      {field("name", "Your name", { required: true, autoComplete: "name" })}
      {field("company", "Company", { autoComplete: "organization" })}
      {field("phone", "Phone", { required: true, type: "tel", autoComplete: "tel" })}
      {field("email", "Email (optional)", { type: "email", autoComplete: "email" })}
      <div className="sm:col-span-2">{field("city", "City", { required: true, autoComplete: "address-level2" })}</div>
      <div className="sm:col-span-2">
        <label htmlFor="q-message" className="label">Message</label>
        <textarea id="q-message" name="message" rows={3} className="input" placeholder="Quantity, site details, timeline…" />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="sm:col-span-2">
        {failure && <p role="alert" className="field-error mb-2">{failure}</p>}
        <button type="submit" className="btn-accent w-full" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Get My Quotation"}
        </button>
      </div>
    </form>
  );
}
