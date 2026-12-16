import crypto from "crypto";

export const SESSION_COOKIE_NAME = "bhangari_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  role: "HOUSEHOLD" | "COLLECTOR" | "ADMIN";
  exp: number;
}

function getSecret(): string {
  return (
    process.env.NEXTAUTH_SECRET ||
    "bhangari-dev-fallback-secret-change-in-production"
  );
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + "=".repeat(padLen), "base64").toString("utf8");
}

/** Sign a session payload using HMAC-SHA256. */
export function signSessionToken(
  userId: string,
  role: "HOUSEHOLD" | "COLLECTOR" | "ADMIN"
): string {
  const payload: SessionPayload = {
    userId,
    role,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const body = toBase64Url(JSON.stringify(payload));
  const sig = toBase64Url(
    crypto.createHmac("sha256", getSecret()).update(body).digest()
  );
  return `${body}.${sig}`;
}

/** Verify an HMAC-SHA256 session token and check expiration. */
export function verifySessionToken(
  token?: string | null
): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = toBase64Url(
    crypto.createHmac("sha256", getSecret()).update(body).digest()
  );

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(fromBase64Url(body)) as SessionPayload;
    if (!parsed.userId || !parsed.role || !parsed.exp) return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
