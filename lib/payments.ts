/**
 * What can be paid for, and how much. The server checks every Pi payment
 * against this list before approving it, so a user cannot change the amount.
 *
 * Week 3 adds: "session" (price comes from the psychologist's row),
 * "agent-plan" and "tip".
 */
export type PaymentPurpose = "test";

export const FIXED_PRICES: Record<PaymentPurpose, { amount: number; memo: string }> = {
  test: { amount: 1, memo: "Hearth test payment" },
};
