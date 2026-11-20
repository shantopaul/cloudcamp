import { NextRequest } from "next/server";
import { getCurrentUser, unauthorized, ok } from "../../_helpers";

/**
 * GET /api/auth/me
 * Returns the current user based on x-user-id header.
 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return unauthorized();

  return ok({
    id: user.id,
    phone: user.phone,
    name: user.name,
    role: user.role,
    lang: user.lang,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  });
}
