import { z } from "zod";
import { isSafeUrl } from "./utils";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1, "This field is required");
const url = text(1000).refine(isSafeUrl, "Use a /path or an http(s) URL");
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a #RRGGBB colour");

export const settingsSchema = z.object({
  companyName: required(150), tagline: required(200), logoUrl: url,
  colorPrimary: color, colorSecondary: color, colorAccent: color, colorDark: color, colorBackground: color,
  heroTitle: required(160), heroSubtitle: required(400), heroImage: url, heroVideoUrl: url,
  heroCta1Label: required(40), heroCta1Href: url, heroCta2Label: required(40), heroCta2Href: url,
  phone: required(30), landline: text(30), whatsapp: required(20), email: z.string().trim().email().max(150), address: required(400),
  mapEmbedUrl: url, linkedinUrl: url, facebookUrl: url, youtubeUrl: url, instagramUrl: url,
  showStats: z.boolean(), showIndustries: z.boolean(), showCatalog: z.boolean(), showWhy: z.boolean(),
  showProjects: z.boolean(), showClients: z.boolean(), showTestimonials: z.boolean(), showQuoteForm: z.boolean(),
  aboutOverview: required(10000), mission: required(4000), vision: required(4000), companyValues: required(6000), directorMessage: required(6000),
});
