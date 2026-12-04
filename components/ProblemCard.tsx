import Link from "next/link";
import type { Problem } from "@/lib/problems";
import { ProblemVisual } from "./ProblemVisual";

export { TINT_BG } from "./tints";

export function ArrowIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProblemCard({ problem, priority }: { problem: Problem; priority?: boolean }) {
  return (
    <Link
      href={`/assess/${problem.slug}`}
      className="card group flex w-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgba(43,37,33,0.25)]"
    >
      <div className="relative h-44 overflow-hidden">
        <ProblemVisual
          problem={problem}
          priority={priority}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw"
        />
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 p-4">
        <div>
          <h3 className="text-lg font-extrabold leading-tight">{problem.title}</h3>
          <p className="mt-1 text-sm text-muted">{problem.short}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-butter text-ink transition group-hover:bg-ink group-hover:text-white">
          <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}
