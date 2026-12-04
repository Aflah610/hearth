import { NextResponse } from "next/server";
import { getSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { db } from "@/lib/supabase";

export async function GET() {
  const s = await getSession();
  return NextResponse.json({ user: s ? { nickname: s.nickname, username: s.username } : null });
}

/**
 * "Delete all my data". Child tables use ON DELETE CASCADE (see
 * supabase/schema.sql), so removing the user row removes everything.
 * Payment records are kept only as required for accounting, with the
 * user link removed (ON DELETE SET NULL).
 */
export async function DELETE() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const sb = db();
  if (sb) {
    const { error } = await sb.from("users").delete().eq("pi_uid", s.uid);
    if (error) return NextResponse.json({ error: "Could not delete your data" }, { status: 500 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
}
