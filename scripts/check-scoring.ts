// Sanity checks for screening scores. Run: npx tsx scripts/check-scoring.ts
import assert from "node:assert/strict";
import { scoreScreening } from "../lib/screenings";

const all = (ids: string[], v: number) => Object.fromEntries(ids.map((k) => [k, v]));
const q = (n: number) => Array.from({ length: n }, (_, i) => `q${i + 1}`);

// PHQ-9: max score, severe, item 9 triggers crisis
let r = scoreScreening("phq9", all(q(9), 3));
assert.equal(r.score, 27); assert.equal(r.level, "severe"); assert.equal(r.crisis, true);
r = scoreScreening("phq9", { ...all(q(8), 1), q9: 0 });
assert.equal(r.score, 8); assert.equal(r.level, "mild"); assert.equal(r.crisis, false);

// GAD-7 needs the added safety question
assert.throws(() => scoreScreening("gad7", all(q(7), 2)));
r = scoreScreening("gad7", { ...all(q(7), 2), safety: 0 });
assert.equal(r.score, 14); assert.equal(r.level, "moderate");
r = scoreScreening("gad7", { ...all(q(7), 0), safety: 1 });
assert.equal(r.crisis, true);

// PSS-10 reverse items 4,5,7,8: all "Never" (0) → 4 reversed items score 4 each = 16
r = scoreScreening("pss10", { ...all(q(10), 0), safety: 0 });
assert.equal(r.score, 16); assert.equal(r.level, "moderate");

// WHO-5 percent
r = scoreScreening("who5", { ...all(q(5), 5), safety: 0 });
assert.equal(r.score, 100); assert.equal(r.level, "minimal");
r = scoreScreening("who5", { ...all(q(5), 1), safety: 0 });
assert.equal(r.score, 20); assert.equal(r.level, "severe");

// ASRS: q1-3 positive at >=2, q4-6 at >=3
r = scoreScreening("asrs", { ...all(q(3), 2), ...all(["q4", "q5", "q6"], 2), safety: 0 });
assert.equal(r.score, 3);

// PC-PTSD-5 gate closed: only exposure + safety needed
r = scoreScreening("pcptsd5", { exposure: 0, safety: 0 });
assert.equal(r.score, 0); assert.equal(r.level, "minimal");
r = scoreScreening("pcptsd5", { exposure: 1, ...all(q(5), 1), safety: 0 });
assert.equal(r.score, 5); assert.equal(r.level, "severe");

// Tampered values rejected
assert.throws(() => scoreScreening("phq9", { ...all(q(8), 1), q9: 7 }));

console.log("All scoring checks passed");
