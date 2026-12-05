import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-cream">
      <div className="mx-auto w-full max-w-3xl space-y-3 px-5 py-8 text-sm text-muted">
        <p>
          Hearth offers wellness support and screening, not diagnosis or medical treatment. If you are in danger, call
          your local emergency number or{" "}
          <Link href="/crisis" className="font-bold text-alert underline">
            see crisis helplines
          </Link>
          .
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 font-bold text-ink">
          <Link href="/privacy" className="hover:underline">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms
          </Link>
          <Link href="/feedback" className="hover:underline">
            Feedback
          </Link>
          <Link href="/account" className="hover:underline">
            Your data
          </Link>
          <Link href="/crisis" className="hover:underline">
            Crisis helplines
          </Link>
        </nav>
      </div>
    </footer>
  );
}
