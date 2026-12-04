import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { cancelPayment, completePayment, getPayment } from "@/lib/pi-server";

/**
 * Called during sign-in when Pi reports an unfinished payment. Pi blocks new
 * payments until it is resolved: complete it if it reached the blockchain,
 * otherwise cancel it.
 *
 * No session yet at this point (we're mid sign-in), so we rely on Pi's own
 * record of the payment rather than anything the client says.
 */
export async function POST(req: Request) {
  const { paymentId } = (await req.json().catch(() => ({}))) as { paymentId?: string };
  if (!paymentId) return NextResponse.json({ error: "Missing paymentId" }, { status: 400 });

  try {
    const payment = await getPayment(paymentId);
    const txid = payment.transaction?.txid;
    const sb = db();

    if (txid && !payment.status.developer_completed) {
      await completePayment(paymentId, txid);
      if (sb) {
        await sb
          .from("payments")
          .update({ status: "completed", txid, completed_at: new Date().toISOString() })
          .eq("pi_payment_id", paymentId);
      }
      return NextResponse.json({ ok: true, action: "completed" });
    }

    if (!txid && !payment.status.cancelled && !payment.status.user_cancelled) {
      await cancelPayment(paymentId);
      if (sb) await sb.from("payments").update({ status: "cancelled" }).eq("pi_payment_id", paymentId);
      return NextResponse.json({ ok: true, action: "cancelled" });
    }

    return NextResponse.json({ ok: true, action: "none" });
  } catch (e) {
    console.error("[hearth] incomplete", e);
    return NextResponse.json({ error: "Could not resolve payment" }, { status: 502 });
  }
}
