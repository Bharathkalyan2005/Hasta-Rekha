# Hasta Rekha — Product Requirements Document

**Product:** Hasta Rekha (హస్త రేఖ), an astrology (Jathakam) phone-consultation booking website **Version:** 1.0 (MVP) **Owner:** Bharath Kalyan **Stakeholder:** The astrologer (friend) **Status:** Draft for build

---

## 1. Overview

Hasta Rekha is a Telugu + English website where people book a short phone consultation with an astrologer. A visitor signs in, picks a 30-minute slot, enters their birth details, pays Rs 9 online, and gets a confirmation. The astrologer then calls them at the booked time for a 10-minute consultation. The astrologer sees all bookings in a simple admin page.

**Tagline:** "Your destiny, written in your hands." / "మీ చేతిలోనే మీ భవిష్యత్తు"

## 2. Problem and opportunity

- Customers have no easy way to book the astrologer's time. Today it is done by phone or word of mouth, which causes missed calls, clashes and no payment record.
- The astrologer needs a reliable schedule, upfront payment (to reduce no-shows) and the customer's birth details before the call.
- A low price (Rs 9) removes friction and works as a trial. It can later lead to paid longer sessions.

## 3. Goals and non-goals

### Goals (MVP)

1. Customers can book and pay for a slot in under 2 minutes on a phone.
2. No double bookings, ever.
3. Every paid booking is visible to the astrologer with the customer's phone number and birth details.
4. The site works fully in Telugu and English.
5. Looks premium and calm, not like a generic template.

### Non-goals (not in MVP)

- Video calls, in-app calling or chat.
- Automatic horoscope or chart generation.
- Multiple astrologers.
- Subscriptions, coupons or wallet.
- Mobile app (the website must be mobile-first instead).

## 4. Users

| User | Description | Main need |
| --- | --- | --- |
| Customer | Telugu or English speaker, mostly on a phone, mostly in India | Book a time quickly and pay with UPI |
| Astrologer (admin) | Non-technical, uses a phone or laptop | See who to call and when, with birth details |
| Site owner (Bharath) | Developer | Easy to maintain, low running cost |

## 5. User stories

**Customer**

- As a customer, I want to switch between Telugu and English so I can read the site comfortably.
- As a customer, I want to sign in with my phone number or Google so I don't create another password.
- As a customer, I want to see which slots are free for the next 14 days so I can choose a suitable time.
- As a customer, I want to enter my birth details once so the astrologer is prepared.
- As a customer, I want to pay Rs 9 by UPI, card or net banking so my slot is confirmed.
- As a customer, I want a confirmation with the date, time and the line that the astrologer will call me, so I know what to expect.
- As a customer, I want to see my past and upcoming bookings.

**Astrologer (admin)**

- As the astrologer, I want to see today's bookings in time order with tap-to-call phone numbers.
- As the astrologer, I want to see birth date, time, place and the customer's question before I call.
- As the astrologer, I want to block slots (breaks, holidays, travel).
- As the astrologer, I want to mark a call as completed or missed.

## 6. Booking rules

| Rule | Value |
| --- | --- |
| Time zone | IST (Asia/Kolkata) only. Never use the browser's timezone. |
| Slot start times | Every 30 minutes from 9:00 AM to 9:30 PM (the last slot ends at 10:00 PM). To be confirmed with the astrologer. |
| Slot length | 30 minutes, with ONE booking per slot |
| Consultation length | 10 minutes by phone (the rest of the slot is buffer) |
| Price | Rs 9 per slot, stored in config and never hard-coded in the UI |
| Booking window | Next 14 days |
| Past slots | Cannot be booked (checked on the server in IST) |
| Hold time | A slot is held for 10 minutes while the customer pays, then released automatically |
| Cut-off | A slot cannot be booked within 30 minutes of its start time (configurable) |

## 7. Functional requirements

### 7.1 Public website

- **Landing page:** hero with an animated gold palm and palm lines, about the astrologer, services, how it works (3 steps), testimonials, FAQ, footer.
- **Language toggle:** Telugu and English in the navbar, remembered for the next visit.
- **Legal pages:** Terms, Privacy Policy, Refund/Cancellation Policy and Contact. Razorpay asks for these when activating a live account.
- **Disclaimer:** A clear line that astrology guidance is for guidance and entertainment and is not a substitute for medical, legal or financial advice.

