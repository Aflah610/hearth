import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";
import { encrypt } from "@/lib/crypto";
import { detectCrisis } from "@/lib/crisis";
import {
  containsContactDetails,
  FEEDBACK_MAX,
  FEEDBACK_PER_DAY,
  FEEDBACK_TOPICS,
  type FeedbackTopic,
} from "@/lib/feedback";

/** Stores a feedback message from a signed-in user, encrypted. */
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.userId) return NextResponse.json({ error: "Please sign in with Pi to send feedback." }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { topic?: string; message?: string } | null;
  const topic = body?.topic as FeedbackTopic | undefined;
  const message = (body?.message ?? "").trim();

  if (!topic || !(topic in FEEDBACK_TOPICS)) return NextResponse.json({ error: "Please choose a topic." }, { status: 400 });
  if (message.length < 3) return NextResponse.json({ error: "Please write a message." }, { status: 400 });
  if (message.length > FEEDBACK_MAX)
    return NextResponse.json({ error: `Please keep it under ${FEEDBACK_MAX} characters.` }, { status: 400 });
  if (containsContactDetails(message))
    return NextResponse.json(
      { error: "Please remove any email address or phone number. We reply inside Hearth, so we never need them." },
      { status: 400 },
    );

  const sb = db();
  if (!sb) return NextResponse.json({ error: "Feedback is not available right now." }, { status: 503 });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await sb
    .from("feedback")
    .select("id", { count: "exact", head: true })
    .eq("user_id", s.userId)
    .gte("created_at", since);
  if ((count ?? 0) >= FEEDBACK_PER_DAY)
    return NextResponse.json({ error: "You've sent a lot of feedback today. Please try again tomorrow." }, { status: 429 });

  const { error } = await sb.from("feedback").insert({ user_id: s.userId, topic, message: encrypt(message) });
  if (error) return NextResponse.json({ error: "Could not send your feedback. Please try again." }, { status: 500 });

  return NextResponse.json({ ok: true, crisis: detectCrisis(message) });
}
