"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-line bg-sand-deep">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="font-display text-xl text-wine">{t.brand}</span>
          <p className="max-w-xl text-xs text-ink/65">{t.disclaimer}</p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-ink/70">
            <Link href="/terms" className="hover:text-wine">{t.footer.links.terms}</Link>
            <Link href="/privacy" className="hover:text-wine">{t.footer.links.privacy}</Link>
            <Link href="/refund-policy" className="hover:text-wine">{t.footer.links.refund}</Link>
            <Link href="/contact" className="hover:text-wine">{t.footer.links.contact}</Link>
          </div>
          <p className="text-xs text-ink/60">
            © {new Date().getFullYear()} {t.brand}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
