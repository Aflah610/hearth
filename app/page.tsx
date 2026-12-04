import { PROBLEMS } from "@/lib/problems";
import { ProblemCard } from "@/components/ProblemCard";

const WAYS = [
  { title: "Licensed psychologists", text: "Private sessions inside Hearth, paid in Pi." },
  { title: "Peer listeners", text: "Talk free with a trained, verified person." },
  { title: "AI companions", text: "Daily coping support for one problem, at a lower price." },
];

export default function Home() {
  return (
    <>
      <section className="pt-10 pb-8 text-center sm:pt-14">
        <p className="eyebrow">Free · Private · Verified humans only</p>
        <h1 className="mx-auto mt-3 max-w-xl text-4xl leading-tight font-extrabold sm:text-5xl">
          How are you feeling today?
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-muted">
          Pick what&apos;s on your mind. A short, free check-in will help you understand it, then choose the support
          that fits you.
        </p>
      </section>

      <section aria-labelledby="problems-heading">
        <h2 id="problems-heading" className="sr-only">
          Choose a topic
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEMS.map((p, i) => (
            <li key={p.slug} className="flex">
              <ProblemCard problem={p} priority={i < 3} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 rounded-[var(--radius-card)] bg-cream p-6 sm:p-8">
        <p className="eyebrow">After your check-in</p>
        <h2 className="mt-2 text-2xl font-extrabold">Three ways Hearth can help</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {WAYS.map((w) => (
            <li key={w.title} className="rounded-2xl bg-white p-4">
              <h3 className="font-extrabold">{w.title}</h3>
              <p className="mt-1 text-sm text-muted">{w.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted">
          Everyone on Hearth is a real, verified person. Your Pi username is never shown to others: you appear only by
          an anonymous nickname.
        </p>
      </section>
    </>
  );
}
