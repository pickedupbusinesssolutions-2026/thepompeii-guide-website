/**
 * Signed admin session cookie (HMAC-SHA256 via Web Crypto, so it runs both in the proxy and in Node).
 * Cookie value: base64url(JSON payload) + "." + base64url(signature). No server-side session store needed.
 * Every admin page and server action re-validates the user against the database (see guard.ts).
 */

export const SESSION_COOKIE = "tpg_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export type SessionPayload = { uid: string; role: "ADMIN" | "EDITOR"; iat: number; exp: number };

const enc = new TextEncoder();

function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (at least 32 characters).");
  return s;
}

async function key() {
  return crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function signSession(uid: string, role: SessionPayload["role"]) {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = { uid, role, iat: now, exp: now + SESSION_TTL_SECONDS };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await key(), enc.encode(body)));
  return `${body}.${b64url(sig)}`;
}

export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token || token.length > 2048) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(fromB64url(body))) as SessionPayload;
    if (typeof p.uid !== "string" || typeof p.exp !== "number" || p.exp < Math.floor(Date.now() / 1000)) return null;
    if (p.role !== "ADMIN" && p.role !== "EDITOR") return null;
    return p;
  } catch {
    return null;
  }
}
