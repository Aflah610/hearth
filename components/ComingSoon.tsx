import Link from "next/link";
import { LogoMark } from "./Logo";

export function ComingSoon({
  eyebrow,
  title,
  text,
  points,
}: {
  eyebrow: string;
  title: string;
  text: string;
  points?: string[];
}) {
  return (
    <div className="mx-auto max-w-xl pt-12">
      <LogoMark size={56} />
      <p className="eyebrow mt-6">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-extrabold">{title}</h1>
      <p className="mt-3 text-lg text-muted">{text}</p>
      {points && (
        <ul className="mt-6 grid gap-2">
          {points.map((p) => (
            <li key={p} className="flex gap-3 rounded-2xl bg-cream p-4">
              <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-sun-deep" />
              {p}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/crisis" className="btn-ghost">
          Need help now?
        </Link>
        <Link href="/" className="btn-soft">
          Back to Hearth
        </Link>
      </div>
    </div>
  );
}
