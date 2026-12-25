/** RFC 4180 CSV. Cells that a spreadsheet would treat as a formula are prefixed with an apostrophe. */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          let value = cell === null || cell === undefined ? "" : String(cell);
          if (typeof cell === "string" && /^[=+\-@\t\r]/.test(value)) value = `'${value}`;
          return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
        })
        .join(","),
    )
    .join("\r\n");
}
