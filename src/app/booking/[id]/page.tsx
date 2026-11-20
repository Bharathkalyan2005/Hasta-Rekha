"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Booking, formatSlotDate, formatTime } from "@/lib/bookings";

export default function ConfirmationPage() {
  const { t, lang } = useI18n();
  const params = useParams();
  const search = useSearchParams();
  const id = params.id as string;
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/bookings/${id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setBooking(d.booking ?? null))
      .catch(() => setBooking(null))
      .finally(() => setLoaded(true));
  }, [id]);

  const paid = search.get("paid") === "1";

  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      {loaded && booking && booking.status === "confirmed" ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-line bg-rani/10">
            <svg viewBox="0 0 24 24" className="h-10 w-10 text-indigo" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1 className="font-display text-4xl text-indigo">{t.confirmation.title}</h1>

          <div className="mt-8 rounded-2xl border border-line/20 bg-card/60 p-6 text-left">
            <div className="flex justify-between py-1.5 text-sm">
              <span className="text-body/60">{t.book.stepSlot}</span>
              <span className="text-body">
                {formatSlotDate(booking.slotDate, lang)} · {formatTime(booking.slotTime)}
              </span>
            </div>
            <div className="flex justify-between py-1.5 text-sm">
              <span className="text-body/60">{t.confirmation.bookingId}</span>
              <span className="font-mono text-indigo">{booking.id}</span>
            </div>
            <div className="mt-4 border-t border-line/15 pt-4">
              <p className="text-sm text-body/60">{t.confirmation.willCall}</p>
              <p className="mt-1 font-display text-2xl text-body">{booking.phone}</p>
            </div>
          </div>

          <p className="mt-6 text-sm text-body/60">{t.confirmation.note}</p>
          {!paid && <p className="mt-2 text-xs text-body/40">(Demo: payment was simulated.)</p>}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/my-bookings" className="rounded-full border border-line/40 px-6 py-3 text-body/80">
              {t.confirmation.viewBookings}
            </Link>
            <Link href="/book" className="rounded-full bg-rani px-6 py-3 font-semibold text-white transition-colors hover:bg-rani-dark">
              {t.confirmation.bookAnother}
            </Link>
          </div>
        </motion.div>
      ) : loaded ? (
        <div>
          <h1 className="font-display text-3xl text-body">Booking not found</h1>
          <p className="mt-3 text-body/60">
            This booking may have expired or the payment was not completed.
          </p>
          <Link href="/book" className="mt-6 inline-block rounded-full bg-rani px-6 py-3 font-semibold text-white transition-colors hover:bg-rani-dark">
            {t.confirmation.bookAnother}
          </Link>
        </div>
      ) : null}
    </main>
  );
}
