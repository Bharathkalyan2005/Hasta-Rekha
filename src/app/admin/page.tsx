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

const STATUS_COLOR: Record<string, string> = {
  pending: "text-violet",
  confirmed: "text-gold",
  completed: "text-emerald-400",
  missed: "text-red-400",
  cancelled: "text-cream/50",
  expired: "text-cream/40",
};

export default function AdminPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<"today" | "calendar">("today");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocked, setBlocked] = useState<BlockedSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [blockReason, setBlockReason] = useState("");
  const [loaded, setLoaded] = useState(false);

  const days = useMemo(() => next14Days(), []);
  const todayStr = istDateStr(istNow());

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
    if (!selectedDate) setSelectedDate(todayStr);
  }, [refresh, selectedDate, todayStr]);

  const todayBookings = bookings
    .filter((b) => b.slotDate === todayStr && ["pending", "confirmed", "completed", "missed"].includes(b.status))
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
    available: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
    held: "bg-violet/20 text-violet border-violet/40",
    booked: "bg-gold/25 text-gold border-gold/50",
    blocked: "bg-red-400/15 text-red-300 border-red-400/30",
    past: "bg-cream/5 text-cream/25 border-cream/10",
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-gold">{t.admin.title}</h1>
          <p className="mt-1 text-xs text-cream/40">{t.admin.demoNote}</p>
        </div>
        <div className="flex gap-6 rounded-2xl border border-gold/20 bg-ink2/60 px-6 py-4">
          <div>
            <p className="text-xs text-cream/50">{t.admin.earnings} · {t.admin.today}</p>
            <p className="font-display text-2xl text-gold">₹{todayEarnings}</p>
          </div>
          <div>
            <p className="text-xs text-cream/50">{t.admin.earnings} · 14d</p>
            <p className="font-display text-2xl text-gold">₹{windowEarnings}</p>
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
              tab === tb ? "bg-gold font-semibold text-ink" : "border border-gold/30 text-cream/70"
            }`}
          >
            {tb === "today" ? t.admin.today : t.admin.calendar}
          </button>
        ))}
      </div>

      {!loaded ? (
        <p className="mt-10 text-cream/50">Loading…</p>
      ) : tab === "today" ? (
        <div className="mt-6 space-y-3">
          {todayBookings.length === 0 && (
            <p className="rounded-2xl border border-gold/15 bg-ink2/60 p-8 text-center text-cream/50">
              {t.admin.noBookings}
            </p>
          )}
          {todayBookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-gold/15 bg-ink2/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-gold">
                    {formatTime(b.slotTime)} · {b.customerName}
                  </p>
                  <a href={`tel:${b.phone}`} className="mt-1 inline-block text-sm text-cream/80 underline decoration-gold/40">
                    {b.phone}
                  </a>
                  <p className="mt-1 text-xs text-cream/50">
                    {t.admin.birth}: {b.birthDate} {b.birthTime !== "Unknown" ? `· ${b.birthTime}` : ""} · {b.birthPlace}
                  </p>
                  {b.question && <p className="mt-1 text-sm text-cream/60">Q: {b.question}</p>}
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
                          className="rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs text-emerald-300"
                        >
                          {t.admin.markCompleted}
                        </button>
                        <button
                          onClick={() => setStatus(b.id, "missed")}
                          className="rounded-full bg-red-400/20 px-3 py-1.5 text-xs text-red-300"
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
            <label className="text-sm text-cream/70">{t.book.stepSlot}:</label>
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-gold/30 bg-ink2 px-3 py-2 text-cream"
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
              className="rounded-lg border border-gold/30 bg-ink2 px-3 py-2 text-sm text-cream placeholder:text-cream/30"
            />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-1 text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-cream/50"></th>
                  {slotTimes().map((tm) => (
                    <th key={tm} className="p-1 font-normal text-cream/50">{formatTime(tm)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="whitespace-nowrap p-2 font-medium text-cream/70">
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
          <p className="mt-3 text-xs text-cream/40">
            ● booked · ◐ held · ✕ blocked · green available · click green/red cells to block/unblock
          </p>
        </div>
      )}
    </main>
  );
}
