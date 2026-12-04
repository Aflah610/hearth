"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { getProblem, type Problem } from "@/lib/problems";
import { SCREENINGS, type Level } from "@/lib/screenings";
import { RESULT_KEY, type StoredResult } from "@/lib/result-store";
import { ProblemVisual } from "@/components/ProblemVisual";
import { ArrowIcon, TINT_BG } from "@/components/ProblemCard";

const subscribe = () => () => {};
const readRaw = () => sessionStorage.getItem(RESULT_KEY);

const LEVELS: Level[] = ["minimal", "mild", "moderate", "severe"];
const LEVEL_COLOR: Record<Level, string> = {
  minimal: "bg-sage",
  mild: "bg-butter",
  moderate: "bg-sun",
  severe: "bg-[#E8957F]",
};

type ChoiceId = "psychologist" | "peer" | "agent";

function orderChoices(r: StoredResult, p: Problem): ChoiceId[] {
  if (r.crisis || r.level === "severe" || p.psychologistFirst) return ["psychologist", "peer", "agent"];
  if (r.level === "moderate") return ["psychologist", "agent", "peer"];
  return ["agent", "peer", "psychologist"];
}

export function ResultView() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const result = useMemo(() => (raw ? (JSON.parse(raw) as StoredResult) : null), [raw]);

  if (!result) {
    return (
      <div className="mx-auto max-w-xl pt-16 text-center">
        <h1 className="text-3xl font-extrabold">No check-in yet</h1>
        <p className="mt-3 text-muted">Pick a topic to take a free, two-minute check-in.</p>
        <Link href="/" className="btn-primary mt-6">
          Choose a topic
        </Link>
      </div>
    );
  }

  const problem = getProblem(result.problem)!;
  const screening = SCREENINGS[result.screeningId];
  const choices = orderChoices(result, problem);
  const recommendPsych = choices[0] === "psychologist";

  return (
    <div className="mx-auto max-w-xl pt-6">
      {result.crisis && (
        <Link
          href="/crisis"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-alert-soft p-4 font-bold text-alert"
        >
          You mentioned thoughts of harming yourself. Support is available right now.
          <ArrowIcon />
        </Link>
      )}

      <section className="card overflow-hidden">
        <div className={`${TINT_BG[problem.tint]} flex items-center gap-4 p-5`}>
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl">
            <ProblemVisual problem={problem} sizes="80px" />
          </div>
          <div>
            <p className="eyebrow">Your {problem.title.toLowerCase()} check-in</p>
            <h1 className="text-2xl font-extrabold">{result.label}</h1>
          </div>
        </div>

        <div className="p-5">
          <p className="text-3xl font-extrabold">
            {result.score}
            <span className="text-lg text-muted">
              {result.scoreAsPercent ? "%" : ` / ${result.maxScore}`}
            </span>
          </p>

          <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
            {LEVELS.map((l) => (
              <div
                key={l}
                className={`h-2.5 rounded-full ${LEVELS.indexOf(l) <= LEVELS.indexOf(result.level) ? LEVEL_COLOR[result.level] : "bg-cream"} ${l === result.level ? "ring-2 ring-ink/70" : ""}`}
              />
            ))}
          </div>
          <div className="mt-1 grid grid-cols-4 text-xs font-bold text-muted capitalize" aria-hidden="true">
            {LEVELS.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>

          <p className="mt-4 text-lg">{result.summary}</p>
          <p className="mt-4 text-sm text-muted">
            This is a screening result from the {screening.name}, not a diagnosis.
            {!result.validated && " This check-in is not a validated clinical tool."} Only a qualified professional can
            diagnose a condition.
          </p>
        </div>
      </section>

      <h2 className="mt-10 text-2xl font-extrabold">What would help most right now?</h2>
      <ul className="mt-4 grid gap-3">
        {choices.map((c, i) => (
          <li key={c}>
            <Choice id={c} problem={problem} recommended={i === 0 && recommendPsych} />
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/assess/${problem.slug}`} className="btn-ghost">
          Retake
        </Link>
        <Link href="/" className="btn-ghost">
          Check another topic
        </Link>
      </div>
    </div>
  );
}

function Choice({ id, problem, recommended }: { id: ChoiceId; problem: Problem; recommended: boolean }) {
  const content = {
    psychologist: {
      href: `/psychologists?problem=${problem.slug}`,
      title: "Talk to a psychologist",
      text: "A private session with a licensed psychologist, inside Hearth. Paid in Pi.",
      tag: "Paid in Pi",
    },
    peer: {
      href: "/connect",
      title: "Talk to a peer listener",
      text: "Chat anonymously with a trained, verified listener who has been there too.",
      tag: "Free",
    },
    agent: {
      href: `/agent/${problem.slug}`,
      title: `${problem.title} companion (AI)`,
      text: `${problem.agentFocus}. Wellness support, not therapy.`,
      tag: problem.agentLive ? "Free trial" : "Coming soon",
    },
  }[id];

  return (
    <Link
      href={content.href}
      className={`card flex items-center justify-between gap-4 p-5 transition hover:bg-cream ${recommended ? "border-2 border-ink" : ""}`}
    >
      <span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-extrabold">{content.title}</span>
          {recommended && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-white">Recommended</span>}
          <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-bold">{content.tag}</span>
        </span>
        <span className="mt-1 block text-muted">{content.text}</span>
      </span>
      <ArrowIcon className="h-6 w-6 shrink-0" />
    </Link>
  );
}
