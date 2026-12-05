# Hasta Rekha

Handwriting-analysis consultation booking app. Next.js 14 + Tailwind + Drizzle ORM on Neon Postgres.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and secrets
node --env-file=.env.local scripts/init-db.mjs   # create tables (idempotent)
npm run dev
```

### Local database safety

**Always use a separate Neon branch for development.** Create a dev branch in your Neon dashboard and use its connection string in `.env.local`. This ensures demo data never touches production data.

## Local demo logins

For local development only, use Clerk's Test mode with these demo accounts:

| Role | Email | Verification code |
|---|---|---|
| Customer | `customer+clerk_test@example.com` | `424242` |
| Admin | `admin+clerk_test@example.com` | `424242` |

### Clerk Test mode setup

1. In your Clerk dashboard, ensure you're using a **development instance** (not production).
2. Enable **Email verification code** as a sign-in/sign-up strategy.
3. The `+clerk_test` addresses are Clerk's built-in test emails — they always accept code `424242`.

### Local admin access

Add to `.env.local`:
```
ADMIN_EMAILS=admin+clerk_test@example.com,rekhahasta507@gmail.com
```

**Never** include `+clerk_test` addresses in production environment variables.

### Seeding demo data

To insert demo bookings and blocked slots:

```bash
# Add to .env.local:
ALLOW_SEED=true
DEV_DATABASE_HINT=dev  # or 'localhost' or part of your dev DB hostname

# Run the seed script:
npm run seed:dev
```

The script is idempotent (safe to re-run) and includes safety guards:
- Refuses to run if `NODE_ENV=production`
- Requires `ALLOW_SEED=true`
- Verifies `DATABASE_URL` host matches `DEV_DATABASE_HINT`

After first sign-in as the demo customer, link the seeded bookings to the real Clerk user ID:
```sql
UPDATE bookings SET user_id = '<real-clerk-user-id>' WHERE user_id = 'user_demo_customer';
```

### Razorpay Test Mode

For local payment testing, use Razorpay's test mode:
- Test cards: https://razorpay.com/docs/payments/payments/test-card-details/
- Test UPI: https://razorpay.com/docs/payments/upi/test-upi-details/

The app currently simulates Razorpay checkout (see `src/app/api/bookings/[id]/pay/route.ts`). In production, integrate the real Razorpay SDK and webhook verification.

## Authentication (Clerk)

Sign-in/up is handled by [Clerk](https://clerk.com) (`@clerk/nextjs` v6, compatible with Next.js 14).

- `src/middleware.ts` — `clerkMiddleware` protects everything except public routes (landing, legal, `/book`, `/sign-in`, `/sign-up`, `/api/slots`, `/api/blocked` GET, `/api/cron`, `/api/webhooks`).
- `src/lib/auth.ts` — `requireUser()` / `requireAdmin()`; admin = verified primary email in `ADMIN_EMAILS` (server-only).
- Every booking/payment route re-checks auth server-side; bookings are readable only by their owner or an admin.
- `/admin` has a server layout gate (`requireAdmin` → redirect) plus 403s on admin API mutations.
- First booking upserts the Clerk user into the `users` table (`clerk_id` PK).
- `/book` is browsable signed out; pressing **Continue** or **Pay** redirects to `/sign-in?redirect_url=...` and returns with the chosen slot preselected.
- Clerk UI is themed to the brand palette; Telugu locale (`teIN`) is applied automatically when the site language is తెలుగు.

### Test checklist

- [ ] Signed out: landing loads, `/book` shows slots, Continue opens sign-in and returns to `/book` with the slot kept.
- [ ] Signed in as a normal user: can book and pay, sees only their own bookings, `/admin` redirects away, no Admin link in navbar.
- [ ] Signed in as the admin email (`ADMIN_EMAILS`): Admin link visible, dashboard works, can block slots.
- [ ] `/api/cron/retry-notify` still works with `Authorization: Bearer $CRON_SECRET` and no session.
- [ ] Switching EN/తెలుగు keeps the user signed in (Clerk session is cookie-based, independent of `hr-lang`).

### Demo login checklist (local only)

See [docs/demo-login-checklist.md](docs/demo-login-checklist.md) for a detailed manual test checklist.

Quick summary:
- [ ] Demo login hint appears on `/sign-in` and `/sign-up` in development mode only.
- [ ] Sign in as `customer+clerk_test@example.com` with code `424242`.
- [ ] Navigate to `/my-bookings` — should see only that user's bookings (after seed + user_id link).
- [ ] Sign out, sign in as `admin+clerk_test@example.com` with code `424242`.
- [ ] Navigate to `/admin` — should see admin dashboard with all bookings.
- [ ] Sign in as a normal user (not in `ADMIN_EMAILS`) and try `/admin` — should redirect or 403.
- [ ] Run `npm run build` and verify the string `clerk_test` does not appear in the production build output.

## Owner notifications

When a booking becomes **confirmed** (payment verified), the astrologer is notified:

- **Email (automatic, free)** — sent via [Resend](https://resend.com) to `OWNER_EMAIL` with all booking + birth details and a link to `/admin`.
- **WhatsApp (free click-to-chat)** — no API needed. The customer sees a "Send booking details on WhatsApp" button on the confirmation page and in My Bookings; it opens `wa.me` with a prefilled message (booking ID, name, date, time — never birth details).

### Environment variables

See `.env.example`. Never commit `.env.local`.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_OWNER_WHATSAPP` | Astrologer's WhatsApp number, E.164 without `+` (e.g. `918985837042`) |
| `OWNER_EMAIL` | Where booking notification emails are sent |
| `RESEND_API_KEY` | Resend API key |
| `OWNER_EMAIL_FROM` | Optional verified sender address |
| `CRON_SECRET` | Bearer token for the retry endpoint |
| `NEXT_PUBLIC_SITE_URL` | Production URL used in email links |

### Resend setup (free tier is enough)

1. Sign up at https://resend.com **with the astrologer's email `rekhahasta507@gmail.com`** and create an API key → `RESEND_API_KEY`.
2. Verify your sending domain, or use the test sender `onboarding@resend.dev` (only delivers to your own Resend account email — fine for testing).
3. Set `OWNER_EMAIL` to the astrologer's inbox (`rekhahasta507@gmail.com`). Customers who have an email on file (synced from Clerk) also get a confirmation email with their booking ID and the WhatsApp button.

### Notification reliability

- `bookings.owner_notified_at` is claimed atomically (`UPDATE ... WHERE owner_notified_at IS NULL RETURNING`), so the payment-verify path and any future webhook can never double-send.
- A failed email never fails the payment; the claim is released and the failure is logged by `public_id` only (no phone numbers in logs).
- Retry endpoint: `GET|POST /api/cron/retry-notify` with header `Authorization: Bearer $CRON_SECRET`. It retries confirmed bookings from the last 24h where `owner_notified_at` is null. Schedule it with cron-job.org, Vercel Cron, or GitHub Actions.
- Admin → Today shows a **"Notification failed — call this customer"** badge for confirmed bookings that were never notified.

### Booking IDs

Every booking gets a public ID like `HR-7K3M9Q` (prefix `HR-`, 6 chars from `A-Z`/`2-9`, no `O/0/I/1`). Shown on the confirmation page (with copy button), My Bookings, and Admin — searchable in Admin → Today.
