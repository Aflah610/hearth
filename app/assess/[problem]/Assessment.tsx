"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { getProblem, type ProblemSlug } from "@/lib/problems";
import {
  questionsFor,
  SCREENING_CHOICE_LABEL,
  SCREENINGS,
  scoreScreening,
  type ScreeningId,
} from "@/lib/screenings";
import { saveResult } from "@/lib/result-store";
import { api } from "@/lib/pi-client";
import { usePi } from "@/components/PiProvider";
import { ProblemVisual } from "@/components/ProblemVisual";
import { ArrowIcon } from "@/components/ProblemCard";

type Stage = "choose" | "intro" | "questions" | "saving";

export function Assessment({ slug }: { slug: ProblemSlug }) {
  const problem = getProblem(slug)!;
  const router = useRouter();
  const { status } = usePi();

  const single = problem.screenings.length === 1;
  const [screeningId, setScreeningId] = useState<ScreeningId | null>(single ? problem.screenings[0] : null);
  const [stage, setStage] = useState<Stage>(single ? "intro" : "choose");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  const screening = screeningId ? SCREENINGS[screeningId] : null;
  const questions = useMemo(() => (screening ? questionsFor(screening) : []), [screening]);

  /* ---------- choose a tool (Something else: wellbeing or sleep) ---------- */
  if (stage === "choose") {
    return (
      <Shell slug={slug}>
        <h1 className="text-3xl font-extrabold">What would you like to check?</h1>
        <div className="mt-6 grid gap-3">
          {problem.screenings.map((id) => {
            const label = SCREENING_CHOICE_LABEL[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setScreeningId(id);
                  setStage("intro");
                }}
                className="card flex items-center justify-between gap-4 p-5 text-left hover:bg-cream"
              >
                <span>
                  <span className="block text-lg font-extrabold">{label?.title ?? SCREENINGS[id].name}</span>
                  <span className="mt-1 block text-muted">{label?.text}</span>
                </span>
                <ArrowIcon />
              </button>
            );
          })}
        </div>
      </Shell>
    );
  }

  if (!screening) return null;

  /* ---------- intro ---------- */
  if (stage === "intro") {
    const minutes = Math.max(1, Math.round(questions.length / 4));
    return (
      <Shell slug={slug}>
        <p className="eyebrow">{problem.title} check-in</p>
        <h1 className="mt-2 text-3xl font-extrabold">A few quick questions</h1>
        <p className="mt-3 text-lg text-muted">
          {questions.length} questions · about {minutes} minute{minutes > 1 ? "s" : ""}. Answer based on how things have
          really been, not how you think they should be.
        </p>
        <div className="mt-6 rounded-2xl bg-cream p-4 text-sm">
          <p>
            <strong>This is a screening, not a diagnosis.</strong> It helps you understand what you&apos;re going
            through and choose the right support.
          </p>
          <p className="mt-2 text-muted">
            Tool: {screening.name}. {screening.source}
          </p>
          {status !== "signed-in" && (
            <p className="mt-2 text-muted">
              You&apos;re not signed in, so your answers stay on this device only.
            </p>
          )}
        </div>
        <button type="button" className="btn-primary mt-8 w-full sm:w-auto" onClick={() => setStage("questions")}>
          Start <ArrowIcon />
        </button>
      </Shell>
    );
  }

  /* ---------- questions ---------- */
  const q = questions[index];
  const options = q.options ?? screening.options;
  const progress = Math.round((index / questions.length) * 100);

  async function finish(final: Record<string, number>) {
    if (!screeningId) return;
    setStage("saving");
    setError(null);
    try {
      const result = scoreScreening(screeningId, final);
      if (status === "signed-in") {
        // The server re-scores and stores encrypted answers. Saving is
        // best-effort: a failed save must never block the crisis screen.
        await api("/api/assessments", {
          method: "POST",
          body: JSON.stringify({ problem: slug, screeningId, answers: final }),
        }).catch((e) => console.error("[hearth] save assessment", e));
      }
      saveResult({ ...result, problem: slug, takenAt: new Date().toISOString() });
      router.push(result.crisis ? "/crisis?from=check-in" : "/result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setStage("questions");
    }
  }

  function answer(value: number) {
    const next = { ...answers, [q.id]: value };
    setAnswers(next);

    // PC-PTSD-5: no stressful event → skip to the safety question.
    if (q.gate && value === 0) {
      const safetyIdx = questions.findIndex((x) => x.crisis);
      if (safetyIdx > index) return setIndex(safetyIdx);
      return finish(next);
    }
    if (index + 1 < questions.length) setIndex(index + 1);
    else finish(next);
  }

  function back() {
    if (index === 0) return setStage(single ? "intro" : "choose");
    // Step back over questions skipped by a closed gate.
    let i = index - 1;
    while (i > 0 && answers[questions[i].id] === undefined) i--;
    setIndex(i);
  }

  return (
    <Shell slug={slug} compact>
      <div className="flex items-center justify-between text-sm font-bold text-muted">
        <button type="button" onClick={back} className="rounded-full px-2 py-1 hover:bg-cream">
          ← Back
        </button>
        <span aria-live="polite">
          {index + 1} of {questions.length}
        </span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-cream"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress"
      >
        <div className="h-full rounded-full bg-sun transition-all" style={{ width: `${progress}%` }} />
      </div>

      <fieldset className="mt-8" disabled={stage === "saving"}>
        <legend className="text-muted">{q.crisis && q.unscored ? "One more question, for your safety:" : screening.intro}</legend>
        <p className="mt-2 text-2xl leading-snug font-extrabold">{q.text}</p>
        <div className="mt-6 grid gap-3">
          {options.map((o) => {
            const selected = answers[q.id] === o.value;
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => answer(o.value)}
                aria-pressed={selected}
                className={`min-h-14 rounded-2xl border-2 px-5 py-3 text-left text-lg font-bold transition ${
                  selected ? "border-ink bg-butter" : "border-line bg-white hover:border-sun hover:bg-cream"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {stage === "saving" && <p className="mt-6 text-center font-bold text-muted">Working out your results…</p>}
      {error && (
        <p role="alert" className="mt-6 rounded-2xl bg-alert-soft p-4 font-bold text-alert">
          {error}
        </p>
      )}
    </Shell>
  );
}

function Shell({ slug, compact, children }: { slug: ProblemSlug; compact?: boolean; children: React.ReactNode }) {
  const problem = getProblem(slug)!;
  return (
    <div className="mx-auto max-w-xl pt-6">
      {!compact && (
        <>
          <Link href="/" className="text-sm font-bold text-muted hover:underline">
            ← All topics
          </Link>
          <div className="relative mt-4 mb-6 h-44 overflow-hidden rounded-[var(--radius-card)] sm:h-52">
            <ProblemVisual problem={problem} sizes="(min-width: 640px) 576px, 100vw" priority />
          </div>
        </>
      )}
      {children}
    </div>
  );
}
