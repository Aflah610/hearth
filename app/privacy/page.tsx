import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

// Written for a hackathon launch. Before Mainnet, have it reviewed by someone
// familiar with India's Digital Personal Data Protection Act 2023.
const SECTIONS: LegalSection[] = [
  {
    h: "Who we are",
    p: [
      "Hearth is a mental wellness app that runs inside the Pi Browser. It is built and run by the Hearth team, an independent developer based in India. Hearth is not made or endorsed by Pi Network.",
      "Questions or requests about your data: contact the Hearth team through the Hearth app page in the Pi Browser.",
    ],
  },
  {
    h: "What we collect",
    p: [
      "Pi account details: your Pi user ID and Pi username, provided by the Pi Authentication SDK when you sign in. We never ask for your Pi wallet passphrase.",
      "An anonymous nickname we create for you. Other users only ever see this nickname, never your Pi username.",
      "Your check-in answers and scores, daily mood check-ins, and, when those features launch, your chats with AI companions, peer listeners and psychologists.",
      "Payment records: the Pi payment ID, amount, purpose and blockchain transaction ID.",
      "We do not collect your email address, phone number, real name, contacts or location history. To show the right crisis helplines we use your approximate country from your connection; we do not store it.",
      "If you take a check-in without signing in, your result stays on your device only and is not sent to us.",
    ],
  },
  {
    h: "How we use it",
    p: [
      "To show your results, provide the support you choose, process Pi payments, keep the community safe (including detecting crisis situations and handling reports), and fix problems in Hearth.",
      "We never sell your data, never use it for advertising, and never share it with employers, insurers or data brokers.",
    ],
  },
  {
    h: "Who we share it with",
    p: [
      "Pi Network, to sign you in and process payments. Pi sees payment details, not your check-ins or chats.",
      "Our hosting and database providers (Vercel and Supabase), who store data for us and may not use it for anything else.",
      "Our AI provider, Anthropic, only for the messages you send to an AI companion, to generate a reply. Under its commercial terms Anthropic does not train its models on this data.",
      "The psychologist you book, for your own sessions only.",
      "Authorities, only where the law requires it or where it is needed to protect someone's life.",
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
      "AI companions are wellness support, not therapy. They cannot diagnose you or advise on medication, and they can make mistakes.",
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
      "You can see what account details we hold, and delete all your data at any time, from the Your data page. Deleting permanently removes your account, check-ins and chats. Payment records are kept only as long as needed for accounting and are no longer linked to you.",
      "We keep your data until you delete it. We may delete accounts that have not been used for 24 months.",
    ],
  },
  {
    h: "Age",
    p: ["Hearth is for adults aged 18 and over. We do not knowingly collect data from anyone under 18."],
  },
  {
    h: "Changes",
    p: ["If we change this policy we will show a notice in the app before the change takes effect."],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="4 December 2026"
      intro="Your mental health is personal. Hearth is built to collect as little as possible and to protect what it does keep."
      sections={SECTIONS}
    />
  );
}
