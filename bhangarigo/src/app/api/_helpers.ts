import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { Role } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

/**
 * Shared helpers for all API routes.
 */

// ---------- Auth ----------
export async function getCurrentUser(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });
    return user;
  } catch {
    return null;
  }
}

export function unauthorized(message = "Authentication required. Please sign in.") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbidden(message = "Forbidden – insufficient permissions") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function notFound(entity = "Resource") {
  return NextResponse.json({ error: `${entity} not found` }, { status: 404 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function ok(data: unknown) {
  return NextResponse.json(data);
}

export function isRole(user: { role: Role } | null, ...allowed: Role[]): boolean {
  return Boolean(user && allowed.includes(user.role));
}

// ---------- Utilities ----------

/** Generate a 6-digit verification code */
export function generateVerificationCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** Haversine distance in km */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Average speed for Dhaka streets in km/h */
export const AVG_SPEED_KMH = 15;
