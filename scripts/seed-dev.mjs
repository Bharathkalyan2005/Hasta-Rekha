// Dev-only seed script. Inserts demo bookings and blocked slots for local testing.
// Refuses to run in production or without explicit opt-in.
import { neon, neonConfig } from "@neondatabase/serverless";
import { Resolver, lookup as dnsLookup } from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";

// Safety guards
if (process.env.NODE_ENV === "production") {
  console.error("❌ Seed script cannot run in production mode");
  process.exit(1);
}

if (process.env.ALLOW_SEED !== "true") {
  console.error("❌ Set ALLOW_SEED=true to run the seed script");
  process.exit(1);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("❌ DATABASE_URL not set");
  process.exit(1);
}

const devHint = process.env.DEV_DATABASE_HINT;
if (!devHint) {
  console.error("❌ DEV_DATABASE_HINT not set (e.g. 'dev' or 'localhost')");
  process.exit(1);
}

// Extract host from DATABASE_URL and verify it matches the hint
const url = new URL(databaseUrl);
const host = url.hostname;
if (!host.includes(devHint)) {
  console.error(`❌ Database host '${host}' does not match DEV_DATABASE_HINT '${devHint}'`);
  console.error("This script is only for development databases.");
  process.exit(1);
}

// Neon fetch workaround for local DNS issues
const resolver = new Resolver();
resolver.setServers(["8.8.8.8", "1.1.1.1"]);

function publicLookup(hostname, options, callback) {
  resolver.resolve4(hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      return dnsLookup(hostname, options, callback);
    }
    if (options?.all) {
      callback(null, addresses.map((a) => ({ address: a, family: 4 })));
    } else {
      callback(null, addresses[0], 4);
    }
  });
}

const agent = new Agent({ connect: { lookup: publicLookup } });
neonConfig.fetchFunction = (input, init) => undiciFetch(input, { ...init, dispatcher: agent });

const sql = neon(databaseUrl);

// IST helpers
function istNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
}

function istDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(d, n) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

function makePublicId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `HR-${out}`;
}

