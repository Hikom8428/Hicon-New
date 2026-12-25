import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { QuoteFormLoader } from "@/components/site/QuoteSection";
import { Container, PageHeader } from "@/components/site/Section";
import { localBusinessSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({ title: "Contact Us", description: "Phone, WhatsApp, email and works address of Hicon Engineering, Greater Noida.", path: "/contact" });

export default async function ContactPage() {
  const s = await getSettings();
  const rows = [
    { icon: Phone, label: "Phone", value: [s.phone, s.landline].filter(Boolean).join(" / "), href: telLink(s.phone) },
    { icon: MessageCircle, label: "WhatsApp", value: s.phone, href: whatsappLink(s.whatsapp) },
    { icon: Mail, label: "Email", value: s.email, href: `mailto:${s.email}` },
    { icon: MapPin, label: "Works & office", value: s.address, href: "" },
  ];
  return (
    <>
      <JsonLd data={localBusinessSchema(s, s.heroImage)} />
      <PageHeader title="Contact Us" crumbs={[{ label: "Contact" }]} />
      <Container className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          {rows.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="card flex gap-4 p-4">
              <Icon className="h-6 w-6 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">{label}</p>
                {href ? <a href={href} className="break-all font-semibold hover:text-primary">{value}</a> : <p className="font-semibold">{value}</p>}
              </div>
            </div>
          ))}
          {s.mapEmbedUrl && (
            <iframe src={s.mapEmbedUrl} title="Map to Hicon Engineering" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full rounded-xl border border-slate-200" />
          )}
        </div>
        <QuoteFormLoader />
      </Container>
    </>
  );
}
