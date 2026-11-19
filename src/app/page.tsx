"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import PalmSVG from "@/components/PalmSVG";
import { useI18n } from "@/lib/i18n";

function Stars() {
  const stars = Array.from({ length: 40 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    top: `${(i * 53) % 100}%`,
    size: 1 + ((i * 7) % 3),
    delay: `${(i % 7) * 0.6}s`,
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="star absolute rounded-full bg-cream"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

function ZodiacWheel() {
  return (
    <svg
      viewBox="0 0 600 600"
      className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]"
      aria-hidden
    >
      <circle cx="300" cy="300" r="290" fill="none" stroke="#D4A94F" strokeWidth="1" />
      <circle cx="300" cy="300" r="250" fill="none" stroke="#D4A94F" strokeWidth="0.6" strokeDasharray="4 8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = 300 + 250 * Math.cos(a);
        const y1 = 300 + 250 * Math.sin(a);
        const x2 = 300 + 290 * Math.cos(a);
        const y2 = 300 + 290 * Math.sin(a);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#D4A94F" strokeWidth="1" />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 + 15) * Math.PI) / 180;
        const x = 300 + 270 * Math.cos(a);
        const y = 300 + 270 * Math.sin(a);
        return <circle key={i} cx={x} cy={y} r="4" fill="#D4A94F" />;
      })}
    </svg>
  );
}

export default function LandingPage() {
  const { t, lang } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="relative">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <Stars />
        <ZodiacWheel />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-20 pt-16 md:grid-cols-2 md:items-center md:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-gold/80">
              {lang === "te" ? t.taglineTe : t.tagline}
            </p>
            <h1 className="font-display text-5xl font-semibold leading-tight text-cream md:text-6xl">
              {t.hero.title}
            </h1>
            <p className="mt-5 max-w-lg text-cream/70">{t.hero.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/book"
                className="rounded-full bg-gold px-8 py-3.5 text-center font-semibold text-ink transition-transform hover:scale-105"
              >
                {t.hero.cta}
              </Link>
              <span className="text-sm text-gold">{t.hero.price}</span>
            </div>
            <p className="mt-4 text-xs text-cream/50">{t.hero.trust}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="float-slow mx-auto w-full max-w-md"
          >
            <PalmSVG className="w-full drop-shadow-[0_0_40px_rgba(212,169,79,0.25)]" />
          </motion.div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="border-t border-gold/10 bg-ink2/60">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-4xl text-gold"
          >
            {t.about.title}
          </motion.h2>
          <p className="mt-5 max-w-3xl leading-relaxed text-cream/75">{t.about.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {t.about.points.map((p) => (
              <span
                key={p}
                className="rounded-full border border-gold/30 px-4 py-1.5 text-sm text-cream/80"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="font-display text-4xl text-gold">{t.services.title}</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.items.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-gold/15 bg-ink2/50 p-6 transition-colors hover:border-gold/40"
            >
              <div className="mb-3 h-1 w-10 rounded bg-gold" />
              <h3 className="font-display text-xl text-cream">{s.name}</h3>
              <p className="mt-2 text-sm text-cream/60">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="border-y border-gold/10 bg-ink2/60">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="font-display text-4xl text-gold">{t.how.title}</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {t.how.steps.map((s, i) => (
              <div key={s.title} className="relative">
                <span className="font-display text-6xl text-gold/25">{i + 1}</span>
                <h3 className="mt-2 font-display text-xl text-cream">{s.title}</h3>
                <p className="mt-2 text-sm text-cream/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="font-display text-4xl text-gold">{t.testimonials.title}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {t.testimonials.items.map((item) => (
            <figure
              key={item.name}
              className="rounded-2xl border border-gold/15 bg-ink2/50 p-6"
            >
              <blockquote className="text-sm leading-relaxed text-cream/75">
                “{item.text}”
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-gold">— {item.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-gold/10 bg-ink2/60">
        <div className="mx-auto max-w-3xl px-4 py-20">
          <h2 className="font-display text-4xl text-gold">{t.faq.title}</h2>
          <div className="mt-8 divide-y divide-gold/10">
            {t.faq.items.map((f, i) => (
              <div key={i}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between py-4 text-left font-medium text-cream"
                >
                  {f.q}
                  <span className="ml-4 text-gold">{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && (
                  <p className="pb-4 text-sm leading-relaxed text-cream/65">{f.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="font-display text-4xl text-cream">{t.hero.cta}</h2>
        <p className="mt-3 text-gold">{t.hero.price}</p>
        <Link
          href="/book"
          className="mt-8 inline-block rounded-full bg-gold px-10 py-4 font-semibold text-ink transition-transform hover:scale-105"
        >
          {t.hero.cta}
        </Link>
      </section>

      {/* sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-ink/90 p-3 backdrop-blur-md md:hidden">
        <Link
          href="/book"
          className="block rounded-full bg-gold py-3 text-center font-semibold text-ink"
        >
          {t.hero.cta} · ₹9
        </Link>
      </div>
    </main>
  );
}
