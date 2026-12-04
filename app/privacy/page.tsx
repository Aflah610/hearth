import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

// DRAFT: have it reviewed (ideally by a lawyer familiar with India's DPDP Act 2023)
// and fill in the [bracketed] details before submission.
const UPDATED = "December 2026";

const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: "Who we are",
    p: [
      "Hearth is a mental wellness app that runs inside the Pi Browser. It is operated by [legal name / entity], [country]. Contact: [in-app support channel or contact address].",
    ],
  },
  {
    h: "What we collect",
    p: [
      "Pi account details: your Pi user ID and Pi username, provided by the Pi Authentication SDK when you sign in. We never ask for your Pi wallet passphrase.",
      "An anonymous nickname we create for you. Other users only ever see this nickname, never your Pi username.",
      "Your check-in answers and scores, daily mood check-ins, and, when those features launch, your chats with AI companions, peer listeners and psychologists.",
      "Payment records: the Pi payment ID, amount, purpose and transaction ID.",
      "We do not collect your email address, phone number, real name or location history. To show the right crisis helplines we use your approximate country from your connection; we do not store it.",
    ],
  },
  {
    h: "How we use it",
    p: [
      "To show your results, provide the support you choose, process Pi payments, keep the community safe (including detecting crisis situations and handling reports), and improve Hearth.",
      "We never sell your data, never use it for advertising, and never share it with employers, insurers or data brokers.",
    ],
  },
  {
    h: "How we protect it",
    p: [
      "Check-in answers and chat messages are encrypted (AES-256) before they are stored. Our database cannot be reached directly from the internet: only our servers can read it, after checking your Pi sign-in.",
      "Only the psychologist you book can see what you share in your session. Psychologists reviewing safety reports see only the reported conversation.",
    ],
  },
  {
    h: "AI companions",
    p: [
      "AI companions are wellness support, not therapy, and cannot diagnose or advise on medication. Messages you send to an AI companion are processed by our AI provider [provider name] to generate a reply, under terms that do not allow them to train on your data.",
    ],
  },
  {
    h: "Safety",
    p: [
      "If something you write suggests you may be in danger, Hearth will show you crisis helplines and offer a connection to a psychologist. In a peer chat, a crisis may be escalated to one of our psychologists.",
    ],
  },
  {
    h: "Your choices",
    p: [
      "You can delete all your data at any time from the Your data page. This permanently removes your account, check-ins and chats. Payment records are kept only as long as needed for accounting and are no longer linked to you.",
      "Data is kept until you delete it, or for [24] months after your last sign-in, after which it is deleted automatically.",
    ],
  },
  {
    h: "Age",
    p: ["Hearth is for adults aged 18 and over."],
  },
  {
    h: "Changes",
    p: ["If we change this policy we will show a notice in the app before the change takes effect."],
  },
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-xl pt-8">
      <p className="eyebrow">Last updated {UPDATED}</p>
      <h1 className="mt-2 text-3xl font-extrabold">Privacy policy</h1>
      <p className="mt-3 text-lg text-muted">
        Your mental health is personal. Hearth is built to collect as little as possible and to protect what it does
        keep.
      </p>
      {SECTIONS.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-xl font-extrabold">{s.h}</h2>
          {s.p.map((t) => (
            <p key={t} className="mt-3 leading-relaxed">
              {t}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
