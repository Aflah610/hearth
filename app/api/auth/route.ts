import { NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/pi-server";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { db } from "@/lib/supabase";
import { randomNickname } from "@/lib/nickname";

/** Sign in: the client sends the Pi accessToken; we verify it with Pi's /me. */
export async function POST(req: Request) {
  const { accessToken } = (await req.json().catch(() => ({}))) as { accessToken?: string };
  if (!accessToken) return NextResponse.json({ error: "Missing access token" }, { status: 400 });

  const me = await verifyAccessToken(accessToken);
  if (!me) return NextResponse.json({ error: "Pi could not verify this sign-in" }, { status: 401 });

  let userId: string | null = null;
  let nickname = randomNickname();

  const sb = db();
  if (sb) {
    const { data: existing } = await sb.from("users").select("id, nickname").eq("pi_uid", me.uid).maybeSingle();
    if (existing) {
      userId = existing.id;
      nickname = existing.nickname;
      await sb.from("users").update({ pi_username: me.username, last_seen_at: new Date().toISOString() }).eq("id", userId);
    } else {
      const { data: created, error } = await sb
        .from("users")
        .insert({ pi_uid: me.uid, pi_username: me.username, nickname })
        .select("id")
        .single();
      if (error) return NextResponse.json({ error: "Could not create your account" }, { status: 500 });
      userId = created.id;
    }
  }

  const { token, maxAge } = createSessionToken({ uid: me.uid, username: me.username, userId, nickname });
  const res = NextResponse.json({ user: { nickname, username: me.username }, token });
  res.cookies.set(SESSION_COOKIE, token, { ...sessionCookieOptions, maxAge });
  return res;
}

/** Sign out. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
}
