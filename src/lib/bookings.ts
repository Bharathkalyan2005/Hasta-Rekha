// Shared domain logic for Hasta Rekha bookings.
// Pure functions + IST helpers usable on both client and server.
// Persistence lives in src/db (Neon Postgres via Drizzle) and src/app/api.

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "missed"
  | "cancelled"
  | "expired";

export type SlotStatus = "available" | "held" | "booked" | "blocked" | "past";

export interface Booking {
  id: string;
  publicId: string; // e.g. HR-7K3M9Q
  userId: string;
  slotDate: string; // YYYY-MM-DD in IST
  slotTime: string; // HH:mm in IST
  status: BookingStatus;
  customerName: string;
  phone: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  question: string;
  amountPaise: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  expiresAt: string | null; // ISO
  ownerNotifiedAt: string | null; // ISO
  createdAt: string; // ISO
}

export interface BlockedSlot {
  id: string;
  slotDate: string;
  slotTime: string; // "HH:mm" or "all"
  reason: string;
}

export const PRICE_PAISE = 900;
export const HOLD_MS = 10 * 60 * 1000;
export const CUTOFF_MIN = 30;
export const WINDOW_DAYS = 14;

// ---------- IST helpers ----------

export function istNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
}

export function istDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export function slotTimes(): string[] {
  const times: string[] = [];
  for (let h = 9; h <= 21; h++) {
    for (const m of ["00", "30"]) {
      if (h === 21 && m === "30") times.push("21:30");
      else if (h < 21) times.push(`${String(h).padStart(2, "0")}:${m}`);
    }
  }
  return times;
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// ---------- slot status (pure) ----------

interface SlotBookingLike {
  slotDate: string;
  slotTime: string;
  status: BookingStatus;
  expiresAt?: string | Date | null;
}

interface BlockedLike {
  slotDate: string;
  slotTime: string;
}

export function computeSlotStatus(
  date: string,
  time: string,
  bookings: SlotBookingLike[],
  blocked: BlockedLike[],
  now: Date = istNow()
): SlotStatus {
  const todayStr = istDateStr(now);

  if (date < todayStr) return "past";
  if (date === todayStr) {
    const slotMin = timeToMinutes(time);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (slotMin <= nowMin) return "past";
    if (slotMin - nowMin < CUTOFF_MIN) return "past";
  }

  if (blocked.some((b) => b.slotDate === date && (b.slotTime === "all" || b.slotTime === time)))
    return "blocked";

  const active = bookings.find((b) => {
    if (b.slotDate !== date || b.slotTime !== time) return false;
    if (b.status === "confirmed" || b.status === "completed" || b.status === "missed")
      return true;
    if (b.status === "pending" && b.expiresAt) {
      const exp = new Date(b.expiresAt).getTime();
      return exp > Date.now();
    }
    return false;
  });

  if (active) return active.status === "pending" ? "held" : "booked";
  return "available";
}

// Short human-friendly public ID: HR- + 6 chars from A-Z and 2-9 (no O/0/I/1).
const PUBLIC_ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function makePublicId(): string {
  let out = "";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < bytes.length; i++) {
    out += PUBLIC_ID_ALPHABET[bytes[i] % PUBLIC_ID_ALPHABET.length];
  }
  return `HR-${out}`;
}

// ---------- formatting ----------

export function formatSlotDate(dateStr: string, lang: "en" | "te"): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(lang === "te" ? "te-IN" : "en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${ampm}`;
}

// "21 Nov 2026" — used in WhatsApp/email notifications.
export function formatLongDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function next14Days(): { date: string; label: string; weekday: string }[] {
  const now = istNow();
  const out: { date: string; label: string; weekday: string }[] = [];
  for (let i = 0; i < WINDOW_DAYS; i++) {
    const d = addDays(now, i);
    const ds = istDateStr(d);
    out.push({
      date: ds,
      label: String(d.getDate()),
      weekday: d.toLocaleDateString("en-IN", { weekday: "short" }),
    });
  }
  return out;
}
