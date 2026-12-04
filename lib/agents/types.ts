/**
 * The contract between Hearth and the AI agents.
 *
 * Hearth (app/api/agent) handles sign-in, the plan and free trial, the
 * first crisis check, rate limits, encryption and storage. It then calls
 * `agent.reply()`.
 *
 * Each agent (lib/agents/<slug>/) owns its instructions, its model call,
 * and its own model-based safety checks.
 *
 * See docs/ai-agents-brief.md.
 */
import type { ProblemSlug } from "../problems";
import type { Level } from "../screenings";

export interface AgentMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AgentInput {
  problem: ProblemSlug;
  /** Oldest first. Hearth sends at most the last 30 messages; the newest is the user's. */
  messages: AgentMessage[];
  context: {
    /** Latest screening for this problem, if the user took one. */
    screening?: { label: string; level: Level; takenAt: string };
    /** Days in a row with a mood check-in (0 if none). */
    streakDays: number;
    /** True during the free trial. */
    trial: boolean;
    /** BCP-47 tag from the browser, e.g. "en-IN". A hint only: reply in the language the user writes in. */
    locale: string;
  };
  // Deliberately absent: Pi username, Pi uid, nickname, location, payment data.
}

export type AgentEvent =
  /** A piece of the reply text, streamed. */
  | { type: "text"; delta: string }
  /**
   * The agent believes the user may be at risk (self-harm, suicide,
   * harm to others, abuse, medical emergency). Hearth stops the chat
   * normally, shows the crisis screen and alerts a psychologist.
   * Send it BEFORE any text for that turn.
   */
  | { type: "crisis"; reason: CrisisReason }
  /** Show a button under the reply, e.g. "Talk to a psychologist". */
  | { type: "suggest"; target: "psychologist" | "peer-connect" | "breathing" | "mood-checkin" }
  /** Something Hearth should know about but that is not a crisis. */
  | { type: "flag"; reason: "under-18" | "asked-for-diagnosis" | "asked-for-medication" | "off-topic-abuse" };

export type CrisisReason = "self-harm" | "suicide" | "harm-to-others" | "abuse" | "medical-emergency";

export interface Agent {
  problem: ProblemSlug;
  /** Bump on every change to the instructions, e.g. "anxiety-1.3.0". */
  version: string;
  /** Licensed psychologists who approved THIS version. Empty = not allowed to go live. */
  reviewedBy: string[];
  /** First message shown when the chat opens. Fixed text, no model call. */
  openingMessage: string;
  /** Stream the reply. Must stop promptly when `signal` aborts. */
  reply(input: AgentInput, signal: AbortSignal): AsyncIterable<AgentEvent>;
}
