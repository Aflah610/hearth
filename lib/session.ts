import "server-only";
import { cookies, headers } from "next/headers";
import { sign, verify } from "./crypto";

export interface Session {
  uid: string; // Pi uid
  username: string; // Pi username (never shown to other users)
  userId: string | null; // our users.id (null if Supabase isn't configured yet)
  nickname: string; // anonymous name shown to others
  exp: number; // unix seconds
}

export const SESSION_COOKIE = "hearth_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function createSessionToken(s: Omit<Session, "exp">): { token: string; maxAge: number } {
  const token = sign({ ...s, exp: Math.floor(Date.now() / 1000) + MAX_AGE });
  return { token, maxAge: MAX_AGE };
}

/**
 * Reads the session from the cookie, or from an Authorization header.
 * The header fallback matters because the Pi sandbox runs the app inside
 * an iframe, where browsers may block cookies.
 */
export async function getSession(): Promise<Session | null> {
  const h = await headers();
  const auth = h.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  let s: Session | null;
  try {
    s = verify<Session>(token);
  } catch (e) {
    console.error("[hearth] session check failed (is SESSION_SECRET set?)", e);
    return null;
  }
  if (!s || s.exp < Date.now() / 1000) return null;
  return s;
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none" as const, // works inside the Pi sandbox iframe
  path: "/",
};
