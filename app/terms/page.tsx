import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Service" };

// Written for a hackathon launch. Have it reviewed before Mainnet.
const SECTIONS: LegalSection[] = [
  {
    h: "About these terms",
    p: [
      "These terms are an agreement between you and the Hearth team, based in India. By signing in to or using Hearth you agree to them. If you do not agree, please do not use Hearth.",
      "Hearth runs inside the Pi Browser. It is not made or endorsed by Pi Network, and your use of Pi is also covered by Pi Network's own terms.",
    ],
  },
  {
    h: "Hearth is not emergency or medical care",
    p: [
      "Hearth offers wellness support and screening. It is not a medical service and does not diagnose, treat or cure any condition.",
      "Our check-ins are screening tools, not a diagnosis. Only a qualified professional can diagnose you.",
      "If you are in danger or thinking about harming yourself or someone else, call your local emergency number or a crisis helpline straight away. Do not rely on Hearth in an emergency.",
    ],
  },
  {
    h: "Who can use Hearth",
    p: [
      "You must be 18 or older and have a Pi account. You sign in only with Pi; you are responsible for keeping your Pi account and wallet passphrase safe. Hearth will never ask for your passphrase.",
    ],
  },
  {
    h: "AI companions",
    p: [
      "AI companions are automated programs, not people and not therapists. They can be wrong. Do not use them for medical, legal or financial decisions, and do not follow any suggestion that feels unsafe.",
      "If a conversation suggests you may be at risk, the companion will stop and show you crisis helplines and the option to talk to a psychologist.",
    ],
  },
  {
    h: "Psychologists",
    p: [
      "Psychologists on Hearth are independent professionals. We check their qualifications before listing them, but they are responsible for the care they give. Sessions take place inside Hearth.",
    ],
  },
  {
    h: "Peer Connect",
    p: [
      "Peer Connect lets verified adults talk anonymously. Listeners are fellow users, not professionals.",
      "Be kind. Do not harass, threaten, judge or pressure anyone; share anyone's personal details (including your own); ask to move the chat outside Hearth; send sexual content; or sell or advertise anything.",
      "You can end a chat or report someone at any time. Reported chats may be reviewed by our psychologists, and we may end chats, remove listeners or close accounts that break these rules.",
    ],
  },
  {
    h: "Payments in Pi",
    p: [
      "All payments in Hearth are made in Pi through the Pi Browser. The price is shown before you pay and you confirm every payment in your Pi wallet.",
      "AI companion plans are monthly and include a free trial. You will be asked to pay before each new month; nothing is taken from your wallet automatically.",
      "Psychologist sessions are paid when you book. If the psychologist cancels or does not attend, you get the full amount back in Pi. If you cancel at least 24 hours before the session, you also get the full amount back.",
      "Blockchain payments cannot be reversed by us once completed, except through the refunds described above.",
    ],
  },
  {
    h: "Your content and data",
    p: [
      "What you write stays yours. You let us store and process it only to run Hearth for you, as described in our Privacy policy. You can delete all your data at any time from the Your data page.",
    ],
  },
  {
    h: "Using Hearth fairly",
    p: [
      "Do not misuse Hearth: no attempts to break its security, access other people's data, create fake accounts, or use it for anything illegal.",
    ],
  },
  {
    h: "Availability and changes",
    p: [
      "Hearth is a new service. Features may change, and the app may sometimes be unavailable. We may update these terms; we will show a notice in the app before important changes take effect.",
    ],
  },
  {
    h: "Limits of our responsibility",
    p: [
      "Hearth is provided as it is. To the extent the law allows, we are not responsible for losses caused by relying on screening results, AI replies or peer conversations, or by problems with Pi Network or the Pi Browser. Nothing in these terms removes rights you have under consumer law.",
    ],
  },
  {
    h: "Ending your use",
    p: [
      "You can stop using Hearth and delete your data at any time. We may suspend or close an account that breaks these terms, especially where someone's safety is at risk.",
    ],
  },
  {
    h: "Law",
    p: ["These terms are governed by the laws of India. Questions about these terms: write to us on the Feedback page in Hearth."],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="4 December 2026"
      intro="The rules for using Hearth, in plain words. Please read the parts about safety and payments in particular."
      sections={SECTIONS}
    />
  );
}
