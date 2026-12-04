import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { FIXED_PRICES, type PaymentPurpose } from "@/lib/payments";

/** The client asks what to charge; the server decides. */
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  const { purpose } = (await req.json().catch(() => ({}))) as { purpose?: string };
  const price = FIXED_PRICES[purpose as PaymentPurpose];
  if (!price) return NextResponse.json({ error: "Unknown payment" }, { status: 400 });
  return NextResponse.json(price);
}
