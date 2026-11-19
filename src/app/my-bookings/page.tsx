"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Booking, formatSlotDate, formatTime, istDateStr, istNow } from "@/lib/bookings";

const STATUS_COLOR: Record<string, string> = {
  pending: "text-violet",
  confirmed: "text-gold",
  completed: "text-emerald-400",
  missed: "text-red-400",
  cancelled: "text-cream/50",
  expired: "text-cream/40",
};

function getDemoUserId(): string {
  if (typeof window === "undefined") return "demo-user";
  return localStorage.getItem("hr-uid") ?? "demo-user";
}

export default function MyBookingsPage() {
  const { t, lang } = useI18n();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/bookings?userId=${getDemoUserId()}`, { cache: "no-store" })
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
    <div key={b.id} className="rounded-2xl border border-gold/15 bg-ink2/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-xl text-gold">
            {formatSlotDate(b.slotDate, lang)} · {formatTime(b.slotTime)}
          </p>
          <p className="mt-1 text-sm text-cream/60">
            {b.customerName} · {b.phone}
          </p>
          <p className="mt-1 text-xs text-cream/40">
            {b.birthDate} {b.birthTime !== "Unknown" ? `· ${b.birthTime}` : ""} · {b.birthPlace}
          </p>
          {b.question && <p className="mt-2 text-sm italic text-cream/50">“{b.question}”</p>}
        </div>
        <span className={`text-sm font-semibold ${STATUS_COLOR[b.status]}`}>
          {t.myBookings.status[b.status]}
        </span>
      </div>
      {b.status === "confirmed" && (
        <Link
          href={`/booking/${b.id}`}
          className="mt-4 inline-block rounded-full border border-gold/40 px-4 py-1.5 text-sm text-gold"
        >
          View confirmation
        </Link>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 pb-28 md:pb-12">
      <h1 className="font-display text-4xl text-gold">{t.myBookings.title}</h1>

      {!loaded ? (
        <p className="mt-10 text-cream/50">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-gold/15 bg-ink2/60 p-10 text-center">
          <p className="text-cream/60">{t.myBookings.empty}</p>
          <Link href="/book" className="mt-6 inline-block rounded-full bg-gold px-6 py-3 font-semibold text-ink">
            {t.nav.book}
          </Link>
        </div>
      ) : (
        <>
          <h2 className="mt-10 font-display text-2xl text-cream">{t.myBookings.upcoming}</h2>
          <div className="mt-4 space-y-4">
            {upcoming.length ? upcoming.map(card) : <p className="text-sm text-cream/40">—</p>}
          </div>
          <h2 className="mt-10 font-display text-2xl text-cream">{t.myBookings.past}</h2>
          <div className="mt-4 space-y-4">
            {past.length ? past.map(card) : <p className="text-sm text-cream/40">—</p>}
          </div>
        </>
      )}
    </main>
  );
}
