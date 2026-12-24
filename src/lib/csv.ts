/** Reads CSV text, including quoted cells that hold commas, quotes or line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");
  const endCell = () => { row.push(cell.trim()); cell = ""; };
  const endRow = () => { endCell(); if (row.some(Boolean)) rows.push(row); row = []; };

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") endCell();
    else if (c === "\n") endRow();
    else if (c !== "\r") cell += c;
  }
  endRow();
  return rows;
}

export interface LeadImport {
  name: string;
  phone: string;
  email: string;
  product_interest: string;
  source: string;
}

const HEADERS: Record<string, keyof LeadImport> = {
  name: "name", "full name": "name", "customer name": "name",
  phone: "phone", mobile: "phone", "phone number": "phone", "mobile number": "phone",
  email: "email", "email address": "email",
  product: "product_interest", "product interest": "product_interest", interest: "product_interest",
};

/** Matches columns by heading. Rows without a name or phone are counted, not imported. */
export function leadsFromCsv(text: string): { leads: LeadImport[]; skipped: number; missing: string[] } {
  const [head = [], ...body] = parseCsv(text);
  const keys = head.map((h) => HEADERS[h.toLowerCase().replace(/_/g, " ").trim()]);
  const missing = (["name", "phone"] as const).filter((k) => !keys.includes(k));
  if (missing.length) return { leads: [], skipped: body.length, missing };
  const all = body.map((cells) => {
    const lead: LeadImport = { name: "", phone: "", email: "", product_interest: "", source: "manual" };
    keys.forEach((key, i) => { if (key) lead[key] = cells[i] || ""; });
    return lead;
  });
  const leads = all.filter((l) => l.name && l.phone);
  return { leads, skipped: all.length - leads.length, missing: [] };
}
