export const FEEDBACK_TOPICS = {
  bug: "Something isn't working",
  idea: "An idea or request",
  safety: "Report a safety concern",
  data: "A question about my data",
  other: "Something else",
} as const;

export type FeedbackTopic = keyof typeof FEEDBACK_TOPICS;

export const FEEDBACK_MAX = 2000;
export const FEEDBACK_PER_DAY = 5;

/**
 * Pi listing rules: Hearth must not collect email addresses or phone numbers,
 * so messages that contain one are sent back to the user to remove it.
 */
export function containsContactDetails(text: string): boolean {
  const email = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
  const phone = /(?:\+?\d[\s().-]*){9,}/;
  return email.test(text) || phone.test(text);
}
