import "server-only";
import { cache } from "react";
import { db } from "./db";

export const getSettings = cache(async () => {
  const settings = await db.siteSettings.findUnique({ where: { id: 1 } });
  if (!settings) throw new Error("Site settings are missing. Run `npm run db:seed`.");
  return settings;
});

export function themeCss(s: {
  colorPrimary: string;
  colorSecondary: string;
  colorAccent: string;
  colorDark: string;
  colorBackground: string;
}): string {
  const rgb = (hex: string) => {
    const match = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!match) return null;
    const n = parseInt(match[1]!, 16);
    return `${n >> 16} ${(n >> 8) & 255} ${n & 255}`;
  };
  const vars = Object.entries({
    primary: s.colorPrimary,
    secondary: s.colorSecondary,
    accent: s.colorAccent,
    "neutral-dark": s.colorDark,
    background: s.colorBackground,
  })
    .map(([name, hex]) => [name, rgb(hex)])
    .filter(([, value]) => value)
    .map(([name, value]) => `--color-${name}:${value};`)
    .join("");
  return `:root{${vars}}`;
}
