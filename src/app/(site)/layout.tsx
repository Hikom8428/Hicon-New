import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/site/Footer";
import { Logo } from "@/components/site/Logo";
import { Navbar } from "@/components/site/Navbar";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { MotionProvider } from "@/components/ui/Reveal";
import { getCategoriesWithProducts, getIndustries } from "@/lib/queries";
import { organizationSchema } from "@/lib/schema";
import { getSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/whatsapp";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, industries, categories] = await Promise.all([getSettings(), getIndustries(), getCategoriesWithProducts()]);
  const chat = whatsappLink(settings.whatsapp, "Hello Hicon, I would like to know more about your products.");
  return (
    <MotionProvider>
      <JsonLd data={organizationSchema(settings)} />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
      <Navbar
        logo={<Logo src={settings.logoUrl} name={settings.companyName} />}
        industries={industries.map(({ name, slug, summary }) => ({ name, slug, summary }))}
        categories={categories.map(({ name, slug, products }) => ({ name, slug, products }))}
        phoneHref={telLink(settings.phone)}
        whatsappHref={chat}
      />
      <main id="main">{children}</main>
      <Footer settings={settings} categories={categories} />
      <WhatsAppFloat href={chat} />
    </MotionProvider>
  );
}
