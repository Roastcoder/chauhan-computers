import { format, formatDistanceToNow, isValid } from "date-fns";

/** The API returns DECIMAL columns as strings, so every amount goes through here. */
export function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : parseFloat(String(value ?? ""));
  return Number.isFinite(n) ? n : 0;
}

export function formatPrice(value: unknown): string {
  const n = toNumber(value);
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`;
}

export function formatDate(value: string | Date | null | undefined, pattern = "d MMM yyyy"): string {
  if (!value) return "Not set";
  const date = new Date(value);
  return isValid(date) ? format(date, pattern) : "Not set";
}

export function timeAgo(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return isValid(date) ? formatDistanceToNow(date, { addSuffix: true }) : "";
}

/** "follow_up" -> "Follow up" */
export function humanize(value: string | null | undefined): string {
  if (!value) return "";
  const text = value.replace(/[_-]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count.toLocaleString("en-IN")} ${count === 1 ? one : many}`;
}

export function phoneDigits(value: string | null | undefined): string {
  return (value || "").replace(/\D/g, "").slice(-10);
}

/** "09509317543" -> "95093 17543" */
export function formatPhone(value: string | null | undefined): string {
  const digits = phoneDigits(value);
  return digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : value || "";
}

export function telHref(value: string | null | undefined): string {
  const digits = phoneDigits(value);
  return digits.length === 10 ? `tel:+91${digits}` : `tel:${value || ""}`;
}

export function whatsappHref(value: string | null | undefined, message?: string): string {
  const digits = phoneDigits(value);
  return `https://wa.me/91${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export const PHONE_PATTERN = /^[6-9]\d{9}$/;
export const PINCODE_PATTERN = /^[1-9]\d{5}$/;

export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

/** Quotes every cell and defuses values a spreadsheet would run as a formula. */
export function toCsv(headers: string[], rows: unknown[][]): string {
  const cell = (value: unknown) => {
    let text = String(value ?? "");
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const blob = new Blob(["\uFEFF" + toCsv(headers, rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const message = error instanceof Error ? error.message : "";
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return "Could not reach the server. Check your connection and try again.";
  }
  return message || fallback;
}
