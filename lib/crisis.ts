/**
 * Crisis helplines by country + a first-pass crisis detector for free text.
 *
 * IMPORTANT: have the psychologists verify every number before launch and
 * re-check them every few months. Numbers change.
 */

export interface Helpline {
  name: string;
  /** Digits as dialled, used for the tel: link. */
  phone: string;
  /** Human-friendly display. */
  display: string;
  note?: string;
}

export interface CountryHelplines {
  code: string; // ISO 3166-1 alpha-2
  country: string;
  emergency: string;
  lines: Helpline[];
}

export const HELPLINES: CountryHelplines[] = [
  {
    code: "IN",
    country: "India",
    emergency: "112",
    lines: [
      { name: "Tele-MANAS (Govt. of India)", phone: "14416", display: "14416", note: "24/7, free, many Indian languages" },
      { name: "Tele-MANAS (toll-free)", phone: "18008914416", display: "1-800-891-4416" },
    ],
  },
  {
    code: "US",
    country: "United States",
    emergency: "911",
    lines: [{ name: "988 Suicide & Crisis Lifeline", phone: "988", display: "988", note: "Call or text, 24/7" }],
  },
  {
    code: "CA",
    country: "Canada",
    emergency: "911",
    lines: [{ name: "9-8-8 Suicide Crisis Helpline", phone: "988", display: "988", note: "Call or text, 24/7" }],
  },
  {
    code: "GB",
    country: "United Kingdom",
    emergency: "999",
    lines: [{ name: "Samaritans", phone: "116123", display: "116 123", note: "Free, 24/7" }],
  },
  {
    code: "IE",
    country: "Ireland",
    emergency: "112",
    lines: [{ name: "Samaritans", phone: "116123", display: "116 123", note: "Free, 24/7" }],
  },
  {
    code: "AU",
    country: "Australia",
    emergency: "000",
    lines: [{ name: "Lifeline", phone: "131114", display: "13 11 14", note: "24/7" }],
  },
  {
    code: "NZ",
    country: "New Zealand",
    emergency: "111",
    lines: [{ name: "Need to talk?", phone: "1737", display: "1737", note: "Call or text, free, 24/7" }],
  },
  {
    code: "PH",
    country: "Philippines",
    emergency: "911",
    lines: [{ name: "NCMH Crisis Hotline", phone: "1553", display: "1553", note: "24/7" }],
  },
  {
    code: "MY",
    country: "Malaysia",
    emergency: "999",
    lines: [{ name: "Befrienders Kuala Lumpur", phone: "+60376272929", display: "03-7627 2929", note: "24/7" }],
  },
  {
    code: "DE",
    country: "Germany",
    emergency: "112",
    lines: [{ name: "TelefonSeelsorge", phone: "08001110111", display: "0800 111 0 111", note: "Free, 24/7" }],
  },
];

export const DEFAULT_COUNTRY = "IN";

/** Directory of helplines for countries not listed above. */
export const FIND_A_HELPLINE_URL = "https://findahelpline.com";

export function helplinesFor(code: string | null | undefined): CountryHelplines | undefined {
  if (!code) return undefined;
  return HELPLINES.find((h) => h.code === code.toUpperCase());
}

/* ------------------------------------------------------------------ */
/*  Text crisis detection                                              */
/* ------------------------------------------------------------------ */

/**
 * Fast first-pass check, run on every chat message BEFORE any AI reply.
 * It is deliberately over-sensitive: a false alarm shows helplines,
 * a miss could cost a life. Week 2 adds a second, model-based check.
 */
const CRISIS_PATTERNS: RegExp[] = [
  /\b(kill|hurt|harm|cut)\s+(myself|me)\b/i,
  /\bsuicid(e|al)\b/i,
  /\bend\s+(my|it)\s*(life|all)?\b/i,
  /\b(want|wanna|going)\s+to\s+die\b/i,
  /\bbetter\s+off\s+(dead|without\s+me)\b/i,
  /\bno\s+(reason|point)\s+(to|in)\s+(live|living|go\s+on)\b/i,
  /\b(don'?t|do\s+not)\s+want\s+to\s+(live|be\s+alive|wake\s+up)\b/i,
  /\bself[-\s]?harm\b/i,
  /\boverdose\b/i,
  /\b(take|taking)\s+all\s+(my|the)\s+(pills|tablets)\b/i,
  /\bjump\s+(off|from)\b/i,
  /\bhang\s+myself\b/i,
  // Hindi / Hinglish basics (extend with the psychologists)
  /\b(marna|mar\s+jaana|mar\s+jaunga|mar\s+jaungi)\b/i,
  /\b(khudkushi|aatmahatya)\b/i,
];

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((re) => re.test(text));
}
