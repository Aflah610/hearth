export interface LegalSection {
  h: string;
  p: string[];
}

/** Shared layout for the Privacy policy and Terms of Service pages. */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <article className="mx-auto max-w-xl pt-8">
      <p className="eyebrow">Last updated {updated}</p>
      <h1 className="mt-2 text-3xl font-extrabold">{title}</h1>
      <p className="mt-3 text-lg text-muted">{intro}</p>
      {sections.map((s, i) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-xl font-extrabold">
            {i + 1}. {s.h}
          </h2>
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
