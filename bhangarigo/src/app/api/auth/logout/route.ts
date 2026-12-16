import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getSessionCookieOptions } from "@/lib/session";

/**
 * POST /api/auth/logout
 * Clears the signed httpOnly session cookie.
 */
export async function POST() {
  const res = NextResponse.json({ authenticated: false, success: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0));
  return res;
}