### 7.2 Authentication (Clerk)

- Sign in or sign up with phone OTP and Google.
- Booking requires sign-in. Browsing does not.
- Admin access is limited to the astrologer's account (checked on the server by Clerk user ID or email).

### 7.3 Slot selection

- Date strip for the next 14 days, then a grid of slots for the chosen day.
- Each slot shows one of: Available, Held (someone is paying), Booked, Blocked, Past.
- Booked, held, blocked and past slots cannot be selected.

### 7.4 Booking form

Required: full name, phone number (10-digit Indian mobile), date of birth, time of birth (with an "I don't know" option), place of birth. Optional: the question or topic (marriage, career, health, other) in up to 300 characters.

### 7.5 Payment (Razorpay)

1. The server creates the booking as `pending` and holds the slot.
2. The server creates a Razorpay order for 900 paise (Rs 9).
3. Razorpay Checkout opens in the page.
4. On success, the server verifies the payment signature and marks the booking `confirmed`.
5. A Razorpay webhook (`payment.captured`) acts as a backup and must be idempotent.
6. If payment fails or the hold expires, the booking becomes `expired` and the slot is released.

### 7.6 Confirmation

- Confirmation page with date, time, booking ID and the text: "The astrologer will call you on \<phone>."
- Optional email confirmation (Resend).
- A calendar download (.ics) is a nice-to-have.

### 7.7 My bookings

- List of upcoming and past bookings with status.
- Cancellation is not available in MVP. Refunds are handled manually by the astrologer under the refund policy.

### 7.8 Admin dashboard

- **Today view:** bookings sorted by time with name, tap-to-call phone, birth details, question and status.
- **Calendar view:** next 14 days.
- **Block or unblock slots.**
- **Mark call as completed or missed.**
- **Simple earnings count:** total confirmed bookings by day and week.

## 8. Data model (Neon Postgres + Drizzle)

**users:** id, clerk\_id (unique), name, phone, email, created\_at

**bookings:** id, user\_id, slot\_date, slot\_time, status (`pending` | `confirmed` | `completed` | `missed` | `cancelled` | `expired`), customer\_name, phone, birth\_date, birth\_time, birth\_place, question, amount\_paise, razorpay\_order\_id, razorpay\_payment\_id, expires\_at, created\_at

**blocked\_slots:** id, slot\_date, slot\_time (or whole day), reason

**webhook\_events:** id, provider\_event\_id (unique), type, processed\_at (for idempotency)

**Key constraint:** a partial unique index on `(slot_date, slot_time)` where `status IN ('pending','confirmed')`. This makes double booking impossible even under race conditions.

## 9. Pages and routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/book` | Signed in | Slot picker, form, payment |
| `/booking/[id]` | Owner | Confirmation |
| `/my-bookings` | Signed in | User's bookings |
| `/admin` | Astrologer only | Dashboard |
| `/terms`, `/privacy`, `/refund-policy`, `/contact` | Public | Legal and support |
| `/api/payments/*`, `/api/webhooks/razorpay` | Server | Payment endpoints |

## 10. Tech stack

| Area | Choice | Reason |
| --- | --- | --- |
| Framework | Next.js 14+ (App Router, TypeScript) | One codebase for UI and API |
| Styling | Tailwind CSS, shadcn/ui, Framer Motion | Fast, themeable, animations |
| Database | Neon Postgres with Drizzle ORM | Free tier, serverless |
| Auth | Clerk | Phone OTP and Google, free tier |
| Payments | Razorpay (Test Mode first) | UPI, cards, net banking |
| i18n | next-intl, Noto Sans Telugu font | Telugu and English |
| Email | Resend (optional) | Free tier |
| Hosting | Vercel (Hobby) | Free tier, easy deploys |

## 11. Design requirements

