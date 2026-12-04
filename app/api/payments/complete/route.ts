import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";
import { completePayment, getPayment } from "@/lib/pi-server";

/** Step 2 of a Pi payment: the transaction is on the blockchain; confirm it. */
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { paymentId, txid } = (await req.json().catch(() => ({}))) as { paymentId?: string; txid?: string };
  if (!paymentId || !txid) return NextResponse.json({ error: "Missing paymentId or txid" }, { status: 400 });

  try {
    const payment = await getPayment(paymentId);
    if (payment.user_uid !== s.uid) {
      return NextResponse.json({ error: "Payment does not belong to you" }, { status: 403 });
    }

    await completePayment(paymentId, txid);

    const sb = db();
    if (sb) {
      await sb
        .from("payments")
        .update({ status: "completed", txid, completed_at: new Date().toISOString() })
        .eq("pi_payment_id", paymentId);
      // Week 3: unlock what was paid for here (booking confirmed, plan activated, tip sent).
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[hearth] complete", e);
    return NextResponse.json({ error: "Could not complete payment" }, { status: 502 });
  }
}
