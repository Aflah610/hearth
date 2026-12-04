"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getPi, looksLikePiBrowser, setToken, type PiPaymentDTO } from "@/lib/pi-client";

export interface HearthUser {
  nickname: string;
  username: string;
}

type Status = "loading" | "guest" | "signing-in" | "signed-in";

interface PiContextValue {
  user: HearthUser | null;
  status: Status;
  error: string | null;
  signIn: () => Promise<boolean>;
  signOut: () => Promise<void>;
  pay: (purpose: string, extra?: Record<string, unknown>) => Promise<"completed" | "cancelled">;
}

const PiContext = createContext<PiContextValue | null>(null);

const AUTH_TIMEOUT_MS = 20_000;

/**
 * The Pi SDK only allows createPayment after authenticate() has run with the
 * "payments" scope in this page load. A session restored from our cookie
 * hasn't done that, so pay() re-authenticates first (quick once consented).
 */
let piAuthedThisPage = false;

/** Pi found a payment the user started but never finished: settle it. */
async function handleIncomplete(payment: PiPaymentDTO) {
  try {
    await api("/api/payments/incomplete", {
      method: "POST",
      body: JSON.stringify({ paymentId: payment.identifier, txid: payment.transaction?.txid ?? null }),
    });
  } catch (e) {
    console.error("[hearth] incomplete payment", e);
  }
}

export function PiProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<HearthUser | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);

  // Restore an existing session.
  useEffect(() => {
    api<{ user: HearthUser | null }>("/api/me")
      .then(({ user }) => {
        setUser(user);
        setStatus(user ? "signed-in" : "guest");
      })
      .catch(() => setStatus("guest"));
  }, []);

  const signIn = useCallback(async () => {
    setError(null);
    const inPiBrowser = looksLikePiBrowser();
    const Pi = getPi();
    if (!Pi) {
      setError(
        inPiBrowser
          ? "The Pi sign-in tool didn't load. Check your connection and reload the page."
          : "Please open Hearth in the Pi Browser to sign in.",
      );
      return false;
    }
    setStatus("signing-in");
    let step = "pi";
    try {
      const auth = await Promise.race([
        Pi.authenticate(["username", "payments"], handleIncomplete),
        new Promise<never>((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  inPiBrowser
                    ? "Pi didn't answer the sign-in request. Check that Pi Sign-In is set up for this app in the Developer Portal."
                    : "Please open Hearth in the Pi Browser to sign in.",
                ),
              ),
            AUTH_TIMEOUT_MS,
          ),
        ),
      ]);
      piAuthedThisPage = true;
      step = "server";
      const res = await api<{ user: HearthUser; token: string }>("/api/auth", {
        method: "POST",
        body: JSON.stringify({ accessToken: auth.accessToken }),
      });
      setToken(res.token);
      setUser(res.user);
      setStatus("signed-in");
      return true;
    } catch (e) {
      const detail = e instanceof Error ? e.message : typeof e === "string" ? e : JSON.stringify(e);
      console.error(`[hearth] sign-in failed at ${step}`, e);
      setError(step === "server" ? `Hearth couldn't confirm your sign-in: ${detail}` : detail || "Sign-in failed. Please try again.");
      setStatus("guest");
      return false;
    }
  }, []);

  const signOut = useCallback(async () => {
    await api("/api/auth", { method: "DELETE" }).catch(() => {});
    setToken(null);
    setUser(null);
    setStatus("guest");
  }, []);

  const pay = useCallback(
    (purpose: string, extra: Record<string, unknown> = {}) =>
      new Promise<"completed" | "cancelled">((resolve, reject) => {
        const Pi = getPi();
        if (!Pi) return reject(new Error("Please open Hearth in the Pi Browser to pay."));
        const ready = piAuthedThisPage
          ? Promise.resolve()
          : Pi.authenticate(["username", "payments"], handleIncomplete).then(() => {
              piAuthedThisPage = true;
            });
        ready
          .then(() =>
            api<{ amount: number; memo: string }>(`/api/payments/quote`, {
              method: "POST",
              body: JSON.stringify({ purpose, ...extra }),
            }),
          )
          .then(({ amount, memo }) => {
            Pi.createPayment(
              { amount, memo, metadata: { purpose, ...extra } },
              {
                onReadyForServerApproval: (paymentId) => {
                  api("/api/payments/approve", { method: "POST", body: JSON.stringify({ paymentId }) }).catch(reject);
                },
                onReadyForServerCompletion: (paymentId, txid) => {
                  api("/api/payments/complete", { method: "POST", body: JSON.stringify({ paymentId, txid }) })
                    .then(() => resolve("completed"))
                    .catch(reject);
                },
                onCancel: () => resolve("cancelled"),
                onError: (err) => reject(err),
              },
            );
          })
          .catch(reject);
      }),
    [],
  );

  return (
    <PiContext.Provider value={{ user, status, error, signIn, signOut, pay }}>{children}</PiContext.Provider>
  );
}

export function usePi() {
  const ctx = useContext(PiContext);
  if (!ctx) throw new Error("usePi must be used inside <PiProvider>");
  return ctx;
}
