import { z } from "zod";

const optionalMm = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z.number().int().min(100, "Enter a size in millimetres (100 or more)").max(30000, "Size looks too large").nullable(),
);
const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);

export const leadSchema = z.object({
  name: text(100).min(2, "Please enter your name"),
  company: text(150),
  phone: text(20).regex(/^\+?[\d\s()-]{8,20}$/, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(150)]),
  city: text(100).min(2, "Please enter your city"),
  message: text(2000),
  industryId: text(40),
  categoryName: text(100),
  productType: text(150),
  productId: text(40),
  widthMm: optionalMm,
  heightMm: optionalMm,
  temperature: text(60),
  website: z.string().max(0).optional(), // honeypot
});
export type LeadInput = z.infer<typeof leadSchema>;
