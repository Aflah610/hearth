"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { usePi } from "./PiProvider";

export function SiteHeader() {
  const { user, status, error, signIn } = usePi();

  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-3 px-5">
        <Link href="/" aria-label="Hearth home">
          <Logo />
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/crisis"
            className="whitespace-nowrap rounded-full bg-alert-soft px-3 py-2 text-sm font-bold text-alert hover:bg-alert hover:text-white"
          >
            Need help now?
          </Link>
          {status === "signed-in" && user ? (
            <Link
              href="/account"
              className="block max-w-[7.5rem] truncate rounded-full bg-cream px-3 py-2 text-sm font-bold sm:max-w-[11rem]"
              title="Your anonymous nickname"
            >
              {user.nickname}
            </Link>
          ) : (
            <button
              type="button"
              onClick={signIn}
              disabled={status === "loading" || status === "signing-in"}
              className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              {status === "signing-in" ? "Signing in…" : "Sign in with Pi"}
            </button>
          )}
        </div>
      </div>
      {error && status !== "signed-in" && (
        <p role="alert" className="border-t border-line bg-butter px-5 py-2 text-center text-sm font-semibold">
          {error}
        </p>
      )}
    </header>
  );
}
