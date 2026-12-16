import { useAppStore, type AuthUser, type Role } from "./store";

let inflightSync: Promise<AuthUser | null> | null = null;

/** Sync client auth state from the httpOnly server session cookie. */
export async function syncAuthSession(force = false): Promise<AuthUser | null> {
  const state = useAppStore.getState();
  if (!force && state.authChecked && inflightSync === null) {
    return state.user;
  }
  if (inflightSync && !force) return inflightSync;

  inflightSync = fetch("/api/auth/me", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : { authenticated: false, user: null }))
    .then((data) => {
      const user = data?.authenticated && data?.user ? (data.user as AuthUser) : null;
      useAppStore.getState().setSessionUser(user);
      return user;
    })
    .catch(() => {
      useAppStore.getState().setSessionUser(null);
      return null;
    })
    .finally(() => {
      inflightSync = null;
    });

  return inflightSync;
}

/** Sign in with a demo role account (issues real signed httpOnly cookie). */
export async function demoSignIn(demoRole: Role): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ demoRole }),
  });
  const data = await res.json();
  if (!res.ok || !data?.user) {
    throw new Error(data?.error || "Demo sign-in failed");
  }
  useAppStore.getState().setSessionUser(data.user);
  return data.user as AuthUser;
}

/** Sign in with phone + OTP (issues real signed httpOnly cookie). */
export async function phoneOtpSignIn(params: {
  phone: string;
  otp: string;
  name?: string;
}): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || !data?.user) {
    throw new Error(data?.error || "Invalid phone or OTP");
  }
  useAppStore.getState().setSessionUser(data.user);
  return data.user as AuthUser;
}

/** Clear session cookie and reset client auth state. */
export async function logoutSession(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    useAppStore.getState().setSessionUser(null);
  }
}
