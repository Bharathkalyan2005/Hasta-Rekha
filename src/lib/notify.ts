// Owner + customer notification: automatic email backup via Resend.
// WhatsApp is handled separately as a free click-to-chat link (lib/whatsapp.ts).
// Server-only. Never throws — a failed notification must never fail a booking.
import { clerkClient } from "@clerk/nextjs/server";
import { and, eq, gte, isNull } from "drizzle-orm";
import { db } from "@/db";
import { bookings, users } from "@/db/schema";
import { Booking, formatLongDate, formatTime } from "@/lib/bookings";
import { buildOwnerWhatsAppLink } from "@/lib/whatsapp";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

// Email palette mirrors the site theme (paper / mocha / amber).
const C = {
  ink: "#3B2C1F",
  muted: "#5B4632",
  primary: "#5B4632",
  primaryDark: "#3B2C1F",
  accent: "#C8792C",
  card: "#FFFBF0",
  line: "#E6D3A6",
};

function adminUrl(): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/admin`;
}

async function resendSend(payload: Record<string, unknown>): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.OWNER_EMAIL_FROM || "Hasta Rekha <onboarding@resend.dev>";
  if (!apiKey) throw new Error("RESEND_API_KEY not configured");

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, ...payload }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend failed: ${res.status} ${body.slice(0, 200)}`);
  }
}

function bookingRows(booking: Booking): string {
  const date = formatLongDate(booking.slotDate);
  const time = `${formatTime(booking.slotTime)} IST`;
  return `
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Name</td><td>${booking.customerName}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Phone</td><td>${booking.phone}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Date</td><td>${date}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Time</td><td>${time}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Birth date</td><td>${booking.birthDate}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Birth time</td><td>${booking.birthTime}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Birth place</td><td>${booking.birthPlace}</td></tr>
        ${booking.question ? `<tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Question</td><td>${booking.question}</td></tr>` : ""}
      </table>`;
}

