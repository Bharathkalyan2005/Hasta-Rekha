"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import {
  Booking,
  SlotStatus,
  formatSlotDate,
  formatTime,
  next14Days,
  slotTimes,
} from "@/lib/bookings";

type Step = 1 | 2 | 3;

const SLOT_STYLE: Record<SlotStatus, string> = {
  available: "border-line bg-card text-mocha-deep hover:border-mocha/60",
  held: "border-champagne bg-champagne/50 text-mocha-deep/60 cursor-not-allowed",
  booked: "border-line bg-champagne/50 text-mocha-deep/65 cursor-not-allowed line-through",
  blocked: "border-line bg-champagne/50 text-mocha-deep/65 cursor-not-allowed line-through",
  past: "border-line/30 bg-transparent text-mocha-deep/65 cursor-not-allowed",
};

const SLOT_SELECTED = "border-mocha bg-mocha text-champagne";

function BookPageInner() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSignedIn, isLoaded: authLoaded } = useUser();
  const [devSignedIn, setDevSignedIn] = useState(false);

  const [step, setStep] = useState<Step>(1);
  const [days] = useState(() => next14Days());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, SlotStatus>>({});
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    dob: "",
    tob: "",
    tobUnknown: false,
    pob: "",
    question: "",
  });
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  const loadStatuses = async () => {
    try {
      const res = await fetch("/api/slots", { cache: "no-store" });
      const data = await res.json();
      setStatuses(data.statuses ?? {});
    } catch {
      // keep previous statuses
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    loadStatuses();
    const iv = setInterval(loadStatuses, 30000);
    if (process.env.NODE_ENV === "development") {
      fetch("/api/dev-login", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.role) setDevSignedIn(true);
        })
        .catch(() => {});
    }
    return () => clearInterval(iv);
  }, []);

  // Preselect slot when returning from sign-in (?date=YYYY-MM-DD&time=HH:mm)
  useEffect(() => {
    const d = searchParams.get("date");
    const tm = searchParams.get("time");
    if (d && days.some((x) => x.date === d)) {
      setSelectedDate(d);
      if (tm && slotTimes().includes(tm)) setSelectedTime(tm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const goSignIn = () => {
    const params = new URLSearchParams();
    if (selectedDate) params.set("date", selectedDate);
    if (selectedTime) params.set("time", selectedTime);
    const back = `/book${params.size ? `?${params.toString()}` : ""}`;
    window.location.href = `/sign-in?redirect_url=${encodeURIComponent(back)}`;
  };

  const times = useMemo(() => slotTimes(), []);

  const statusOf = (date: string, time: string): SlotStatus =>
    statuses[`${date}|${time}`] ?? "past";

  const canContinueDetails =
    form.name.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(form.phone) &&
    form.dob !== "" &&
    form.pob.trim().length >= 2 &&
    (form.tobUnknown || form.tob !== "");

  const handlePay = async () => {
    if (!selectedDate || !selectedTime) return;
    if (!devSignedIn && authLoaded && !isSignedIn) {
      goSignIn();
      return;
    }
    setError("");
    setPaying(true);
    try {
      // 1. create pending booking (server holds the slot)
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotDate: selectedDate,
          slotTime: selectedTime,
          customerName: form.name.trim(),
          phone: form.phone,
          birthDate: form.dob,
          birthTime: form.tobUnknown ? "Unknown" : form.tob,
          birthPlace: form.pob.trim(),
          question: form.question.trim().slice(0, 300),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      const booking: Booking = data.booking;

      // 2. simulate Razorpay checkout + server-side verification
      await new Promise((r) => setTimeout(r, 1500));
      const payRes = await fetch(`/api/bookings/${booking.id}/pay`, { method: "POST" });
      const payData = await payRes.json();
      if (!payRes.ok) throw new Error(payData.error || "Payment failed");

      router.push(`/booking/${booking.id}?paid=1`);
    } catch (e: any) {
      setError(e?.message || (lang === "te" ? "ఏదో తప్పు జరిగింది." : "Something went wrong."));
      setPaying(false);
      setStep(1);
      loadStatuses();
    }
  };

  const inputCls =
    "w-full rounded-xl border border-line bg-card px-4 py-3 text-mocha-deep placeholder:text-mocha-deep/65 focus:border-amber focus:outline-none";
  const labelCls = "mb-1.5 block text-sm text-mocha-deep/80";

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 pb-28 md:pb-12">
      <h1 className="font-display text-4xl text-mocha">{t.book.title}</h1>

      {/* step indicator */}
      <div className="mt-6 flex gap-2 text-xs">
        {([t.book.stepSlot, t.book.stepDetails, t.book.stepPay] as const).map((s, i) => (
          <div
            key={s}
            className={`flex-1 rounded-full px-3 py-2 text-center ${
              step === i + 1 ? "bg-mocha font-semibold text-champagne" : "bg-card text-mocha-deep/65"
            }`}
          >
            {i + 1}. {s}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1 — slot picker */}
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <p className="mt-8 mb-3 text-sm text-mocha-deep/60">{t.book.stepSlot}</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {days.map((d) => (
                <button
                  key={d.date}
                  onClick={() => {
                    setSelectedDate(d.date);
                    setSelectedTime(null);
                  }}
                  className={`flex min-w-[64px] flex-col items-center rounded-xl border px-3 py-2.5 transition-colors ${
                    selectedDate === d.date
                      ? "border-mocha bg-champagne text-mocha"
                      : "border-line bg-card text-mocha-deep/70 hover:border-mocha/50"
                  }`}
                >
                  <span className="text-[10px] uppercase">{d.weekday}</span>
                  <span className="font-display text-xl">{d.label}</span>
                </button>
              ))}
            </div>

            {selectedDate && (
              <div className="mt-6">
                <p className="mb-3 text-sm text-mocha-deep/60">
                  {formatSlotDate(selectedDate, lang)}
                </p>
                {loadingSlots ? (
                  <p className="text-sm text-mocha-deep/60">Loading slots…</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                    {times.map((tm) => {
                      const st = statusOf(selectedDate, tm);
                      const selected = selectedTime === tm;
                      return (
                        <button
                          key={tm}
                          disabled={st !== "available"}
                          onClick={() => setSelectedTime(tm)}
                          title={t.book[st]}
                          className={`rounded-lg border px-2 py-2.5 text-sm transition-colors ${
                            selected ? SLOT_SELECTED : SLOT_STYLE[st]
                          }`}
                        >
                          {formatTime(tm)}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-3 text-xs text-mocha-deep/65">
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full border border-line bg-card" /> {t.book.available}</span>
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-champagne" /> {t.book.held}</span>
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-champagne" /> {t.book.booked} / {t.book.blocked}</span>
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-transparent opacity-40" /> {t.book.past}</span>
                </div>
              </div>
            )}

            <button
              disabled={!selectedTime}
              onClick={() => {
                if (!devSignedIn && authLoaded && !isSignedIn) {
                  goSignIn();
                  return;
                }
                setStep(2);
              }}
              className="mt-8 w-full rounded-full bg-mocha py-3.5 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-40"
            >
              {t.book.continue}
            </button>
          </motion.div>
        )}

        {/* STEP 2 — details */}
        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="mt-8 rounded-2xl border border-line/20 bg-card/60 p-5">
              <p className="text-sm text-mocha-deep/60">{t.book.stepSlot}</p>
              <p className="font-display text-xl text-mocha">
                {selectedDate && formatSlotDate(selectedDate, lang)} · {selectedTime && formatTime(selectedTime)}
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>{t.book.name}</label>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>{t.book.phone}</label>
                <input className={inputCls} inputMode="numeric" maxLength={10} placeholder="98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} />
              </div>
              <div>
                <label className={labelCls}>{t.book.dob}</label>
                <input type="date" className={inputCls} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>{t.book.tob}</label>
                <input type="time" className={inputCls} disabled={form.tobUnknown} value={form.tob} onChange={(e) => setForm({ ...form, tob: e.target.value })} />
                <label className="mt-2 flex items-center gap-2 text-sm text-mocha-deep/70">
                  <input type="checkbox" checked={form.tobUnknown} onChange={(e) => setForm({ ...form, tobUnknown: e.target.checked })} className="accent-mocha" />
                  {t.book.tobUnknown}
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{t.book.pob}</label>
                <input className={inputCls} value={form.pob} onChange={(e) => setForm({ ...form, pob: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{t.book.question}</label>
                <textarea
                  className={`${inputCls} min-h-[90px]`}
                  maxLength={300}
                  placeholder={t.book.questionPh}
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                />
                <p className="mt-1 text-right text-xs text-mocha-deep/60">{form.question.length}/300</p>
              </div>
            </div>

            {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button onClick={() => setStep(1)} className="rounded-full border border-line/40 px-6 py-3 text-mocha-deep/80">
                ←
              </button>
              <button
                disabled={!canContinueDetails}
                onClick={() => setStep(3)}
                className="flex-1 rounded-full bg-mocha py-3 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-40"
              >
                {t.book.continue}
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3 — payment */}
        {step === 3 && (
          <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="mt-8 rounded-2xl border border-line/20 bg-card/60 p-6">
              <p className="text-sm text-mocha-deep/60">{t.book.stepPay}</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-mocha-deep/60">{t.book.name}</span><span>{form.name}</span></div>
                <div className="flex justify-between"><span className="text-mocha-deep/60">{t.book.phone}</span><span>{form.phone}</span></div>
                <div className="flex justify-between"><span className="text-mocha-deep/60">{t.book.dob}</span><span>{form.dob}</span></div>
                <div className="flex justify-between border-t border-line/15 pt-3">
                  <span className="text-mocha-deep/60">{t.book.stepSlot}</span>
                  <span className="text-mocha">{selectedDate && formatSlotDate(selectedDate, lang)} · {selectedTime && formatTime(selectedTime)}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="text-mocha-deep/60">Total</span>
                  <span className="font-display text-2xl text-mocha">₹9</span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-mocha-deep/65">{t.book.holdNote}</p>
            <p className="mt-2 text-xs text-mocha/80">{t.book.signInNote}</p>

            {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button onClick={() => setStep(2)} disabled={paying} className="rounded-full border border-line/40 px-6 py-3 text-mocha-deep/80 disabled:opacity-40">
                ←
              </button>
              <button
                onClick={handlePay}
                disabled={paying}
                className="flex-1 rounded-full bg-mocha py-3.5 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-60"
              >
                {paying ? t.book.processing : t.book.payNow}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={null}>
      <BookPageInner />
    </Suspense>
  );
}
