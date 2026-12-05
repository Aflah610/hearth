import type { ScreeningId } from "./screenings";

export type ProblemSlug =
  | "anxiety"
  | "depression"
  | "relationship"
  | "stress"
  | "loneliness"
  | "something-else"
  | "ocd"
  | "adhd"
  | "ptsd";

export type Tint = "butter" | "sky" | "blush" | "sage" | "sand";

export interface Problem {
  slug: ProblemSlug;
  title: string;
  /** One line shown on the card. */
  short: string;
  /** What the AI companion focuses on (shown on the result page). */
  agentFocus: string;
  /** Screening tools offered. More than one = the user picks. */
  screenings: ScreeningId[];
  /** Phase 1 (Jan 5): Anxiety, Stress, Depression. */
  agentLive: boolean;
  /** Always show the psychologist option first (e.g. PTSD). */
  psychologistFirst?: boolean;
  tint: Tint;
  /** Card illustration in /public/cards. Without one, a drawn SVG is used. */
  image?: string;
}

export const PROBLEMS: Problem[] = [
  {
    slug: "anxiety",
    title: "Anxiety",
    short: "Worry, tension, restlessness",
    agentFocus: "CBT coping skills, breathing exercises and gentle thought reframing",
    screenings: ["gad7"],
    agentLive: true,
    tint: "sky",
    image: "/cards/anxiety.webp",
  },
  {
    slug: "depression",
    title: "Depression",
    short: "Low mood, loss of interest",
    agentFocus: "Small daily activities that lift mood, and mood tracking",
    screenings: ["phq9"],
    agentLive: true,
    tint: "butter",
    image: "/cards/depression.webp",
  },
  {
    slug: "relationship",
    title: "Relationship",
    short: "Connection, trust, conflict",
    agentFocus: "Communication skills for calmer, clearer conversations",
    screenings: ["relationship-checkin"],
    agentLive: false,
    tint: "blush",
    image: "/cards/relationship.webp",
  },
  {
    slug: "stress",
    title: "Stress",
    short: "Pressure, overwhelm, burnout",
    agentFocus: "Stress management, planning and recovery routines",
    screenings: ["pss10"],
    agentLive: true,
    tint: "sage",
    image: "/cards/stress.webp",
  },
  {
    slug: "loneliness",
    title: "Loneliness",
    short: "Feeling alone or disconnected",
    agentFocus: "Building connection step by step, with links to Peer Connect",
    screenings: ["ucla3"],
    agentLive: false,
    tint: "sand",
    image: "/cards/loneliness.webp",
  },
  {
    slug: "something-else",
    title: "Something else",
    short: "Sleep, confidence, anger, burnout",
    agentFocus: "Confidence, anger and burnout support",
    screenings: ["who5", "isi"],
    agentLive: false,
    tint: "butter",
    image: "/cards/other.webp",
  },
  {
    slug: "ocd",
    title: "OCD",
    short: "Unwanted thoughts, repeated urges",
    agentFocus: "Understanding OCD and coping skills (exposure work stays with psychologists)",
    screenings: ["ocd-checkin"],
    agentLive: false,
    tint: "sky",
    image: "/cards/ocd.webp",
  },
  {
    slug: "adhd",
    title: "ADHD",
    short: "Focus, planning, follow-through",
    agentFocus: "Task breakdown, routines, reminders and focus timers",
    screenings: ["asrs"],
    agentLive: false,
    tint: "sage",
    image: "/cards/adhd.webp",
  },
  {
    slug: "ptsd",
    title: "PTSD",
    short: "After a frightening experience",
    agentFocus: "Grounding and calming skills, and help with sleep and nightmares",
    screenings: ["pcptsd5"],
    agentLive: false,
    psychologistFirst: true,
    tint: "blush",
    image: "/cards/ptsd.webp",
  },
];

export function getProblem(slug: string): Problem | undefined {
  return PROBLEMS.find((p) => p.slug === slug);
}
