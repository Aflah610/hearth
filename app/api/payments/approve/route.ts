import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/lib/supabase";
import { approvePayment, getPayment } from "@/lib/pi-server";
import { FIXED_PRICES, type PaymentPurpose } from "@/lib/payments";

/**
 * Step 1 of a Pi payment. Before approving, check with Pi's own record that
 * the payment belongs to this user and the amount matches our price list.
 */
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { paymentId } = (await req.json().catch(() => ({}))) as { paymentId?: string };
  if (!paymentId) return NextResponse.json({ error: "Missing paymentId" }, { status: 400 });

  try {
    const payment = await getPayment(paymentId);
    if (payment.user_uid !== s.uid) {
      return NextResponse.json({ error: "Payment does not belong to you" }, { status: 403 });
    }
    const purpose = payment.metadata?.purpose as PaymentPurpose;
    const price = FIXED_PRICES[purpose];
    if (!price || payment.amount !== price.amount) {
      return NextResponse.json({ error: "Payment amount does not match" }, { status: 400 });
    }

    const sb = db();
    if (sb) {
      await sb.from("payments").upsert(
        { pi_payment_id: paymentId, user_id: s.userId, amount: payment.amount, purpose, status: "approved" },
        { onConflict: "pi_payment_id" },
      );
    }

    await approvePayment(paymentId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[hearth] approve", e);
    return NextResponse.json({ error: "Could not approve payment" }, { status: 502 });
  }
}
