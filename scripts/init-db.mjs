// Creates the Hasta Rekha tables on Neon. Run: node scripts/init-db.mjs
// Uses a custom fetch that resolves DNS via 8.8.8.8 because the local
// router DNS refuses *.neon.tech lookups.
import { Resolver, lookup as dnsLookup } from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";
import { neon, neonConfig } from "@neondatabase/serverless";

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

const sql = neon(process.env.DATABASE_URL);

await sql`
  DO $$ BEGIN
    CREATE TYPE booking_status AS ENUM ('pending','confirmed','completed','missed','cancelled','expired');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
`;

await sql`
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT 'demo-user',
    slot_date DATE NOT NULL,
    slot_time TEXT NOT NULL,
    status booking_status NOT NULL DEFAULT 'pending',
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    birth_date TEXT NOT NULL,
    birth_time TEXT NOT NULL,
    birth_place TEXT NOT NULL,
    question TEXT NOT NULL DEFAULT '',
    amount_paise INTEGER NOT NULL DEFAULT 900,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

await sql`
  CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_idx
  ON bookings (slot_date, slot_time)
  WHERE status IN ('pending','confirmed')
`;

await sql`
  CREATE TABLE IF NOT EXISTS blocked_slots (
    id TEXT PRIMARY KEY,
    slot_date DATE NOT NULL,
    slot_time TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

await sql`
  CREATE TABLE IF NOT EXISTS webhook_events (
    id TEXT PRIMARY KEY,
    provider_event_id TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

console.log("Database tables ready.");
