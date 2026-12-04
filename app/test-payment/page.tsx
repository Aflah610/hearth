"use client";

import { useState } from "react";
import { usePi } from "@/components/PiProvider";

/**
 * Week 1 check: one real user-to-app payment on the Pi Testnet.
 * The Developer Portal checklist asks for this before the app can go live.
 */
export default function TestPaymentPage() {
  const { status, signIn, pay } = usePi();
  const [state, setState] = useState<"idle" | "paying" | "completed" | "cancelled" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setError(null);
    setState("paying");
    try {
      setState(await pay("test"));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setState("error");
    }
  }

  return (
    <div className="mx-auto max-w-xl pt-10">
      <p className="eyebrow">Developer check</p>
      <h1 className="mt-2 text-3xl font-extrabold">Test Pi payment</h1>
      <p className="mt-3 text-muted">Sends 1 Test-π from your wallet to Hearth on the Pi Testnet.</p>

      {status !== "signed-in" ? (
        <button type="button" className="btn-primary mt-6" onClick={signIn}>
          Sign in with Pi first
        </button>
      ) : (
        <button type="button" className="btn-primary mt-6" onClick={run} disabled={state === "paying"}>
          {state === "paying" ? "Waiting for Pi…" : "Pay 1 Test-π"}
        </button>
      )}

      <div role="status" className="mt-6">
        {state === "completed" && <p className="rounded-2xl bg-sage p-4 font-bold">Payment completed. ✓</p>}
        {state === "cancelled" && <p className="rounded-2xl bg-cream p-4 font-bold">Payment cancelled.</p>}
        {state === "error" && <p className="rounded-2xl bg-alert-soft p-4 font-bold text-alert">{error}</p>}
      </div>
    </div>
  );
}
