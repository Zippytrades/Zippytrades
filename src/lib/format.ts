export function money(cents: number) {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(cents / 100);
}

/** Normalise an Australian mobile/landline to E.164 (+61...). Returns null when invalid. */
export function normaliseAuPhone(input: string): string | null {
  let s = input.replace(/[\s\-()]/g, "");
  if (s.startsWith("+61")) s = "0" + s.slice(3);
  else if (s.startsWith("61") && s.length === 11) s = "0" + s.slice(2);
  if (!/^0[2-478]\d{8}$/.test(s)) return null;
  return "+61" + s.slice(1);
}

export function displayPhone(e164: string) {
  if (!e164.startsWith("+61")) return e164;
  const local = "0" + e164.slice(3);
  return local.startsWith("04")
    ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`
    : `(${local.slice(0, 2)}) ${local.slice(2, 6)} ${local.slice(6)}`;
}

export function isMobile(e164: string) {
  return e164.startsWith("+614");
}

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export function makeRef() {
  let s = "";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  for (const b of bytes) s += alphabet[b % alphabet.length];
  return `ZT-${s}`;
}

export function makeToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Buffer.from(bytes).toString("base64url");
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
