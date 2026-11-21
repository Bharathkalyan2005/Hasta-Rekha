"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Booking, formatSlotDate, formatTime, istDateStr, istNow } from "@/lib/bookings";
import { buildOwnerWhatsAppLink } from "@/lib/whatsapp";

const STATUS_COLOR: Record<string, string> = {
  pending: "text-indigo",
  confirmed: "text-indigo",
  completed: "text-emerald-700",
  missed: "text-red-700",
  cancelled: "text-body/50",
  expired: "text-body/40",
};

export default function MyBookingsPage() {
  const { t, lang } = useI18n();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/bookings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setBookings(d.bookings ?? []))
      .catch(() => setBookings([]))
      .finally(() => setLoaded(true));
  }, []);

  const now = istNow();
  const todayStr = istDateStr(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const upcoming = bookings
    .filter((b) => {
      const [h, m] = b.slotTime.split(":").map(Number);
      const slotMin = h * 60 + m;
      const isFuture = b.slotDate > todayStr || (b.slotDate === todayStr && slotMin >= nowMin);
      return isFuture && ["pending", "confirmed"].includes(b.status);
    })
    .sort((a, b) => (a.slotDate + a.slotTime).localeCompare(b.slotDate + b.slotTime));

  const past = bookings
    .filter((b) => !upcoming.includes(b))
    .sort((a, b) => (b.slotDate + b.slotTime).localeCompare(a.slotDate + a.slotTime));

  const card = (b: Booking) => (
    <div key={b.id} className="rounded-2xl border border-line/15 bg-card/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-xl text-indigo">
            {formatSlotDate(b.slotDate, lang)} · {formatTime(b.slotTime)}
          </p>
          <p className="mt-0.5 font-mono text-xs font-semibold tracking-wide text-rani">{b.publicId}</p>
          <p className="mt-1 text-sm text-body/60">
            {b.customerName} · {b.phone}
          </p>
          <p className="mt-1 text-xs text-body/40">
            {b.birthDate} {b.birthTime !== "Unknown" ? `· ${b.birthTime}` : ""} · {b.birthPlace}
          </p>
          {b.question && <p className="mt-2 text-sm italic text-body/50">“{b.question}”</p>}
        </div>
        <span className={`text-sm font-semibold ${STATUS_COLOR[b.status]}`}>
          {t.myBookings.status[b.status]}
        </span>
      </div>
      {b.status === "confirmed" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href={`/booking/${b.id}`}
            className="inline-block rounded-full border border-line/40 px-4 py-1.5 text-sm text-indigo"
          >
            View confirmation
          </Link>
          {(() => {
            const wa = buildOwnerWhatsAppLink(b);
            return wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full bg-rani px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-rani-dark"
              >
                {t.myBookings.sendWhatsApp}
              </a>
            ) : null;
          })()}
        </div>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 pb-28 md:pb-12">
      <h1 className="font-display text-4xl text-indigo">{t.myBookings.title}</h1>

      {!loaded ? (
        <p className="mt-10 text-body/50">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-line/15 bg-card/60 p-10 text-center">
          <p className="text-body/60">{t.myBookings.empty}</p>
          <Link href="/book" className="mt-6 inline-block rounded-full bg-rani px-6 py-3 font-semibold text-white transition-colors hover:bg-rani-dark">
            {t.nav.book}
          </Link>
        </div>
      ) : (
        <>
          <h2 className="mt-10 font-display text-2xl text-body">{t.myBookings.upcoming}</h2>
          <div className="mt-4 space-y-4">
            {upcoming.length ? upcoming.map(card) : <p className="text-sm text-body/40">—</p>}
          </div>
          <h2 className="mt-10 font-display text-2xl text-body">{t.myBookings.past}</h2>
          <div className="mt-4 space-y-4">
            {past.length ? past.map(card) : <p className="text-sm text-body/40">—</p>}
          </div>
        </>
      )}
    </main>
  );
}
