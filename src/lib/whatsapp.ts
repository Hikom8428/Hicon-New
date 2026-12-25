export function whatsappLink(number: string, text?: string): string {
  let digits = number.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) digits = `91${digits}`; // bare Indian mobile number
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telLink(number: string): string {
  return `tel:${number.replace(/[^\d+]/g, "")}`;
}

export interface EnquirySummary {
  name: string;
  company?: string;
  city: string;
  phone: string;
  industry?: string;
  categoryName?: string;
  productType?: string;
  widthMm?: number | null;
  heightMm?: number | null;
  temperature?: string;
  message?: string;
}

export function enquiryText(e: EnquirySummary): string {
  const size = e.widthMm && e.heightMm ? `${e.widthMm} x ${e.heightMm} mm` : "";
  return [
    "Hello Hicon, I would like a quotation.",
    `Name: ${e.name}`,
    e.company && `Company: ${e.company}`,
    `City: ${e.city}`,
    `Phone: ${e.phone}`,
    e.industry && `Industry: ${e.industry}`,
    e.categoryName && `Category: ${e.categoryName}`,
    e.productType && `Product: ${e.productType}`,
    size && `Opening size (W x H): ${size}`,
    e.temperature && `Temperature: ${e.temperature}`,
    e.message && `Note: ${e.message}`,
  ]
    .filter(Boolean)
    .join("\n");
}
