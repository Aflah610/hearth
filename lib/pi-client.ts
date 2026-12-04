"use client";

/* Minimal types for the Pi SDK loaded from https://sdk.minepi.com/pi-sdk.js */

export interface PiAuthResult {
  accessToken: string;
  user: { uid: string; username?: string };
}

export interface PiPaymentDTO {
  identifier: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  transaction: null | { txid: string; verified: boolean; _link: string };
}

export interface PaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: PiPaymentDTO) => void;
}

export interface PiSDK {
  init: (config: { version: string; sandbox?: boolean }) => void;
  authenticate: (
    scopes: string[],
    onIncompletePaymentFound: (payment: PiPaymentDTO) => void,
  ) => Promise<PiAuthResult>;
  createPayment: (
    data: { amount: number; memo: string; metadata: Record<string, unknown> },
    callbacks: PaymentCallbacks,
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiSDK;
  }
}

let initialised = false;

export function getPi(): PiSDK | null {
  if (typeof window === "undefined" || !window.Pi) return null;
  if (!initialised) {
    window.Pi.init({ version: "2.0", sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX === "true" });
    initialised = true;
  }
  return window.Pi;
}

/** Best-effort: the Pi Browser identifies itself in the user agent. */
export function looksLikePiBrowser(): boolean {
  return typeof navigator !== "undefined" && /PiBrowser/i.test(navigator.userAgent);
}

/* ---------- our own API, with the session token attached ---------- */

const TOKEN_KEY = "hearth:token";

export function setToken(token: string | null) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? sessionStorage.getItem(TOKEN_KEY) : null;
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((body as { error?: string }).error ?? `Request failed (${res.status})`);
  return body as T;
}
