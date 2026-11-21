"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { useI18n } from "@/lib/i18n";

export default function NavbarClient({ isAdmin }: { isAdmin: boolean }) {
  const { t, lang, setLang } = useI18n();
  const pathname = usePathname();

  const links = [
    { href: "/#about", label: t.nav.about },
    { href: "/#services", label: t.nav.services },
    { href: "/#how", label: t.nav.how },
    { href: "/#faq", label: t.nav.faq },
    { href: "/my-bookings", label: t.nav.myBookings, signedInOnly: true },
    { href: "/admin", label: t.nav.admin, adminOnly: true },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ivory">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-semibold tracking-wide text-rani">
            {t.brand}
          </span>
          <span className="hidden font-telugu text-sm text-body/60 sm:inline">హస్త రేఖ</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => {
            if (l.signedInOnly) {
              return (
                <SignedIn key={l.href}>
                  <Link
                    href={l.href}
                    className={`text-sm transition-colors hover:text-indigo ${
                      pathname === l.href ? "text-indigo" : "text-body"
                    }`}
                  >
                    {l.label}
                  </Link>
                </SignedIn>
              );
            }
            if (l.adminOnly) {
              if (!isAdmin) return null;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm transition-colors hover:text-indigo ${
                    pathname === l.href ? "text-indigo" : "text-body"
                  }`}
                >
                  {l.label}
                </Link>
              );
            }
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`text-sm transition-colors hover:text-indigo ${
                  pathname === l.href ? "text-indigo" : "text-body"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex overflow-hidden rounded-full border border-line/30 text-xs">
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1.5 transition-colors ${
                lang === "en" ? "bg-indigo text-ivory" : "text-body/70 hover:text-indigo"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("te")}
              className={`px-3 py-1.5 font-telugu transition-colors ${
                lang === "te" ? "bg-indigo text-ivory" : "text-body/70 hover:text-indigo"
              }`}
            >
              తెలుగు
            </button>
          </div>
          <SignedOut>
            <Link
              href="/sign-in"
              className="rounded-full border border-line/50 px-4 py-2 text-sm font-semibold text-body transition-colors hover:border-rani/50 hover:text-rani"
            >
              {t.nav.signIn}
            </Link>
          </SignedOut>
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9",
                },
              }}
            />
          </SignedIn>
          <Link
            href="/book"
            className="rounded-full bg-rani px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rani-dark"
          >
            {t.nav.book}
          </Link>
        </div>
      </nav>
    </header>
  );
}
