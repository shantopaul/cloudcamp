import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { Role } from "@prisma/client";

/**
 * Shared helpers for all API routes.
 */

// ---------- Auth ----------
export async function getCurrentUser(req: NextRequest) {
  const userId = req.headers.get("x-user-id");

  if (userId) {
    if (userId === "demo-admin-id") {
      const admin = await prisma.user.findFirst({ where: { role: Role.ADMIN } });
      if (admin) return admin;
    }
    if (userId === "demo-collector-id") {
      const collector = await prisma.user.findFirst({ where: { role: Role.COLLECTOR } });
      if (collector) return collector;
    }
    if (userId === "demo-household-id" || userId === "demo-household-1") {
      const hh = await prisma.user.findFirst({ where: { role: Role.HOUSEHOLD } });
      if (hh) return hh;
    }

    try {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) return user;
    } catch {
      // ignore
    }
  }

  // Path-based intelligent fallback for demo convenience
  const pathname = req.nextUrl?.pathname || "";
  if (pathname.includes("/admin")) {
    const admin = await prisma.user.findFirst({ where: { role: Role.ADMIN } });
    if (admin) return admin;
  }
  if (pathname.includes("/collector")) {
    const collector = await prisma.user.findFirst({ where: { role: Role.COLLECTOR } });
    if (collector) return collector;
  }

  // Default fallback for demo: first household user
  return prisma.user.findFirst({ where: { role: Role.HOUSEHOLD } });
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden – admin only" }, { status: 403 });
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
