import Link from "next/link";
import type { Download } from "@prisma/client";
import { Award, FileDown } from "lucide-react";

export function DownloadList({ items }: { items: Download[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((d) => (
        <li key={d.id} className="card card-hover flex gap-4 p-5">
          {d.kind === "CERTIFICATE" ? <Award className="h-8 w-8 shrink-0 text-accent" /> : <FileDown className="h-8 w-8 shrink-0 text-accent" />}
          <div>
            <h3 className="font-display text-lg font-semibold">{d.title}</h3>
            {d.description && <p className="mt-1 text-sm text-slate-600">{d.description}</p>}
            {d.fileUrl ? (
              <a href={d.fileUrl} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold text-primary underline">Download</a>
            ) : (
              <Link href="/contact" className="mt-2 inline-block text-sm font-semibold text-primary underline">Available on request</Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