export async function sendOwnerEmail(booking: Booking): Promise<void> {
  const to = process.env.OWNER_EMAIL;
  if (!to) throw new Error("OWNER_EMAIL not configured");

  const date = formatLongDate(booking.slotDate);
  const time = `${formatTime(booking.slotTime)} IST`;

  const text = [
    `New Hasta Rekha booking ${booking.publicId}`,
    "",
    `Name: ${booking.customerName}`,
    `Phone: ${booking.phone}`,
    `Date: ${date}`,
    `Time: ${time}`,
    `Birth date: ${booking.birthDate}`,
    `Birth time: ${booking.birthTime}`,
    `Birth place: ${booking.birthPlace}`,
    booking.question ? `Question: ${booking.question}` : null,
    "",
    `Open admin: ${adminUrl()}`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:${C.ink};background:${C.card};border:1px solid ${C.line};border-radius:16px;padding:24px">
      <h2 style="color:${C.primary};margin-top:0">New Hasta Rekha booking</h2>
      <p style="font-size:20px;font-weight:bold;color:${C.primary}">${booking.publicId}</p>
      ${bookingRows(booking)}
      <p style="margin-top:20px">
        <a href="${adminUrl()}" style="background:${C.primary};color:${C.card};padding:10px 20px;border-radius:999px;text-decoration:none">Open admin dashboard</a>
      </p>
    </div>`;

  await resendSend({
    to: [to],
    subject: `New booking ${booking.publicId} — ${booking.customerName} on ${date} ${time}`,
    text,
    html,
  });
}

// Customer's email: prefer the synced users table, fall back to Clerk.
async function customerEmail(booking: Booking): Promise<string | null> {
  try {
    const [u] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.clerkId, booking.userId));
    if (u?.email) return u.email;
  } catch {
    // fall through to Clerk
  }
  try {
    const client = await clerkClient();
    const cu = await client.users.getUser(booking.userId);
    return (
      cu.emailAddresses.find((e) => e.id === cu.primaryEmailAddressId)
        ?.emailAddress ??
      cu.emailAddresses[0]?.emailAddress ??
      null
    );
  } catch {
    return null;
  }
}

export async function sendCustomerEmail(booking: Booking): Promise<void> {
  const to = await customerEmail(booking);
  if (!to) return; // no email on file — nothing to send

  const date = formatLongDate(booking.slotDate);
  const time = `${formatTime(booking.slotTime)} IST`;
  const waLink = buildOwnerWhatsAppLink(booking);

  const text = [
    `Hi ${booking.customerName},`,
    "",
    `Your Hasta Rekha consultation is confirmed.`,
    `Booking ID: ${booking.publicId}`,
    `Date: ${date}`,
    `Time: ${time}`,
    "",
    "The astrologer will call you at your slot time. Please keep your phone reachable.",
    waLink ? `Send booking details on WhatsApp: ${waLink}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:${C.ink};background:${C.card};border:1px solid ${C.line};border-radius:16px;padding:24px">
      <h2 style="color:${C.primary};margin-top:0">Booking confirmed</h2>
      <p style="font-size:20px;font-weight:bold;color:${C.primary}">${booking.publicId}</p>
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Date</td><td>${date}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:${C.muted}">Time</td><td>${time}</td></tr>
      </table>
      <p style="font-size:14px">The astrologer will call you at your slot time. Please keep your phone reachable.</p>
      ${
        waLink
          ? `<p style="margin-top:16px"><a href="${waLink}" style="background:${C.primary};color:${C.card};padding:10px 20px;border-radius:999px;text-decoration:none">Send booking details on WhatsApp</a></p>`
          : ""
      }
    </div>`;

  await resendSend({
    to: [to],
    subject: `Your Hasta Rekha booking ${booking.publicId} — ${date} ${time}`,
    text,
    html,
  });
}

// Atomically claim the notification right, send the emails, and release the
// claim if the owner email fails so the cron retry can pick it up.
// Returns true if this call sent the owner notification.
export async function notifyOwner(booking: Booking): Promise<boolean> {
  try {
    const claimed = await db
      .update(bookings)
      .set({ ownerNotifiedAt: new Date() })
      .where(and(eq(bookings.id, booking.id), isNull(bookings.ownerNotifiedAt)))
      .returning({ id: bookings.id });

    if (claimed.length === 0) return false; // already notified

    let ownerOk = true;
    try {
      await sendOwnerEmail(booking);
    } catch (e) {
      ownerOk = false;
      console.error(`owner notify failed for ${booking.publicId}:`, e);
    }

    // Customer email is best-effort and independent — a failure here must
    // never affect the owner notification or the booking.
    try {
      await sendCustomerEmail(booking);
    } catch (e) {
      console.error(`customer notify failed for ${booking.publicId}:`, e);
    }

    if (!ownerOk) {
      // Release the claim so a retry is possible. Never throw.
      try {
        await db
          .update(bookings)
          .set({ ownerNotifiedAt: null })
          .where(eq(bookings.id, booking.id));
      } catch {
        // Best effort — if this fails the row keeps owner_notified_at set.
      }
      return false;
    }
    return true;
  } catch (e) {
    console.error(`owner notify claim failed for ${booking.publicId}:`, e);
    return false;
  }
}

// Cron retry: confirmed bookings from the last 24h that were never notified.
export async function retryFailedNotifications(): Promise<{ retried: number; sent: number }> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.status, "confirmed"),
        isNull(bookings.ownerNotifiedAt),
        gte(bookings.createdAt, since)
      )
    );

  let sent = 0;
  for (const r of rows) {
    const ok = await notifyOwner({
      id: r.id,
      publicId: r.publicId,
      userId: r.userId,
      slotDate: r.slotDate,
      slotTime: r.slotTime,
      status: r.status,
      customerName: r.customerName,
      phone: r.phone,
      birthDate: r.birthDate,
      birthTime: r.birthTime,
      birthPlace: r.birthPlace,
      question: r.question,
      amountPaise: r.amountPaise,
      razorpayOrderId: r.razorpayOrderId,
      razorpayPaymentId: r.razorpayPaymentId,
      expiresAt: r.expiresAt ? r.expiresAt.toISOString() : null,
      ownerNotifiedAt: null,
      createdAt: r.createdAt.toISOString(),
    });
    if (ok) sent++;
  }
  return { retried: rows.length, sent };
}
