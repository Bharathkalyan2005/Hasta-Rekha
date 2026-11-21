// Owner notification: automatic email backup via Resend.
// WhatsApp is handled separately as a free click-to-chat link (lib/whatsapp.ts).
// Server-only. Never throws — a failed notification must never fail a booking.
import { and, eq, gte, isNull } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { Booking, formatLongDate, formatTime } from "@/lib/bookings";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function adminUrl(): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/admin`;
}

export async function sendOwnerEmail(booking: Booking): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.OWNER_EMAIL;
  if (!apiKey || !to) {
    throw new Error("RESEND_API_KEY or OWNER_EMAIL not configured");
  }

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
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#2A1B5C">
      <h2 style="color:#C2185B">New Hasta Rekha booking</h2>
      <p style="font-size:20px;font-weight:bold">${booking.publicId}</p>
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Name</td><td>${booking.customerName}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Phone</td><td>${booking.phone}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Date</td><td>${date}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Time</td><td>${time}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Birth date</td><td>${booking.birthDate}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Birth time</td><td>${booking.birthTime}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#4A4262">Birth place</td><td>${booking.birthPlace}</td></tr>
        ${booking.question ? `<tr><td style="padding:4px 12px 4px 0;color:#4A4262">Question</td><td>${booking.question}</td></tr>` : ""}
      </table>
      <p style="margin-top:20px">
        <a href="${adminUrl()}" style="background:#C2185B;color:#fff;padding:10px 20px;border-radius:999px;text-decoration:none">Open admin dashboard</a>
      </p>
    </div>`;

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.OWNER_EMAIL_FROM || "Hasta Rekha <onboarding@resend.dev>",
      to: [to],
      subject: `New booking ${booking.publicId} — ${booking.customerName} on ${date} ${time}`,
      text,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend failed: ${res.status} ${body.slice(0, 200)}`);
  }
}

// Atomically claim the notification right, send the email, and release the
// claim if sending fails so the cron retry can pick it up.
// Returns true if this call sent the notification.
export async function notifyOwner(booking: Booking): Promise<boolean> {
  try {
    const claimed = await db
      .update(bookings)
      .set({ ownerNotifiedAt: new Date() })
      .where(and(eq(bookings.id, booking.id), isNull(bookings.ownerNotifiedAt)))
      .returning({ id: bookings.id });

    if (claimed.length === 0) return false; // already notified

    try {
      await sendOwnerEmail(booking);
      return true;
    } catch (e) {
      // Release the claim so a retry is possible. Never throw.
      try {
        await db
          .update(bookings)
          .set({ ownerNotifiedAt: null })
          .where(eq(bookings.id, booking.id));
      } catch {
        // Best effort — if this fails the row keeps owner_notified_at set.
      }
      console.error(`owner notify failed for ${booking.publicId}:`, e);
      return false;
    }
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
