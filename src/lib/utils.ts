export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
}

/** Accepts site-relative paths and http(s) URLs only; blocks javascript: and data: URLs. */
export function isSafeUrl(value: string): boolean {
  return value === "" || /^https?:\/\//i.test(value) || /^\/(?![/\\])/.test(value) || /^(mailto:|tel:)/i.test(value);
}
