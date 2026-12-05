# Manual Test Checklist — Demo Logins

This checklist verifies the demo login flow works correctly in local development.

## Prerequisites

1. `.env.local` contains:
   ```
   ADMIN_EMAILS=admin+clerk_test@example.com,rekhahasta507@gmail.com
   ALLOW_SEED=true
   DEV_DATABASE_HINT=dev  # or your dev DB hostname part
   ```

2. Clerk dashboard is in **development mode** with Email verification code enabled.

3. Database tables are initialized: `node --env-file=.env.local scripts/init-db.mjs`

4. Seed data is loaded: `npm run seed:dev`

## Test Steps

### 1. Demo login hint visibility

- [ ] Start dev server: `npm run dev`
- [ ] Navigate to `http://localhost:3000/sign-in`
- [ ] Verify "Demo login (local only)" card appears with both emails and code 424242
- [ ] Navigate to `http://localhost:3000/sign-up`
- [ ] Verify the same card appears
- [ ] Run `npm run build && npm start` (production mode)
- [ ] Navigate to `/sign-in` in production
- [ ] Verify the demo login card is **absent**

### 2. Customer demo login

- [ ] On `/sign-in`, enter `customer+clerk_test@example.com`
- [ ] When prompted for verification code, enter `424242`
- [ ] Verify successful sign-in and redirect to home page
- [ ] Navigate to `/my-bookings`
- [ ] Verify only the demo customer's bookings are visible (after seed + user_id link)
- [ ] Verify booking statuses match seeded data (confirmed upcoming, confirmed past, pending, expired)

### 3. Admin demo login

- [ ] Sign out from customer account
- [ ] On `/sign-in`, enter `admin+clerk_test@example.com`
- [ ] Enter verification code `424242`
- [ ] Verify successful sign-in
- [ ] Navigate to `/admin`
- [ ] Verify admin dashboard loads with all bookings (not just admin's own)
- [ ] Verify Admin link is visible in navbar
- [ ] Test blocking a slot in the calendar view

### 4. Non-admin access control

- [ ] Sign out from admin account
- [ ] Sign in as a normal user (e.g., create a new account with a real email)
- [ ] Navigate to `/admin`
- [ ] Verify redirect to home page or 403 error
- [ ] Verify Admin link is **not** visible in navbar

### 5. Production build verification

- [ ] Run `npm run build`
- [ ] Search build output for string `clerk_test`
- [ ] Verify the string does **not** appear in any client-side JavaScript bundles
- [ ] The demo login hint should only exist in server-side rendering for development mode

## Seed script safety verification

- [ ] Try running `npm run seed:dev` without `ALLOW_SEED=true` — should fail
- [ ] Try running with `NODE_ENV=production` — should fail
- [ ] Try running with mismatched `DEV_DATABASE_HINT` — should fail
- [ ] Run `npm run seed:dev` twice — should be idempotent (no duplicates)

## Notes

- The seed script uses a placeholder `user_id` (`user_demo_customer`). After first sign-in, you must manually update bookings to use the real Clerk user ID.
- Clerk Test mode emails (`+clerk_test@example.com`) always accept code `424242` in development instances.
- Never use `+clerk_test` addresses in production `ADMIN_EMAILS`.
