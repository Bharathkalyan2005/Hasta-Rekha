"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";
import { useI18n } from "@/lib/i18n";
import type { DevRole } from "@/lib/dev-auth";

export default function NavbarClient({
  isAdmin,
  devRole = null,
}: {
  isAdmin: boolean;
  devRole?: DevRole | null;
}) {
  const { t, lang, setLang } = useI18n();
  const pathname = usePathname();

  const devSignOut = async () => {
    await fetch("/api/dev-login", { method: "DELETE" });
    window.location.href = "/";
  };

  const links = [
    { href: "/#about", label: t.nav.about },
    { href: "/#services", label: t.nav.services },
    { href: "/#how", label: t.nav.how },
    { href: "/#faq", label: t.nav.faq },
    { href: "/my-bookings", label: t.nav.myBookings, signedInOnly: true },
    { href: "/admin", label: t.nav.admin, adminOnly: true },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-semibold tracking-wide text-mocha">
            {t.brand}
          </span>
          <span className="hidden font-telugu text-sm text-mocha-deep/60 sm:inline">హస్త రేఖ</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => {
            if (l.signedInOnly) {
              const linkEl = (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm transition-colors hover:text-mocha ${
                    pathname === l.href ? "text-mocha" : "text-mocha-deep"
                  }`}
                >
                  {l.label}
                </Link>
              );
              return devRole ? linkEl : <Show key={l.href} when="signed-in">{linkEl}</Show>;
            }
            if (l.adminOnly) {
              if (!isAdmin) return null;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm transition-colors hover:text-mocha ${
                    pathname === l.href ? "text-mocha" : "text-mocha-deep"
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
                className={`text-sm transition-colors hover:text-mocha ${
                  pathname === l.href ? "text-mocha" : "text-mocha-deep"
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
                lang === "en" ? "bg-mocha text-champagne" : "text-mocha-deep/70 hover:text-mocha"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("te")}
              className={`px-3 py-1.5 font-telugu transition-colors ${
                lang === "te" ? "bg-mocha text-champagne" : "text-mocha-deep/70 hover:text-mocha"
              }`}
            >
              తెలుగు
            </button>
          </div>
          {devRole ? (
            <button
              type="button"
              onClick={devSignOut}
              className="rounded-full border border-line/50 px-4 py-2 text-sm font-semibold text-mocha-deep transition-colors hover:border-mocha/50 hover:text-mocha"
            >
              Sign out ({devRole})
            </button>
          ) : (
            <>
              <Show when="signed-out">
                <Link
                  href="/sign-in"
                  className="rounded-full border border-line/50 px-4 py-2 text-sm font-semibold text-mocha-deep transition-colors hover:border-mocha/50 hover:text-mocha"
                >
                  {t.nav.signIn}
                </Link>
              </Show>
              <Show when="signed-in">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-9 w-9",
                    },
                  }}
                />
              </Show>
            </>
          )}
          <Link
            href="/book"
            className="rounded-full bg-mocha px-4 py-2 text-sm font-semibold text-champagne transition-colors hover:bg-mocha-deep"
          >
            {t.nav.book}
          </Link>
        </div>
      </nav>
    </header>
  );
}
