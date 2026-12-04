import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProblem, PROBLEMS } from "@/lib/problems";
import { ComingSoon } from "@/components/ComingSoon";

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ problem: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/agent/[problem]">): Promise<Metadata> {
  const p = getProblem((await params).problem);
  return { title: p ? `${p.title} companion` : "Companion" };
}

export default async function AgentPage({ params }: PageProps<"/agent/[problem]">) {
  const p = getProblem((await params).problem);
  if (!p) notFound();

  return (
    <ComingSoon
      eyebrow={p.agentLive ? "Arriving this month" : "Coming soon"}
      title={`Your ${p.title.toLowerCase()} companion`}
      text={`An AI wellness companion focused on ${p.agentFocus.charAt(0).toLowerCase()}${p.agentFocus.slice(1)}. Wellness support, not therapy.`}
      points={[
        "Monthly plan in Pi, with a free trial",
        "Built on proven methods and reviewed by our licensed psychologists",
        "If you're ever in crisis, it connects you to helplines and a real person",
      ]}
    />
  );
}
