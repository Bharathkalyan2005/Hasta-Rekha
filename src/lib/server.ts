import { and, eq, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import { blockedSlots, bookings, BookingRow, BlockedSlotRow } from "@/db/schema";
import {
  Booking,
  BlockedSlot,
  HOLD_MS,
  PRICE_PAISE,
  SlotStatus,
  computeSlotStatus,
  istDateStr,
  istNow,
  next14Days,
  slotTimes,
} from "@/lib/bookings";

export function rowToBooking(r: BookingRow): Booking {
  return {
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
    ownerNotifiedAt: r.ownerNotifiedAt ? r.ownerNotifiedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
  };
}

export function rowToBlocked(r: BlockedSlotRow): BlockedSlot {
  return {
    id: r.id,
    slotDate: r.slotDate,
    slotTime: r.slotTime,
    reason: r.reason,
  };
}

// Lazily expire pending bookings whose 10-minute hold has passed.
export async function expireStalePending() {
  await db
    .update(bookings)
    .set({ status: "expired" })
    .where(and(eq(bookings.status, "pending"), lt(bookings.expiresAt, new Date())));
}

export async function getBookingsInWindow() {
  await expireStalePending();
  const days = next14Days();
  const from = days[0].date;
  const to = days[days.length - 1].date;
  // include a buffer day after for safety
  const end = new Date(to + "T00:00:00");
  end.setDate(end.getDate() + 1);
  const endStr = end.toISOString().slice(0, 10);
  return db
    .select()
    .from(bookings)
    .where(and(gte(bookings.slotDate, from), lt(bookings.slotDate, endStr)));
}

export async function getAllBlocked() {
  return db.select().from(blockedSlots);
}

// Returns { "YYYY-MM-DD|HH:mm": SlotStatus } for the booking window.
export async function getSlotStatusMap(): Promise<Record<string, SlotStatus>> {
  const [bookingRows, blockedRows] = await Promise.all([
    getBookingsInWindow(),
    getAllBlocked(),
  ]);
  const b = bookingRows.map((r) => ({
    slotDate: r.slotDate,
    slotTime: r.slotTime,
    status: r.status,
    expiresAt: r.expiresAt,
  }));
  const bl = blockedRows.map((r) => ({ slotDate: r.slotDate, slotTime: r.slotTime }));

  const map: Record<string, SlotStatus> = {};
  for (const d of next14Days()) {
    for (const tm of slotTimes()) {
      map[`${d.date}|${tm}`] = computeSlotStatus(d.date, tm, b, bl);
    }
  }
  return map;
}

export function makeBookingId() {
  return `HR-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
}

export { HOLD_MS, PRICE_PAISE, istNow, istDateStr };
