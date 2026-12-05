"use client";

import Link from "next/link";
import { useState } from "react";
import { usePi } from "@/components/PiProvider";
import { api } from "@/lib/pi-client";
import { containsContactDetails, FEEDBACK_MAX, FEEDBACK_TOPICS, type FeedbackTopic } from "@/lib/feedback";

export function FeedbackForm() {
  const { status, signIn } = usePi();
  const [topic, setTopic] = useState<FeedbackTopic | "">("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [crisis, setCrisis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasContact = containsContactDetails(message);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!topic) return setError("Please choose a topic.");
    setState("sending");
    try {
      const res = await api<{ crisis: boolean }>("/api/feedback", {
        method: "POST",
        body: JSON.stringify({ topic, message }),
      });
      setCrisis(res.crisis);
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your feedback. Please try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="mt-8 space-y-4" role="status">
        <p className="rounded-2xl bg-sage p-4 font-bold">Thank you. Your message has reached the Hearth team. ✓</p>
        {crisis && <CrisisNote />}
        <button
          type="button"
          className="btn-soft"
          onClick={() => {
            setTopic("");
            setMessage("");
            setCrisis(false);
            setState("idle");
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  if (status === "loading") return <p className="mt-8 text-muted">Loading…</p>;

  if (status !== "signed-in") {
    return (
      <div className="card mt-8 p-6">
        <p className="font-bold">Sign in with Pi to send feedback.</p>
        <p className="mt-2 text-muted">This keeps out spam and lets us answer questions about your own data.</p>
        <button type="button" className="btn-primary mt-4" onClick={signIn}>
          Sign in with Pi
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-6">
      <fieldset>
        <legend className="font-extrabold">What is it about?</legend>
        <div className="mt-3 grid gap-2">
          {(Object.keys(FEEDBACK_TOPICS) as FeedbackTopic[]).map((t) => (
            <label
              key={t}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 font-semibold ${
                topic === t ? "border-sun-deep bg-butter" : "border-line bg-white"
              }`}
            >
              <input
                type="radio"
                name="topic"
                value={t}
                checked={topic === t}
                onChange={() => setTopic(t)}
                className="accent-[#e9b93c]"
              />
              {FEEDBACK_TOPICS[t]}
            </label>
          ))}
        </div>
      </fieldset>

      {topic === "safety" && (
        <p className="rounded-2xl bg-alert-soft p-4 text-sm font-semibold text-alert">
          If someone is in danger right now, don&apos;t wait for us:{" "}
          <Link href="/crisis" className="underline">
            see crisis helplines
          </Link>
          .
        </p>
      )}

      <div>
        <label htmlFor="message" className="font-extrabold">
          Your message
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={FEEDBACK_MAX}
          rows={6}
          required
          className="mt-3 w-full rounded-2xl border border-line bg-white p-4 leading-relaxed outline-none focus:border-sun-deep"
          placeholder="Tell us what happened or what you'd like to see."
        />
        <div className="mt-1 flex justify-between gap-4 text-sm text-muted">
          <span>Please don&apos;t include your email or phone number. We reply inside Hearth.</span>
          <span className="shrink-0">
            {message.length}/{FEEDBACK_MAX}
          </span>
        </div>
        {hasContact && (
          <p className="mt-2 text-sm font-bold text-alert">
            This looks like an email address or phone number. Please remove it before sending.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-alert-soft p-4 font-bold text-alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn-primary"
        disabled={state === "sending" || !topic || message.trim().length < 3 || hasContact}
      >
        {state === "sending" ? "Sending…" : "Send feedback"}
      </button>
    </form>
  );
}

function CrisisNote() {
  return (
    <div className="rounded-2xl bg-alert-soft p-4 text-alert">
      <p className="font-bold">It sounds like things might be really hard right now.</p>
      <p className="mt-1">
        The team reads feedback, but not straight away. Please reach out to someone who can help now.
      </p>
      <Link href="/crisis?from=feedback" className="mt-3 inline-block font-bold underline">
        See crisis helplines
      </Link>
    </div>
  );
}
