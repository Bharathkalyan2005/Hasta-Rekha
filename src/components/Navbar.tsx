"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";

export default function Navbar() {
  const { t, lang, setLang } = useI18n();
  const pathname = usePathname();

  const links = [
    { href: "/#about", label: t.nav.about },
    { href: "/#services", label: t.nav.services },
    { href: "/#how", label: t.nav.how },
    { href: "/#faq", label: t.nav.faq },
    { href: "/my-bookings", label: t.nav.myBookings },
    { href: "/admin", label: t.nav.admin },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gold/10 bg-ink/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-semibold tracking-wide text-gold">
            {t.brand}
          </span>
          <span className="hidden font-telugu text-sm text-cream/60 sm:inline">హస్త రేఖ</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm transition-colors hover:text-gold ${
                pathname === l.href ? "text-gold" : "text-cream/70"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex overflow-hidden rounded-full border border-gold/30 text-xs">
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1.5 transition-colors ${
                lang === "en" ? "bg-gold text-ink" : "text-cream/70 hover:text-gold"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("te")}
              className={`px-3 py-1.5 font-telugu transition-colors ${
                lang === "te" ? "bg-gold text-ink" : "text-cream/70 hover:text-gold"
              }`}
            >
              తెలుగు
            </button>
          </div>
          <Link
            href="/book"
            className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink transition-transform hover:scale-105"
          >
            {t.nav.book}
          </Link>
        </div>
      </nav>
    </header>
  );
}
