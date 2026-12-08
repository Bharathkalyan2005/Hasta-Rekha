"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import {
  Booking,
  BlockedSlot,
  SlotStatus,
  computeSlotStatus,
  formatSlotDate,
  formatTime,
  istDateStr,
  istNow,
  next14Days,
  slotTimes,
} from "@/lib/bookings";
import { buildCustomerWhatsAppLink } from "@/lib/whatsapp";

const STATUS_COLOR: Record<string, string> = {
  pending: "text-mocha",
  confirmed: "text-mocha",
  completed: "text-emerald-700",
  missed: "text-red-700",
  cancelled: "text-mocha-deep/65",
  expired: "text-mocha-deep/60",
};

export default function AdminPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<"today" | "calendar">("today");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocked, setBlocked] = useState<BlockedSlot[]>([]);
  const days = useMemo(() => next14Days(), []);
  const todayStr = istDateStr(istNow());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [blockReason, setBlockReason] = useState("");
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [bRes, blRes] = await Promise.all([
        fetch("/api/bookings", { cache: "no-store" }),
        fetch("/api/blocked", { cache: "no-store" }),
      ]);
      const bData = await bRes.json();
      const blData = await blRes.json();
      setBookings(bData.bookings ?? []);
      setBlocked(blData.blocked ?? []);
    } catch {
      // keep previous data
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const q = query.trim().toLowerCase();
  const todayBookings = bookings
    .filter((b) => b.slotDate === todayStr && ["pending", "confirmed", "completed", "missed"].includes(b.status))
    .filter(
      (b) =>
        !q ||
        b.publicId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.phone.includes(q)
    )
    .sort((a, b) => a.slotTime.localeCompare(b.slotTime));

  const earnings = bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const todayEarnings = earnings.filter((b) => b.slotDate === todayStr).length * 9;
  const windowEarnings = earnings.filter((b) => b.slotDate >= todayStr).length * 9;

  const toggleBlock = async (date: string, time: string) => {
    const exists = blocked.some((b) => b.slotDate === date && b.slotTime === time);
    if (exists) {
      await fetch(`/api/blocked?slotDate=${date}&slotTime=${encodeURIComponent(time)}`, { method: "DELETE" });
    } else {
      await fetch("/api/blocked", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotDate: date, slotTime: time, reason: blockReason || "Blocked by astrologer" }),
      });
    }
    refresh();
  };

  const setStatus = async (id: string, status: "completed" | "missed") => {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    refresh();
  };

  const cellStatus = (date: string, time: string): SlotStatus =>
    computeSlotStatus(
      date,
      time,
      bookings.map((b) => ({ slotDate: b.slotDate, slotTime: b.slotTime, status: b.status, expiresAt: b.expiresAt })),
      blocked.map((b) => ({ slotDate: b.slotDate, slotTime: b.slotTime }))
    );

  const cellColor: Record<SlotStatus, string> = {
    available: "bg-card text-mocha-deep border-line",
    held: "bg-champagne/70 text-mocha-deep border-champagne",
    booked: "bg-mocha/15 text-mocha border-mocha/40",
    blocked: "bg-champagne/50 text-mocha-deep/65 border-line",
    past: "bg-transparent text-mocha-deep/65 border-line/20",
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-mocha">{t.admin.title}</h1>
          <p className="mt-1 text-xs text-mocha-deep/60">{t.admin.demoNote}</p>
        </div>
        <div className="flex gap-6 rounded-2xl border border-line/20 bg-card/60 px-6 py-4">
          <div>
            <p className="text-xs text-mocha-deep/65">{t.admin.earnings} · {t.admin.today}</p>
            <p className="font-display text-2xl text-mocha">₹{todayEarnings}</p>
          </div>
          <div>
            <p className="text-xs text-mocha-deep/65">{t.admin.earnings} · 14d</p>
            <p className="font-display text-2xl text-mocha">₹{windowEarnings}</p>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className="mt-8 flex gap-2">
        {(["today", "calendar"] as const).map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`rounded-full px-5 py-2 text-sm ${
              tab === tb ? "bg-mocha font-semibold text-champagne" : "border border-line/30 text-mocha-deep/70"
            }`}
          >
            {tb === "today" ? t.admin.today : t.admin.calendar}
          </button>
        ))}
      </div>

      {!loaded ? (
        <p className="mt-10 text-mocha-deep/65">Loading…</p>
      ) : tab === "today" ? (
        <div className="mt-6 space-y-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by booking ID, name or phone…"
            className="w-full max-w-md rounded-xl border border-line/30 bg-card px-4 py-2.5 text-sm text-mocha-deep placeholder:text-mocha-deep/65 focus:border-amber focus:outline-none"
          />
          {todayBookings.length === 0 && (
            <p className="rounded-2xl border border-line/15 bg-card/60 p-8 text-center text-mocha-deep/65">
              {t.admin.noBookings}
            </p>
          )}
          {todayBookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-line/15 bg-card/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-mocha">
                    {formatTime(b.slotTime)} · {b.customerName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold tracking-wide text-mocha">{b.publicId}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <a href={`tel:${b.phone}`} className="text-sm text-mocha-deep/80 underline decoration-mocha/40">
                      {b.phone}
                    </a>
                    <a
                      href={buildCustomerWhatsAppLink(b.phone, b.publicId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-mocha underline decoration-mocha/40 hover:text-mocha"
                    >
                      {t.admin.chatWhatsApp}
                    </a>
                  </div>
                  {b.status === "confirmed" && !b.ownerNotifiedAt && (
                    <span className="mt-2 inline-block rounded-full bg-red-700/15 px-3 py-1 text-xs font-semibold text-red-700">
                      {t.admin.notifyFailed}
                    </span>
                  )}
                  <p className="mt-1 text-xs text-mocha-deep/65">
                    {t.admin.birth}: {b.birthDate} {b.birthTime !== "Unknown" ? `· ${b.birthTime}` : ""} · {b.birthPlace}
                  </p>
                  {b.question && <p className="mt-1 text-sm text-mocha-deep/60">Q: {b.question}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-sm font-semibold ${STATUS_COLOR[b.status]}`}>
                    {t.myBookings.status[b.status]}
                  </span>
                  <div className="flex gap-2">
                    {b.status === "confirmed" && (
                      <>
                        <button
                          onClick={() => setStatus(b.id, "completed")}
                          className="rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs text-emerald-700"
                        >
                          {t.admin.markCompleted}
                        </button>
                        <button
                          onClick={() => setStatus(b.id, "missed")}
                          className="rounded-full bg-red-700/20 px-3 py-1.5 text-xs text-red-700"
                        >
                          {t.admin.markMissed}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm text-mocha-deep/70">{t.book.stepSlot}:</label>
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-line/30 bg-card px-3 py-2 text-mocha-deep"
            >
              {days.map((d) => (
                <option key={d.date} value={d.date}>
                  {formatSlotDate(d.date, lang)}
                </option>
              ))}
            </select>
            <input
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder={t.admin.blockSlot}
              className="rounded-lg border border-line/30 bg-card px-3 py-2 text-sm text-mocha-deep placeholder:text-mocha-deep/65"
            />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-1 text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-mocha-deep/65"></th>
                  {slotTimes().map((tm) => (
                    <th key={tm} className="p-1 font-normal text-mocha-deep/65">{formatTime(tm)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="whitespace-nowrap p-2 font-medium text-mocha-deep/70">
                    {formatSlotDate(selectedDate, lang)}
                  </td>
                  {slotTimes().map((tm) => {
                    const st = cellStatus(selectedDate, tm);
                    const bk = bookings.find(
                      (b) => b.slotDate === selectedDate && b.slotTime === tm && ["pending", "confirmed", "completed", "missed"].includes(b.status)
                    );
                    return (
                      <td key={tm}>
                        <button
                          onClick={() => (st === "available" || st === "blocked") && toggleBlock(selectedDate, tm)}
                          disabled={st !== "available" && st !== "blocked"}
                          title={bk ? `${bk.customerName} · ${bk.phone}` : t.book[st]}
                          className={`h-9 w-full rounded border ${cellColor[st]} ${
                            st === "available" || st === "blocked" ? "cursor-pointer" : "cursor-default"
                          }`}
                        >
                          {st === "booked" ? "●" : st === "held" ? "◐" : st === "blocked" ? "✕" : ""}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-mocha-deep/60">
            ● booked · ◐ held · ✕ blocked · green available · click green/red cells to block/unblock
          </p>
        </div>
      )}
    </main>
  );
}
