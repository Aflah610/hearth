/** Hearth mark: a warm flame inside a rounded hearth arch. Original artwork, not Pi's. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#FFF1C7" />
      <path d="M14 52V30a18 18 0 0 1 36 0v22" fill="none" stroke="#2B2521" strokeWidth="4.5" strokeLinecap="round" />
      <path
        d="M32 48c-6 0-9.5-4-9.5-8.8 0-5.4 5-8.4 6.2-14.2 4.2 2.6 5 6.2 4.6 9 2-.8 3.6-2.8 3.9-5.1 3 2.3 4.3 6 4.3 10.3C41.5 44 38 48 32 48Z"
        fill="#F6D26B"
        stroke="#E9B93C"
        strokeWidth="1.5"
      />
      <path d="M10 52h44" stroke="#2B2521" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">Hearth</span>
    </span>
  );
}
