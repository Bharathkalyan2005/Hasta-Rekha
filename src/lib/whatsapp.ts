// Free click-to-chat link to the astrologer's WhatsApp.
// No WhatsApp Business API, no paid service — just wa.me deep link.
import { Booking, formatLongDate, formatTime } from "@/lib/bookings";

export function ownerWhatsAppNumber(): string {
  return process.env.NEXT_PUBLIC_OWNER_WHATSAPP || "";
}

export function buildOwnerWhatsAppLink(booking: Booking): string | null {
  const num = ownerWhatsAppNumber();
  if (!num) return null;
  const message = [
    "Hello, I booked a consultation on Hasta Rekha.",
    `Booking ID: ${booking.publicId}`,
    `Name: ${booking.customerName}`,
    `Date: ${formatLongDate(booking.slotDate)}`,
    `Time: ${formatTime(booking.slotTime)} IST`,
  ].join("\n");
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

// Direct chat link to the customer (used in admin).
export function buildCustomerWhatsAppLink(phone: string, publicId?: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.length === 10 ? `91${digits}` : digits;
  const text = publicId
    ? encodeURIComponent(`Hello, this is Hasta Rekha regarding your booking ${publicId}.`)
    : "";
  return `https://wa.me/${intl}${text ? `?text=${text}` : ""}`;
}
