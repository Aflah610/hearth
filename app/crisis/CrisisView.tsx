"use client";

import Link from "next/link";
import { useState } from "react";
import { FIND_A_HELPLINE_URL, HELPLINES } from "@/lib/crisis";
import { ArrowIcon } from "@/components/ProblemCard";

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
      <path
        d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CrisisView({ initialCountry, fromCheckIn }: { initialCountry: string; fromCheckIn: boolean }) {
  const [code, setCode] = useState(initialCountry);
  const country = HELPLINES.find((h) => h.code === code) ?? HELPLINES[0];

  return (
    <div className="mx-auto max-w-xl pt-8">
      <p className="eyebrow text-alert">You are not alone</p>
      <h1 className="mt-2 text-3xl leading-tight font-extrabold">
        {fromCheckIn ? "Thank you for telling us. Let's get you support now." : "Get help right now"}
      </h1>
      <p className="mt-3 text-lg text-muted">
        If you are thinking about ending your life or hurting yourself, please reach out now. These services are free,
        confidential, and staffed by trained people.
      </p>

      <section className="mt-6 rounded-[var(--radius-card)] border-2 border-alert/30 bg-alert-soft p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">Helplines in</h2>
          <label className="sr-only" htmlFor="country">
            Country
          </label>
          <select
            id="country"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-11 rounded-full border border-line bg-white px-4 font-bold"
          >
            {HELPLINES.map((h) => (
              <option key={h.code} value={h.code}>
                {h.country}
              </option>
            ))}
          </select>
        </div>

        <ul className="mt-4 grid gap-3">
          {country.lines.map((l) => (
            <li key={l.name + l.phone}>
              <a
                href={`tel:${l.phone}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 hover:ring-2 hover:ring-alert"
              >
                <span>
                  <span className="block font-extrabold">{l.name}</span>
                  {l.note && <span className="block text-sm text-muted">{l.note}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-alert px-4 py-2 font-extrabold text-white">
                  <PhoneIcon /> {l.display}
                </span>
              </a>
            </li>
          ))}
          <li>
            <a
              href={`tel:${country.emergency}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 hover:ring-2 hover:ring-alert"
            >
              <span>
                <span className="block font-extrabold">Emergency services</span>
                <span className="block text-sm text-muted">If you are in immediate danger</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-4 py-2 font-extrabold text-white">
                <PhoneIcon /> {country.emergency}
              </span>
            </a>
          </li>
        </ul>

        <p className="mt-4 text-sm">
          Another country?{" "}
          <a href={FIND_A_HELPLINE_URL} target="_blank" rel="noopener noreferrer" className="font-bold underline">
            Find a free helpline near you
          </a>
          .
        </p>
      </section>

      <Link
        href="/psychologists?urgent=1"
        className="card mt-4 flex items-center justify-between gap-4 border-2 border-ink p-5 hover:bg-cream"
      >
        <span>
          <span className="block text-lg font-extrabold">Talk to a psychologist now</span>
          <span className="mt-1 block text-muted">See which of our licensed psychologists are available soonest.</span>
        </span>
        <ArrowIcon className="h-6 w-6 shrink-0" />
      </Link>

      <section className="card mt-4 flex items-center gap-5 p-5">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
          <div className="animate-breathe absolute inset-0 rounded-full bg-butter" />
          <div className="relative h-6 w-6 rounded-full bg-sun" />
        </div>
        <div>
          <h2 className="font-extrabold">Breathe with the circle</h2>
          <p className="mt-1 text-sm text-muted">
            Breathe in as it grows, out as it shrinks. Look around and name five things you can see. You can get
            through the next few minutes.
          </p>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        {fromCheckIn && (
          <Link href="/result" className="btn-ghost">
            I&apos;m safe right now: see my results
          </Link>
        )}
        <Link href="/" className="btn-ghost">
          Back to Hearth
        </Link>
      </div>
    </div>
  );
}
