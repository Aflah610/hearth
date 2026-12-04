import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Peer Connect" };

export default function ConnectPage() {
  return (
    <ComingSoon
      eyebrow="Opening soon"
      title="Peer Connect"
      text="Talk to someone who will listen, or become a listener yourself. Free, anonymous, and safe."
      points={[
        "Only verified adults can join",
        "Listeners complete a short training made by our psychologists",
        "Anonymous text chat with nicknames only; contact details are blocked",
        "Report and block on every chat, with psychologists reviewing reports",
      ]}
    />
  );
}
