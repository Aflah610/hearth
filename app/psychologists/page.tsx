import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Psychologists" };

export default function PsychologistsPage() {
  return (
    <ComingSoon
      eyebrow="Opening soon"
      title="Licensed psychologists, inside Hearth"
      text="Our first five licensed psychologists are getting ready. Booking opens shortly."
      points={[
        "Each psychologist sets their own session price in Pi",
        "Sessions happen privately inside Hearth: no outside links",
        "Book a time that suits you and pay securely with Pi",
      ]}
    />
  );
}
