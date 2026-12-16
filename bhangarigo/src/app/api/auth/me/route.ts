import { NextRequest } from "next/server";
import { getCurrentUser, ok } from "../../_helpers";

/**
 * GET /api/auth/me
 * Returns current authenticated session user, or { authenticated: false, user: null }.
 */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) {
    return ok({ authenticated: false, user: null });
  }

  return ok({
    authenticated: true,
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      lang: user.lang,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    },
  });
}
