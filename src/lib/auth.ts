// Simple single-password admin login. Works in both the Edge (middleware) and Node runtimes.
export const ADMIN_COOKIE = "zt_admin";

const enc = new TextEncoder();

function secret() {
  // AUTH_SECRET is optional: without it, the session key is derived from ADMIN_PASSWORD
  // (changing the password then logs everyone out, which is fine for a single admin).
  const s = process.env.AUTH_SECRET || (process.env.ADMIN_PASSWORD ? `zippy-admin:${process.env.ADMIN_PASSWORD}` : "");
  if (!s) throw new Error("ADMIN_PASSWORD must be set");
  return s;
}

async function hmac(value: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** Cookie value: "<expiry>.<signature>" */
export async function createSessionValue(days = 14) {
  const exp = Date.now() + days * 86400_000;
  return `${exp}.${await hmac(`admin:${exp}`)}`;
}

export async function verifySessionValue(value: string | undefined) {
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(`admin:${exp}`));
}

export async function checkPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  return safeEqual(await hmac(input), await hmac(pw));
}
