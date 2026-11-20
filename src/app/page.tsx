"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import HeroVisual from "@/components/HeroVisual";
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
          className="star absolute rounded-full bg-saffron"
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
      className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 opacity-[0.14]"
      aria-hidden
    >
      <circle cx="300" cy="300" r="290" fill="none" stroke="#F29A1F" strokeWidth="1" />
      <circle cx="300" cy="300" r="250" fill="none" stroke="#F29A1F" strokeWidth="0.6" strokeDasharray="4 8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = 300 + 250 * Math.cos(a);
        const y1 = 300 + 250 * Math.sin(a);
        const x2 = 300 + 290 * Math.cos(a);
        const y2 = 300 + 290 * Math.sin(a);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F29A1F" strokeWidth="1" />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 + 15) * Math.PI) / 180;
        const x = 300 + 270 * Math.cos(a);
        const y = 300 + 270 * Math.sin(a);
        return <circle key={i} cx={x} cy={y} r="4" fill="#F29A1F" />;
      })}
    </svg>
  );
}

function Ornament() {
  return (
    <div className="flex items-center justify-center gap-3 py-2" aria-hidden>
      <span className="h-px w-24 bg-saffron/60" />
      <svg viewBox="0 0 12 12" className="h-3 w-3 text-saffron-text">
        <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="currentColor" />
      </svg>
      <span className="h-px w-24 bg-saffron/60" />
    </div>
  );
}

export default function LandingPage() {
  const { t, lang } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="relative">
      {/* HERO */}
      <section className="relative overflow-hidden bg-ivory">
        <Stars />
        <ZodiacWheel />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-20 pt-16 md:grid-cols-2 md:items-center md:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-saffron-text">
              {lang === "te" ? t.taglineTe : t.tagline}
            </p>
            <h1 className="font-display text-5xl font-semibold leading-tight text-indigo md:text-6xl">
              {t.hero.title}
            </h1>
            <p className="mt-5 max-w-lg text-body">{t.hero.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/book"
                className="rounded-full bg-rani px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-rani-dark"
              >
                {t.hero.cta}
              </Link>
              <span className="text-sm text-saffron-text">{t.hero.price}</span>
            </div>
            <p className="mt-4 text-xs text-body/60">{t.hero.trust}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="float-slow mx-auto w-full max-w-md"
          >
            <HeroVisual />
          </motion.div>
        </div>
      </section>

      {/* ABOUT */}
      <Ornament />
      <section id="about" className="scroll-mt-24 bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-4xl text-indigo"
          >
            {t.about.title}
          </motion.h2>
          <span className="mt-3 block h-0.5 w-14 bg-saffron" aria-hidden />
          <p className="mt-5 max-w-3xl leading-relaxed text-body/75">{t.about.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {t.about.points.map((p) => (
              <span
                key={p}
                className="rounded-full border border-line/30 px-4 py-1.5 text-sm text-body/80"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <Ornament />
      <section id="services" className="scroll-mt-24 bg-ivory">
        <div className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="font-display text-4xl text-indigo">{t.services.title}</h2>
        <span className="mt-3 block h-0.5 w-14 bg-saffron" aria-hidden />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.items.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-line bg-card p-6 transition-colors hover:border-rani/50"
            >
              <div className="mb-3 h-1 w-10 rounded bg-rani" />
              <h3 className="font-display text-xl text-indigo">{s.name}</h3>
              <p className="mt-2 text-sm text-body/60">{s.desc}</p>
            </motion.div>
          ))}
        </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <Ornament />
      <section id="how" className="scroll-mt-24 bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="font-display text-4xl text-indigo">{t.how.title}</h2>
          <span className="mt-3 block h-0.5 w-14 bg-saffron" aria-hidden />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {t.how.steps.map((s, i) => (
              <div key={s.title} className="relative">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rani text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-display text-xl text-indigo">{s.title}</h3>
                <p className="mt-2 text-sm text-body/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Ornament />
      <section id="testimonials" className="scroll-mt-24 bg-ivory">
        <div className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="font-display text-4xl text-indigo">{t.testimonials.title}</h2>
        <span className="mt-3 block h-0.5 w-14 bg-saffron" aria-hidden />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {t.testimonials.items.map((item) => (
            <figure
              key={item.name}
              className="rounded-2xl border border-line border-l-4 border-l-rani bg-card p-6"
            >
              <blockquote className="text-sm leading-relaxed text-body/75">
                “{item.text}”
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-indigo">— {item.name}</figcaption>
            </figure>
          ))}
        </div>
        </div>
      </section>

      {/* FAQ */}
      <Ornament />
      <section id="faq" className="scroll-mt-24 bg-sand">
        <div className="mx-auto max-w-3xl px-4 py-20">
          <h2 className="font-display text-4xl text-indigo">{t.faq.title}</h2>
          <span className="mt-3 block h-0.5 w-14 bg-saffron" aria-hidden />
          <div className="mt-8 space-y-3">
            {t.faq.items.map((f, i) => (
              <div key={i} className="rounded-xl border border-line bg-card/70 px-4">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between py-4 text-left font-medium text-indigo"
                >
                  {f.q}
                  <span className="ml-4 text-rani">{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && (
                  <p className="pb-4 text-sm leading-relaxed text-body/65">{f.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <Ornament />
      <section className="bg-ivory">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="font-display text-4xl text-indigo">{t.hero.cta}</h2>
        <span className="mx-auto mt-3 block h-0.5 w-14 bg-saffron" aria-hidden />
        <p className="mt-3 text-saffron-text">{t.hero.price}</p>
        <Link
          href="/book"
          className="mt-8 inline-block rounded-full bg-rani px-6 py-3 font-semibold text-white transition-colors hover:bg-rani-dark"
        >
          {t.hero.cta}
        </Link>
        </div>
      </section>

      {/* sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/20 bg-ivory/90 p-3 backdrop-blur-md md:hidden">
        <Link
          href="/book"
          className="block rounded-full bg-rani py-3 text-center font-semibold text-white transition-colors hover:bg-rani-dark"
        >
          {t.hero.cta} · ₹9
        </Link>
      </div>
    </main>
  );
}
