// Minimal single-purpose PDF writer so the seed can create real datasheets
// from product data without extra dependencies.
const latin = (s: string) =>
  s.replace(/[–—]/g, "-").replace(/[→]/g, "->").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");
const escape = (s: string) => latin(s).replace(/[\\()]/g, "\\$&");

function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && `${line} ${word}`.length > width) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

export function datasheetPdf(doc: { title: string; summary: string; rows: [string, string][]; footer: string }): Buffer {
  let y = 800;
  const ops: string[] = ["0.043 0.235 0.42 rg 0 780 595 62 re f"];
  const text = (value: string, x: number, size: number, bold = false, colour = "0.1 0.12 0.15") => {
    ops.push(`BT ${colour} rg /F${bold ? 2 : 1} ${size} Tf ${x} ${y} Td (${escape(value)}) Tj ET`);
  };
  text("HICON ENGINEERING COMPANY (P) LIMITED", 40, 14, true, "1 1 1");
  y = 745;
  text(doc.title, 40, 20, true);
  y -= 24;
  for (const line of wrap(doc.summary, 92)) {
    text(line, 40, 10);
    y -= 14;
  }
  y -= 16;
  text("Technical data", 40, 13, true, "0.91 0.39 0.11");
  y -= 20;
  for (const [label, value] of doc.rows) {
    const lines = wrap(value, 58);
    text(label, 40, 10, true);
    for (const line of lines) {
      text(line, 220, 10);
      y -= 14;
    }
    ops.push(`0.85 0.87 0.9 RG 40 ${y + 7} m 555 ${y + 7} l S`);
    y -= 8;
  }
  y = 60;
  text("Indicative values. Final specification is confirmed against site conditions.", 40, 8);
  y = 46;
  text(doc.footer, 40, 8);

  const stream = ops.join("\n");
  const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    font("Helvetica"),
    font("Helvetica-Bold"),
    `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
  ];
  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = Buffer.byteLength(body, "latin1");
    body += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = Buffer.byteLength(body, "latin1");
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}
