"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Booking, formatSlotDate, formatTime } from "@/lib/bookings";
import { buildOwnerWhatsAppLink } from "@/lib/whatsapp";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

export default function ConfirmationPage() {
  const { t, lang } = useI18n();
  const params = useParams();
  const search = useSearchParams();
  const id = params.id as string;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/bookings/${id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setBooking(d.booking ?? null))
      .catch(() => setBooking(null))
      .finally(() => setLoaded(true));
  }, [id]);

  const paid = search.get("paid") === "1";
  const waLink = booking && booking.status === "confirmed" ? buildOwnerWhatsAppLink(booking) : null;

  const copyId = async () => {
    if (!booking) return;
    try {
      await navigator.clipboard.writeText(booking.publicId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — ignore
    }
  };

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      {loaded && booking && booking.status === "confirmed" ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-line bg-mocha/10">
            <svg viewBox="0 0 24 24" className="h-10 w-10 text-mocha" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1 className="font-display text-4xl text-mocha">{t.confirmation.title}</h1>

          {/* Public booking ID — large, copyable */}
          <div className="mt-6">
            <p className="text-xs uppercase tracking-[0.25em] text-mocha-deep/65">{t.confirmation.bookingId}</p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-mono text-3xl font-bold tracking-wide text-mocha md:text-4xl">
                {booking.publicId}
              </span>
              <button
                onClick={copyId}
                className="rounded-full border border-line/40 px-3 py-1 text-xs text-mocha-deep/70 transition-colors hover:border-mocha/50 hover:text-mocha"
              >
                {copied ? t.confirmation.copied : t.confirmation.copyId}
              </button>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-line/20 bg-card/60 p-6 text-left">
            <div className="flex justify-between py-1.5 text-sm">
              <span className="text-mocha-deep/60">{t.book.stepSlot}</span>
              <span className="text-mocha-deep">
                {formatSlotDate(booking.slotDate, lang)} · {formatTime(booking.slotTime)}
              </span>
            </div>
            <div className="mt-4 border-t border-line/15 pt-4">
              <p className="text-sm text-mocha-deep/60">{t.confirmation.willCall}</p>
              <p className="mt-1 font-display text-2xl text-mocha-deep">{booking.phone}</p>
            </div>
          </div>

          <p className="mt-6 text-sm text-mocha-deep/60">{t.confirmation.note}</p>
          {!paid && <p className="mt-2 text-xs text-mocha-deep/60">(Demo: payment was simulated.)</p>}

          {/* WhatsApp — button only, never auto-redirect */}
          {waLink && (
            <div className="mt-8">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-mocha px-6 py-3 font-semibold text-champagne transition-colors hover:bg-mocha-deep"
              >
                <WhatsAppIcon className="h-5 w-5" />
                {t.confirmation.sendWhatsApp}
              </a>
              <p className="mt-3 text-xs text-mocha-deep/65">{t.confirmation.whatsappHint}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/my-bookings" className="rounded-full border border-line/40 px-6 py-3 text-mocha-deep/80">
              {t.confirmation.viewBookings}
            </Link>
            <Link href="/book" className="rounded-full bg-mocha px-6 py-3 font-semibold text-champagne transition-colors hover:bg-mocha-deep">
              {t.confirmation.bookAnother}
            </Link>
          </div>
        </motion.div>
      ) : loaded ? (
        <div>
          <h1 className="font-display text-3xl text-mocha-deep">Booking not found</h1>
          <p className="mt-3 text-mocha-deep/60">
            This booking may have expired or the payment was not completed.
          </p>
          <Link href="/book" className="mt-6 inline-block rounded-full bg-mocha px-6 py-3 font-semibold text-champagne transition-colors hover:bg-mocha-deep">
            {t.confirmation.bookAnother}
          </Link>
        </div>
      ) : null}
    </main>
  );
}