- **Feel:** mystic, premium, calm. Dark indigo background with gold accents.
- **Hero:** a large glowing open palm in custom inline SVG with the life, head, heart and fate lines drawing themselves in gold on load. Faint stars and a zodiac wheel behind it.
- **Colors:** background `#0B1026`, secondary `#141B3A`, gold `#D4A94F`, cream `#F5E6C4`, violet glow `#7C5CFF` (sparingly).
- **Fonts:** Cormorant Garamond (headings), Inter (body), Noto Sans Telugu (Telugu).
- **Mobile-first:** most users are on phones. Large tap targets and a sticky "Book now" button.
- **Avoid generic AI-looking UI:** no purple-gradient blobs, glow overload, emoji labels, shouty copy or uneven spacing.
- **Design review step:** after the first working UI, run the `unslop` Claude Code skill on the landing page and booking page, and apply its audit before launch. Its output is a suggestion; keep the Hasta Rekha brand colors and palm identity.
- **Accessibility:** readable contrast on dark backgrounds, keyboard navigable, motion reduced when the user prefers reduced motion.

## 12. Non-functional requirements

- **Performance:** landing page loads in under 3 seconds on a mid-range phone over 4G. Animate with SVG and CSS, not heavy video.
- **Reliability:** a paid customer must never end up without a booking. Verify on the server and back it up with the webhook.
- **Security:** all payment and booking logic runs on the server. Never trust the amount or slot from the client. Validate input with Zod. Rate-limit booking endpoints. Keep all keys in environment variables.
- **Privacy:** birth details and phone numbers are personal data. Store only what is needed, restrict access to the astrologer, publish a privacy policy and let a user request deletion. Follow India's DPDP Act 2023.
- **Browser support:** current Chrome, Safari and Firefox on Android and iOS.

## 13. Payment and business notes

- Razorpay charges a transaction fee (about 2% plus GST), so a Rs 9 payment costs well under Rs 1. Confirm current pricing in the Razorpay dashboard.
- Going live needs KYC and a bank account. Decide whose name owns the account before starting.
- The business name registered with Razorpay is shown at checkout.
- Rs 9 is an entry price. Plan a later option for longer paid sessions.

## 14. Success metrics

| Metric | Target (first 30 days) |
| --- | --- |
| Booking completion rate (slot picked to paid) | 60% or more |
| Double bookings | 0 |
| Paid bookings without a confirmed record | 0 |
| Average time to book | Under 2 minutes |
| No-shows (call not answered) | Tracked, to be reduced |

## 15. Milestones

| Phase | Scope |
| --- | --- |
| 1. Setup | Repo, Next.js, Tailwind, Clerk, Neon, Drizzle schema |
| 2. Booking core | Slot generation, slot picker, booking form, hold and release logic |
| 3. Payments | Razorpay order, signature verification, webhook, confirmation page |
| 4. Admin | Today view, block slots, mark completed or missed |
| 5. UI and i18n | Landing page, palm animation, Telugu and English, legal pages |
| 6. Polish and test | Design review with unslop, mobile testing, load and race-condition tests, Razorpay Test Mode end to end |
| 7. Launch | Razorpay KYC and live keys, domain, Vercel production deploy, small group trial |

## 16. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Double booking under simultaneous requests | Database unique index plus transactions |
| Paid but not booked (browser closed mid-payment) | Webhook backup, idempotent handling |
| Razorpay KYC delays | Start KYC early, in parallel with development |
| Customer unreachable at call time | Capture phone at booking, show clear call-time info, track missed calls |
| Telugu text looks broken or small | Use Noto Sans Telugu and test on real phones |
| Name "Hasta Rekha" is common and hard to rank | Use a distinctive logo, a .in domain and local SEO in Telugu |
| Personal data misuse or leak | Minimal data, restricted admin, privacy policy, deletion on request |

## 17. Open questions

1. Confirm the daily slot window (first slot 9:00 AM, last slot 9:30 PM) with the astrologer.
2. Should the astrologer have a weekly day off by default?
3. Which phone number does the astrologer call from, and is it shown to customers?
4. What is the refund policy if the astrologer misses a call?
5. Who owns the Razorpay account and domain?
6. Does the astrologer need a Telugu-only admin screen?
7. Is a WhatsApp reminder wanted later?

## 18. Future ideas (post-MVP)

- Longer paid sessions at higher prices.
- WhatsApp or SMS reminders before the call.
- Palm photo upload for palmistry readings.
- Reports (PDF Jathakam).
- Multiple astrologers.
- Blog in Telugu for search traffic.
