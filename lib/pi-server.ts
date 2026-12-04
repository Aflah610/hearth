import "server-only";

/**
 * Pi Platform API (server side).
 * Docs: https://github.com/pi-apps/pi-platform-docs
 */
const PI_API = "https://api.minepi.com/v2";

export interface PiMe {
  uid: string;
  username: string;
  credentials?: { scopes: string[]; valid_until: { timestamp: number; iso8601: string } };
}

export interface PiPayment {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  from_address: string;
  to_address: string;
  direction: "user_to_app" | "app_to_user";
  created_at: string;
  network: string;
  status: {
    developer_approved: boolean;
    transaction_verified: boolean;
    developer_completed: boolean;
    cancelled: boolean;
    user_cancelled: boolean;
  };
  transaction: null | { txid: string; verified: boolean; _link: string };
}

/** Verifies a user's access token with Pi. Never trust the client's uid. */
export async function verifyAccessToken(accessToken: string): Promise<PiMe | null> {
  const res = await fetch(`${PI_API}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as PiMe;
}

function appHeaders() {
  const key = process.env.PI_API_KEY;
  if (!key) throw new Error("PI_API_KEY is not set");
  return { Authorization: `Key ${key}`, "Content-Type": "application/json" };
}

async function piFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${PI_API}${path}`, { ...init, headers: appHeaders(), cache: "no-store" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Pi API ${path} failed: ${res.status} ${text}`);
  }
  return (await res.json()) as T;
}

export const getPayment = (id: string) => piFetch<PiPayment>(`/payments/${encodeURIComponent(id)}`);

export const approvePayment = (id: string) =>
  piFetch<PiPayment>(`/payments/${encodeURIComponent(id)}/approve`, { method: "POST" });

export const completePayment = (id: string, txid: string) =>
  piFetch<PiPayment>(`/payments/${encodeURIComponent(id)}/complete`, {
    method: "POST",
    body: JSON.stringify({ txid }),
  });

export const cancelPayment = (id: string) =>
  piFetch<PiPayment>(`/payments/${encodeURIComponent(id)}/cancel`, { method: "POST" });
