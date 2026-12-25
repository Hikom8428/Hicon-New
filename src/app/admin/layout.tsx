import type { Metadata } from "next";
import type { ReactNode } from "react";

// Live data behind a session: never cached.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
