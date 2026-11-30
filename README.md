# Zippy Trades

Same-day trades booking website: public site, job-request booking, Stripe payments, email and SMS notifications, and an admin dashboard.

## Stack

| Piece | Choice | Why |
|---|---|---|
| App | Next.js 15 (App Router, TypeScript, Tailwind v4) | One codebase for site, booking flow, dashboard and API |
| Hosting | Vercel | Push-to-deploy, free tier is enough to launch |
| Database | Postgres via Prisma (Neon recommended) | Free tier, works natively with Vercel |
| Payments | Stripe Checkout | Card hold at booking, charged on confirmation |
| Email | Resend | Simple API, good deliverability, free tier 3,000/month |
| SMS | Twilio | Reliable AU delivery, alphanumeric sender IDs |

## How a booking flows

1. Customer picks a service, describes the job, chooses a day and time window, enters address and contact details.
2. They go to Stripe Checkout. The call-out fee is **authorised (held), not charged**.
3. Customer gets an email + SMS "request received". You get an email + SMS "new job".
4. In `/admin`, you open the job, assign a tradie, set an arrival window, press **Confirm**. This **charges** the hold, emails + texts the customer, and texts the tradie the job details.
5. When the tradie leaves, press **Send "on the way"** with an ETA. Customer gets an SMS (and email) with a live status link.
6. Press **Mark job complete**: thank-you email + SMS (with review link if set).
7. If you can't take a job, press **Decline**: the hold is released (or refunded if already charged) and the customer is told.

Same-day guarantee: requests for *today* made before `SAME_DAY_CUTOFF_HOUR` (business local time, default 2pm) are flagged **SAME DAY** and sorted to the top of the dashboard.

Card holds last about 7 days in Stripe, so confirm or decline jobs within that time (same-day jobs are well within it).

## Local development

```bash
cp .env.example .env      # fill in DATABASE_URL, ADMIN_PASSWORD, AUTH_SECRET at minimum
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev               # http://localhost:3000, dashboard at /admin
```

Without Stripe/Resend/Twilio keys the app still works: payments are skipped and messages are logged to the console and shown as SKIPPED in the dashboard.

To test Stripe locally: `stripe listen --forward-to localhost:3000/api/stripe/webhook` and use card `4242 4242 4242 4242`.

## Adding trades and services (e.g. plumbing)

Trades and services are database rows, not code.

- Plumbing, air conditioning and handyman are already seeded as "coming soon".
- Add services to a trade with `npm run db:studio` (Service table: trade, name, slug, description, call-out fee in cents), or add them to `prisma/seed.ts` and re-run `npm run db:seed`.
- Then press **Go live** on that trade in `/admin/services`.
- Call-out fees and on/off toggles for each service are editable in `/admin/services`.
- Add subcontractors (and which trades they do) in `/admin/tradies`.

## Brand

Final brand: coral & forest green. Forest `#17423D`, Zippy Coral `#F07167`, Deep Coral `#C2463C`, Blush `#FBDAD6`, Mist `#DCE9E4`, Cream `#F7F5F0`, Charcoal `#1E2422`. Roughly 60% cream, 25% forest, 15% coral. Charcoal (not white) text on coral. Fonts: Outfit (logo and headings), Inter (body).

- Colours: CSS variables at the top of `src/app/globals.css`, mirrored in `src/lib/emailLayout.ts`.
- Logo: `src/components/Logo.tsx` (white Z with coral arrow on a forest tile, lowercase "zippy" wordmark; light and dark variants). `public/email-logo.png` is the email header version.
- Favicon / app icon: `src/app/icon.svg` and `src/app/apple-icon.png`.
- Location: `NEXT_PUBLIC_CITY` (`adelaide` default, or `brisbane`) sets the timezone for the same-day cutoff, the state for licence wording and the service area text. Presets are in `src/lib/location.ts`.

## Where things live

```
src/app/(site)/         public site: home, /book, /book/success, /booking/[ref], /terms, /privacy
src/app/admin/          dashboard (password protected by src/middleware.ts)
src/app/api/stripe/webhook/route.ts   Stripe webhook
src/lib/bookings.ts     booking state changes (confirm/decline/on the way/complete) + Stripe capture/release
src/lib/notifications.ts  every customer/admin/tradie email and SMS, with wording
src/lib/emailLayout.ts  branded HTML email template
prisma/schema.prisma    data model
```
