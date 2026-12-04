import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";
import { encrypt } from "@/lib/crypto";
import { getProblem } from "@/lib/problems";
import { scoreScreening, type ScreeningId } from "@/lib/screenings";

/**
 * Saves a finished screening for a signed-in user.
 * The score is recomputed here, never taken from the client.
 * Answers are encrypted before they reach the database.
 */
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    problem?: string;
    screeningId?: ScreeningId;
    answers?: Record<string, number>;
  } | null;

  const problem = body?.problem ? getProblem(body.problem) : undefined;
  if (!problem || !body?.screeningId || !problem.screenings.includes(body.screeningId) || !body.answers) {
    return NextResponse.json({ error: "Invalid assessment" }, { status: 400 });
  }

  let result;
  try {
    result = scoreScreening(body.screeningId, body.answers);
  } catch {
    return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
  }

  const sb = db();
  if (sb && s.userId) {
    const { error } = await sb.from("assessments").insert({
      user_id: s.userId,
      problem: problem.slug,
      screening: body.screeningId,
      answers: encrypt(JSON.stringify(body.answers)),
      score: result.score,
      level: result.level,
      crisis: result.crisis,
    });
    if (error) return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }

  return NextResponse.json({ result, saved: !!(sb && s.userId) });
}
