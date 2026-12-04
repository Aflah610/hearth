import type { ProblemSlug } from "../problems";
import type { Agent } from "./types";

/**
 * Registered agents. Add one line per finished agent, e.g.
 *   import { anxiety } from "./anxiety";
 *   ...
 *   anxiety,
 *
 * An agent goes live only if it is registered here, `reviewedBy` is not
 * empty, AND `agentLive` is true for it in lib/problems.ts.
 */
export const AGENTS: Partial<Record<ProblemSlug, Agent>> = {};

export function liveAgent(problem: ProblemSlug): Agent | undefined {
  const a = AGENTS[problem];
  return a && a.reviewedBy.length > 0 ? a : undefined;
}
