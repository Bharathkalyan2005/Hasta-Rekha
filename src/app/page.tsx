"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import HeroVisual from "@/components/HeroVisual";
import { useI18n } from "@/lib/i18n";

function Ornament() {
  return (
    <div className="flex items-center justify-center gap-3 py-2" aria-hidden>
      <span className="h-px w-24 bg-amber/60" />
      <svg viewBox="0 0 12 12" className="h-3 w-3 text-amber">
        <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="currentColor" />
      </svg>
      <span className="h-px w-24 bg-amber/60" />
    </div>
  );
}

export default function LandingPage() {
  const { t, lang } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="relative">
      {/* HERO */}
      <section className="relative overflow-hidden bg-mocha-deep">
        <div className="mx-auto flex min-h-[85vh] max-w-6xl items-center px-6 pb-16 pt-28 md:px-8 md:pb-24 md:pt-32">
          <div className="grid w-full items-center gap-12 md:grid-cols-[55fr_45fr]">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <p className="text-[13px] uppercase tracking-[0.18em] text-champagne/75">
                {lang === "te" ? t.taglineTe : t.tagline}
              </p>
              {/* small amber divider ornament */}
              <div className="mt-3 flex items-center gap-2.5" aria-hidden>
                <span className="h-px w-10 bg-amber/70" />
                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-amber-light">
                  <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="currentColor" />
                </svg>
                <span className="h-px w-10 bg-amber/70" />
              </div>
              <h1 className="mt-5 font-display text-[clamp(40px,5.5vw,72px)] font-semibold leading-[1.05] text-champagne">
                {t.hero.title}
              </h1>
              <p className="mt-5 max-w-[34rem] text-lg text-champagne/85">{t.hero.subtitle}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/book"
                  className="rounded-full bg-champagne px-7 py-3.5 text-center font-semibold text-mocha-deep transition-all hover:brightness-110"
                >
                  {t.hero.cta}
                </Link>
                <span className="text-sm text-amber-light">{t.hero.price}</span>
              </div>
              <p className="mt-4 text-xs text-champagne/60">{t.hero.trust}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="mx-auto w-[78vw] max-w-[360px] md:w-full md:max-w-[480px]"
            >
              <HeroVisual />
            </motion.div>
          </div>
        </div>
        {/* curved divider into the paper section */}
        <div aria-hidden className="text-paper">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-14 w-full md:h-20">
            <path d="M0 80 C360 0 1080 0 1440 80 L1440 80 L0 80 Z" fill="currentColor" />
          </svg>
        </div>
      </section>

      {/* ABOUT */}
      <Ornament />
      <section id="about" className="scroll-mt-24 bg-champagne">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-4xl text-mocha"
          >
            {t.about.title}
          </motion.h2>
          <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
          <p className="mt-5 max-w-3xl leading-relaxed text-mocha-deep/75">{t.about.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {t.about.points.map((p) => (
              <span
                key={p}
                className="rounded-full border border-line/30 px-4 py-1.5 text-sm text-mocha-deep/80"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <Ornament />
      <section id="services" className="scroll-mt-24 bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <h2 className="font-display text-4xl text-mocha">{t.services.title}</h2>
        <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.items.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-line bg-card p-6 transition-colors hover:border-mocha/50"
            >
              <div className="mb-3 h-1 w-10 rounded bg-mocha" />
              <h3 className="font-display text-xl text-mocha">{s.name}</h3>
              <p className="mt-2 text-sm text-mocha-deep/60">{s.desc}</p>
            </motion.div>
          ))}
        </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <Ornament />
      <section id="how" className="scroll-mt-24 bg-champagne">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="font-display text-4xl text-mocha">{t.how.title}</h2>
          <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {t.how.steps.map((s, i) => (
              <div key={s.title} className="relative">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mocha text-sm font-semibold text-champagne">
                  {i + 1}
                </span>
                <h3 className="mt-3 font-display text-xl text-mocha">{s.title}</h3>
                <p className="mt-2 text-sm text-mocha-deep/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Ornament />
      <section id="testimonials" className="scroll-mt-24 bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <h2 className="font-display text-4xl text-mocha">{t.testimonials.title}</h2>
        <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {t.testimonials.items.map((item) => (
            <figure
              key={item.name}
              className="rounded-2xl border border-line border-l-4 border-l-mocha bg-card p-6"
            >
              <blockquote className="text-sm leading-relaxed text-mocha-deep/75">
                “{item.text}”
              </blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-amber-text">— {item.name}</figcaption>
            </figure>
          ))}
        </div>
        </div>
      </section>

      {/* FAQ */}
      <Ornament />
      <section id="faq" className="scroll-mt-24 bg-champagne">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-24">
          <h2 className="font-display text-4xl text-mocha">{t.faq.title}</h2>
          <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
          <div className="mt-8 space-y-3">
            {t.faq.items.map((f, i) => (
              <div key={i} className="rounded-xl border border-line bg-card/70 px-4">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between py-4 text-left font-medium text-mocha"
                >
                  {f.q}
                  <span className="ml-4 text-mocha">{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && (
                  <p className="pb-4 text-sm leading-relaxed text-mocha-deep/65">{f.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <Ornament />
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24 text-center">
        <h2 className="font-display text-4xl text-mocha">{t.hero.cta}</h2>
        <span className="mx-auto mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
        <p className="mt-3 text-mocha">{t.hero.price}</p>
        <Link
          href="/book"
          className="mt-8 inline-block rounded-full bg-mocha px-6 py-3 font-semibold text-champagne transition-colors hover:bg-mocha-deep"
        >
          {t.hero.cta}
        </Link>
        </div>
      </section>

      {/* sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/20 bg-paper/90 p-3 backdrop-blur-md md:hidden">
        <Link
          href="/book"
          className="block rounded-full bg-mocha py-3 text-center font-semibold text-champagne transition-colors hover:bg-mocha-deep"
        >
          {t.hero.cta} · ₹9
        </Link>
      </div>
    </main>
  );
}
