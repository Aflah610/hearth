import type { ProblemSlug } from "@/lib/problems";

const INK = "#2B2521";
const SUN = "#F6D26B";
const W = "#FFFFFF";

/** Small, calm illustrations for the problem cards. Decorative only. */
export function ProblemArt({ slug, className }: { slug: ProblemSlug; className?: string }) {
  const common = { fill: "none", stroke: INK, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  const art: Record<ProblemSlug, React.ReactNode> = {
    anxiety: (
      <>
        <path d="M34 50a14 14 0 0 1 4-27 18 18 0 0 1 33 4 12 12 0 0 1 3 23Z" {...common} fill={W} />
        <path d="M24 66c8-5 14 5 22 0s14 5 22 0 14 5 22 0" {...common} />
        <path d="M34 76c8-5 14 5 22 0s14 5 22 0" {...common} opacity=".45" />
      </>
    ),
    depression: (
      <>
        <circle cx="76" cy="30" r="13" fill={SUN} />
        <path d="M30 60a14 14 0 0 1 4-27 18 18 0 0 1 33 4 12 12 0 0 1 3 23Z" {...common} fill={W} />
        <path d="M38 70v6M50 70v8M62 70v6" {...common} opacity=".5" />
      </>
    ),
    relationship: (
      <>
        <circle cx="48" cy="44" r="20" {...common} fill={W} />
        <circle cx="72" cy="44" r="20" {...common} fill={SUN} fillOpacity=".55" />
        <path d="M60 37c-2-4-9-3-9 3 0 5 9 10 9 10s9-5 9-10c0-6-7-7-9-3Z" fill={INK} />
      </>
    ),
    stress: (
      <>
        <ellipse cx="60" cy="72" rx="30" ry="8" {...common} fill={W} />
        <ellipse cx="60" cy="55" rx="22" ry="8" {...common} fill={SUN} />
        <ellipse cx="60" cy="39" rx="15" ry="7" {...common} fill={W} />
        <ellipse cx="60" cy="25" rx="8" ry="5" fill={INK} />
      </>
    ),
    loneliness: (
      <>
        <path d="M86 20a11 11 0 1 0 8 18 13 13 0 0 1-8-18Z" fill={SUN} />
        <circle cx="50" cy="40" r="9" {...common} fill={W} />
        <path d="M34 74c0-12 7-20 16-20s16 8 16 20" {...common} fill={W} />
        <path d="M24 78h72" {...common} opacity=".4" />
      </>
    ),
    "something-else": (
      <>
        <path d="M60 16c3 16 8 21 24 24-16 3-21 8-24 24-3-16-8-21-24-24 16-3 21-8 24-24Z" {...common} fill={SUN} />
        <circle cx="88" cy="68" r="5" fill={INK} />
        <circle cx="30" cy="70" r="3.5" fill={INK} opacity=".5" />
      </>
    ),
    ocd: (
      <>
        <path d="M60 46c0-5 4-8 8-8 7 0 11 6 11 12 0 10-8 17-18 17-12 0-21-10-21-22 0-14 11-25 25-25 16 0 28 13 28 29" {...common} />
        <circle cx="60" cy="46" r="5" fill={SUN} stroke={INK} strokeWidth={3} />
      </>
    ),
    adhd: (
      <>
        <circle cx="56" cy="48" r="26" {...common} fill={W} />
        <circle cx="56" cy="48" r="15" {...common} fill={SUN} />
        <circle cx="56" cy="48" r="4" fill={INK} />
        <path d="M58 46 92 18M84 16l8 2-2 8" {...common} />
      </>
    ),
    ptsd: (
      <>
        <path d="M60 14 84 24v18c0 16-10 28-24 34-14-6-24-18-24-34V24Z" {...common} fill={W} />
        <path d="M60 62c-9-8-10-20 0-30 10 10 9 22 0 30Z" {...common} fill={SUN} />
        <path d="M60 64V40" {...common} />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
      {art[slug]}
    </svg>
  );
}
