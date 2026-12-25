import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const token = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: token("primary"),
        secondary: token("secondary"),
        accent: token("accent"),
        "neutral-dark": token("neutral-dark"),
        background: token("background"),
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: { card: "0 1px 2px rgb(16 24 40 / .06), 0 8px 24px -12px rgb(16 24 40 / .18)" },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        // Entrance for above-the-fold content: transform only, so it paints before JavaScript (LCP).
        rise: { from: { transform: "translateY(18px)" }, to: { transform: "translateY(0)" } },
      },
      animation: { marquee: "marquee 32s linear infinite", rise: "rise 0.45s ease-out" },
    },
  },
  plugins: [typography],
} satisfies Config;
