import type { Metadata } from "next";
import { FeedbackForm } from "./FeedbackForm";

export const metadata: Metadata = { title: "Feedback" };

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-xl pt-8">
      <p className="eyebrow">Talk to the Hearth team</p>
      <h1 className="mt-2 text-3xl font-extrabold">Feedback</h1>
      <p className="mt-3 text-lg text-muted">
        Found a problem, have an idea, or a question about your data? Tell us here. Your message is encrypted and only
        the Hearth team reads it.
      </p>
      <FeedbackForm />
    </div>
  );
}
