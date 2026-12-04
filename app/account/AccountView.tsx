"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/pi-client";
import { usePi } from "@/components/PiProvider";

export function AccountView() {
  const { user, status, signIn, signOut } = usePi();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function deleteAll() {
    setBusy(true);
    try {
      await api("/api/me", { method: "DELETE" });
      sessionStorage.clear();
      await signOut();
      setMessage("All your data has been deleted.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not delete your data.");
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl pt-8">
      <h1 className="text-3xl font-extrabold">Your data</h1>

      {message && (
        <p role="status" className="mt-4 rounded-2xl bg-sage p-4 font-bold">
          {message}
        </p>
      )}

      {status !== "signed-in" || !user ? (
        <div className="mt-6">
          <p className="text-muted">Sign in with Pi to see and manage your data.</p>
          <button type="button" className="btn-primary mt-4" onClick={signIn}>
            Sign in with Pi
          </button>
        </div>
      ) : (
        <>
          <dl className="card mt-6 divide-y divide-line">
            <div className="flex justify-between gap-4 p-4">
              <dt className="text-muted">Nickname others see</dt>
              <dd className="font-bold">{user.nickname}</dd>
            </div>
            <div className="flex justify-between gap-4 p-4">
              <dt className="text-muted">Pi username (private)</dt>
              <dd className="font-bold">@{user.username}</dd>
            </div>
          </dl>

          <p className="mt-6 text-muted">
            We store only what Hearth needs to work. Your check-in answers are encrypted. We never sell your data.{" "}
            <Link href="/privacy" className="font-bold text-ink underline">
              Read our privacy policy
            </Link>
            .
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn-ghost" onClick={signOut}>
              Sign out
            </button>
            {!confirming ? (
              <button type="button" className="btn border border-alert text-alert" onClick={() => setConfirming(true)}>
                Delete all my data
              </button>
            ) : (
              <div className="w-full rounded-2xl bg-alert-soft p-4">
                <p className="font-bold">
                  This permanently deletes your account, check-ins and chats. It cannot be undone.
                </p>
                <div className="mt-3 flex gap-3">
                  <button type="button" disabled={busy} className="btn bg-alert text-white" onClick={deleteAll}>
                    {busy ? "Deleting…" : "Yes, delete everything"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
