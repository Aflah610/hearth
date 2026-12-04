import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProblem, PROBLEMS } from "@/lib/problems";
import { Assessment } from "./Assessment";

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ problem: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/assess/[problem]">): Promise<Metadata> {
  const { problem } = await params;
  const p = getProblem(problem);
  return { title: p ? `${p.title} check-in` : "Check-in" };
}

export default async function AssessPage({ params }: PageProps<"/assess/[problem]">) {
  const { problem } = await params;
  const p = getProblem(problem);
  if (!p) notFound();
  return <Assessment slug={p.slug} />;
}