function makeBookingId() {
  return `HR-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
}

const CUSTOMER_CLERK_ID = "user_demo_customer"; // Will be replaced with real Clerk ID after first sign-in
const CUSTOMER_EMAIL = "customer+clerk_test@example.com";
const CUSTOMER_NAME = "Demo Customer";
const CUSTOMER_PHONE = "9876543210";

async function seed() {
  console.log("🌱 Seeding development database...");

  // Upsert demo user
  await sql`
    INSERT INTO users (clerk_id, name, email, phone, created_at)
    VALUES (${CUSTOMER_CLERK_ID}, ${CUSTOMER_NAME}, ${CUSTOMER_EMAIL}, ${CUSTOMER_PHONE}, NOW())
    ON CONFLICT (clerk_id) DO UPDATE SET
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      phone = EXCLUDED.phone
  `;
  console.log("✓ Demo user upserted");

  const now = istNow();

  // Booking 1: Confirmed upcoming (3 days from now, 10:00 AM)
  const upcomingDate = istDateStr(addDays(now, 3));
  const upcomingTime = "10:00";
  const upcomingId = makeBookingId();
  const upcomingPublicId = makePublicId();

  const existingUpcoming = await sql`
    SELECT id FROM bookings WHERE slot_date = ${upcomingDate} AND slot_time = ${upcomingTime} AND status IN ('pending', 'confirmed')
  `;

  if (existingUpcoming.length === 0) {
    await sql`
      INSERT INTO bookings (
        id, public_id, user_id, slot_date, slot_time, status,
        customer_name, phone, birth_date, birth_time, birth_place, question,
        amount_paise, razorpay_order_id, razorpay_payment_id, expires_at, owner_notified_at, created_at
      ) VALUES (
        ${upcomingId}, ${upcomingPublicId}, ${CUSTOMER_CLERK_ID}, ${upcomingDate}, ${upcomingTime}, 'confirmed',
        ${CUSTOMER_NAME}, ${CUSTOMER_PHONE}, '1990-05-15', '14:30', 'Hyderabad', 'Career guidance for software engineer',
        900, ${`order_demo_${upcomingId}`}, ${`pay_demo_${Date.now().toString(36)}`}, NULL, NOW(), NOW()
      )
    `;
    console.log(`✓ Confirmed upcoming booking: ${upcomingPublicId} on ${upcomingDate} ${upcomingTime}`);
  } else {
    console.log(`⊘ Confirmed upcoming booking already exists for ${upcomingDate} ${upcomingTime}`);
  }

  // Booking 2: Confirmed past (2 days ago, 15:30)
  const pastDate = istDateStr(addDays(now, -2));
  const pastTime = "15:30";
  const pastId = makeBookingId();
  const pastPublicId = makePublicId();

  const existingPast = await sql`
    SELECT id FROM bookings WHERE slot_date = ${pastDate} AND slot_time = ${pastTime} AND status IN ('completed', 'missed')
  `;

  if (existingPast.length === 0) {
    await sql`
      INSERT INTO bookings (
        id, public_id, user_id, slot_date, slot_time, status,
        customer_name, phone, birth_date, birth_time, birth_place, question,
        amount_paise, razorpay_order_id, razorpay_payment_id, expires_at, owner_notified_at, created_at
      ) VALUES (
        ${pastId}, ${pastPublicId}, ${CUSTOMER_CLERK_ID}, ${pastDate}, ${pastTime}, 'completed',
        ${CUSTOMER_NAME}, ${CUSTOMER_PHONE}, '1990-05-15', '14:30', 'Hyderabad', 'Marriage compatibility check',
        900, ${`order_demo_${pastId}`}, ${`pay_demo_${Date.now().toString(36)}`}, NULL, NOW(), NOW() - INTERVAL '2 days'
      )
    `;
    console.log(`✓ Confirmed past booking: ${pastPublicId} on ${pastDate} ${pastTime}`);
  } else {
    console.log(`⊘ Confirmed past booking already exists for ${pastDate} ${pastTime}`);
  }

  // Booking 3: Pending (held) booking (tomorrow, 11:00 AM, expires in 5 minutes)
  const pendingDate = istDateStr(addDays(now, 1));
  const pendingTime = "11:00";
  const pendingId = makeBookingId();
  const pendingPublicId = makePublicId();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const existingPending = await sql`
    SELECT id FROM bookings WHERE slot_date = ${pendingDate} AND slot_time = ${pendingTime} AND status = 'pending'
  `;

  if (existingPending.length === 0) {
    await sql`
      INSERT INTO bookings (
        id, public_id, user_id, slot_date, slot_time, status,
        customer_name, phone, birth_date, birth_time, birth_place, question,
        amount_paise, razorpay_order_id, razorpay_payment_id, expires_at, owner_notified_at, created_at
      ) VALUES (
        ${pendingId}, ${pendingPublicId}, ${CUSTOMER_CLERK_ID}, ${pendingDate}, ${pendingTime}, 'pending',
        ${CUSTOMER_NAME}, ${CUSTOMER_PHONE}, '1990-05-15', '14:30', 'Hyderabad', 'Health and wellness guidance',
        900, NULL, NULL, ${expiresAt}, NULL, NOW()
      )
    `;
    console.log(`✓ Pending (held) booking: ${pendingPublicId} on ${pendingDate} ${pendingTime} (expires in 5 min)`);
  } else {
    console.log(`⊘ Pending booking already exists for ${pendingDate} ${pendingTime}`);
  }

  // Booking 4: Expired booking (yesterday, 09:00 AM, already expired)
  const expiredDate = istDateStr(addDays(now, -1));
  const expiredTime = "09:00";
  const expiredId = makeBookingId();
  const expiredPublicId = makePublicId();
  const expiredAt = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const existingExpired = await sql`
    SELECT id FROM bookings WHERE slot_date = ${expiredDate} AND slot_time = ${expiredTime} AND status = 'expired'
  `;

  if (existingExpired.length === 0) {
    await sql`
      INSERT INTO bookings (
        id, public_id, user_id, slot_date, slot_time, status,
        customer_name, phone, birth_date, birth_time, birth_place, question,
        amount_paise, razorpay_order_id, razorpay_payment_id, expires_at, owner_notified_at, created_at
      ) VALUES (
        ${expiredId}, ${expiredPublicId}, ${CUSTOMER_CLERK_ID}, ${expiredDate}, ${expiredTime}, 'expired',
        ${CUSTOMER_NAME}, ${CUSTOMER_PHONE}, '1990-05-15', '14:30', 'Hyderabad', 'Financial planning advice',
        900, NULL, NULL, ${expiredAt}, NULL, NOW() - INTERVAL '1 day'
      )
    `;
    console.log(`✓ Expired booking: ${expiredPublicId} on ${expiredDate} ${expiredTime}`);
  } else {
    console.log(`⊘ Expired booking already exists for ${expiredDate} ${expiredTime}`);
  }

  // Blocked slots: block two slots on the upcoming date
  const blockedDate = upcomingDate;
  const blockedTimes = ["14:00", "16:00"];

  for (const time of blockedTimes) {
    const existingBlocked = await sql`
      SELECT id FROM blocked_slots WHERE slot_date = ${blockedDate} AND slot_time = ${time}
    `;

    if (existingBlocked.length === 0) {
      const blockedId = `BS-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
      await sql`
        INSERT INTO blocked_slots (id, slot_date, slot_time, reason, created_at)
        VALUES (${blockedId}, ${blockedDate}, ${time}, 'Astrologer unavailable', NOW())
      `;
      console.log(`✓ Blocked slot: ${blockedDate} ${time}`);
    } else {
      console.log(`⊘ Blocked slot already exists for ${blockedDate} ${time}`);
    }
  }

  console.log("\n✅ Seed complete!");
  console.log("\nDemo accounts:");
  console.log(`  Customer: ${CUSTOMER_EMAIL}`);
  console.log(`  Admin: admin+clerk_test@example.com`);
  console.log(`  Verification code: 424242`);
  console.log("\n⚠️  IMPORTANT: The bookings use a placeholder user_id ('user_demo_customer').");
  console.log("After signing in as the demo customer for the first time, run this SQL to link bookings:");
  console.log(`  UPDATE bookings SET user_id = '<real-clerk-user-id>' WHERE user_id = 'user_demo_customer';`);
  console.log("You can find the real Clerk user ID in the Clerk dashboard or by querying the users table.");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
