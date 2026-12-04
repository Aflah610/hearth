# Hearth

Mental wellness app for the Pi Browser: free screening, licensed psychologists, peer listeners and AI companions. Login and payments use Pi only.

Stack: Next.js 16 (App Router, TypeScript, Tailwind v4) · Supabase · Vercel.

## Run locally

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev                  # http://localhost:3000
npx tsx scripts/check-scoring.ts   # screening score tests
```

Pi sign-in and payments only work inside the Pi Browser, or the Pi sandbox for desktop testing. Everything else (cards, check-ins, results, crisis screen) works in any browser.

## Week 1 setup (your side)

1. **Supabase**: create a project, then run `supabase/schema.sql` in the SQL Editor. Copy the URL and the `service_role` key into the env vars.
2. **Vercel**: import the repo and add every variable from `.env.example`. Generate `ENCRYPTION_KEY` and `SESSION_SECRET` with the commands in that file. **Back up `ENCRYPTION_KEY`: if it is lost, the encrypted answers can't be read.**
3. **Pi Developer Portal** (open `develop.pi` in the Pi Browser):
   - Register the app as **Hearth**, on Testnet first.
   - App URL = your Vercel URL. It must not start with "pi".
   - Paste the domain verification key into `PI_VALIDATION_KEY`, redeploy, then verify. The key is served at `/validation-key.txt`. It is fixed at build time, so redeploy whenever it changes.
   - Copy the **API key** into `PI_API_KEY`.
   - Set the sandbox URL to try it on desktop, with `NEXT_PUBLIC_PI_SANDBOX=true`.
4. **Test payment**: open `/test-payment` in the Pi Browser, sign in, pay 1 Test-π. This covers the portal's "process a transaction" step.
5. Register every team member in the **Hackathon** tab of the Developer Web Console.

## What's built (Week 1)

| Area | Where |
|---|---|
| 9 problem cards + illustrations | `app/page.tsx`, `components/ProblemArt.tsx` |
| Screening flow (one question per screen, back button, progress) | `app/assess/[problem]/` |
| Screening tools + scoring (re-scored on the server) | `lib/screenings.ts` |
| Result + 3 choices (psychologist first for severe, crisis or PTSD) | `app/result/` |
| Crisis screen, helplines by country (Vercel geo) | `app/crisis/`, `lib/crisis.ts` |
| Self-harm question added to every screening without one | `SAFETY_QUESTION` in `lib/screenings.ts` |
| Pi login → server verifies with Pi `/me` → signed session | `components/PiProvider.tsx`, `app/api/auth/` |
| Pi payments: server-side price list, approve, complete, incomplete recovery | `app/api/payments/*`, `lib/payments.ts` |
| AES-256-GCM encryption of answers; RLS-locked DB | `lib/crypto.ts`, `supabase/schema.sql` |
| "Delete all my data" (cascades) | `app/account/`, `DELETE /api/me` |
| Draft privacy policy | `app/privacy/page.tsx` |
| Placeholders for psychologists, Peer Connect, AI agents | `app/psychologists`, `app/connect`, `app/agent/[problem]` |

Guests can take a check-in without signing in. Their result stays in the browser tab only. Signed-in users' answers are saved, encrypted.

## Screening tools: check before launch

| Problem | Tool | Licence note |
|---|---|---|
| Depression | PHQ-9 | Free, no permission needed |
| Anxiety | GAD-7 | Free, no permission needed |
| Stress | PSS-10 | Free for non-commercial use; **confirm commercial use** (Mind Garden) |
| Sleep (under "Something else") | ISI | **Copyrighted; commercial licence via Mapi Research Trust.** Swap it out if no licence. |
| Wellbeing (under "Something else") | WHO-5 | Free with citation |
| Loneliness | UCLA 3-item | Free for research; confirm |
| ADHD | ASRS v1.1 Part A | WHO; free with copyright notice |
| PTSD | PC-PTSD-5 | Public domain (US VA). Yes/no only; never asks what happened. |
| OCD, Relationship | Hearth check-in | **Not validated.** Written by us; the psychologists must review it. |

## Open questions to confirm in the Pi docs

- **KYC status**: Pi's `/me` returns uid and username, but I could not confirm an API that reports a user's KYC status. Check the current Pi Platform docs or ask in the Pi developer community before relying on it for Peer Connect. Mainnet payments themselves require a KYC'd, migrated wallet.
- **Recurring payments** for the monthly AI plan: confirm the exact SDK and API in the current Pi docs. If it isn't available, fall back to a monthly one-off payment that extends `agent_subscriptions.active_until`.
- **18+**: Peer Connect needs an age gate. Confirm what Pi KYC guarantees; otherwise add a self-declaration.

## For the psychologists to review

- Helpline numbers in `lib/crisis.ts` (verify each one)
- Crisis keyword list in `lib/crisis.ts` (add regional languages)
- Hearth OCD and relationship check-ins, plus every result summary text in `lib/screenings.ts`
- The privacy policy draft (also needs a legal check under India's DPDP Act)
