import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { DEFAULT_COUNTRY, helplinesFor } from "@/lib/crisis";
import { CrisisView } from "./CrisisView";

export const metadata: Metadata = { title: "Get help now" };

/**
 * The static fallback is the full helpline screen (default country), so help
 * appears instantly; the visitor's own country swaps in once known.
 */
export default function CrisisPage({ searchParams }: PageProps<"/crisis">) {
  return (
    <Suspense fallback={<CrisisView initialCountry={DEFAULT_COUNTRY} fromCheckIn={false} />}>
      <LocalisedCrisis searchParams={searchParams} />
    </Suspense>
  );
}

async function LocalisedCrisis({ searchParams }: Pick<PageProps<"/crisis">, "searchParams">) {
  const { from } = await searchParams;
  // Vercel adds the visitor's country. Falls back to India.
  const geo = (await headers()).get("x-vercel-ip-country");
  const initial = helplinesFor(geo) ? geo!.toUpperCase() : DEFAULT_COUNTRY;
  return <CrisisView initialCountry={initial} fromCheckIn={from === "check-in"} />;
}
