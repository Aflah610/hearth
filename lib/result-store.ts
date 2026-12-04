"use client";

import type { ProblemSlug } from "./problems";
import type { ScoredResult } from "./screenings";

export interface StoredResult extends ScoredResult {
  problem: ProblemSlug;
  takenAt: string;
}

/** The latest result lives in this tab only, so guests can see it without an account. */
export const RESULT_KEY = "hearth:lastResult";

export function saveResult(r: StoredResult) {
  sessionStorage.setItem(RESULT_KEY, JSON.stringify(r));
}
