"use client";

import { useI18n } from "@/lib/i18n";

export default function LegalPage({
  titleKey,
  children,
}: {
  titleKey: "termsTitle" | "privacyTitle" | "refundTitle" | "contactTitle";
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl text-mocha">{t.legal[titleKey]}</h1>
      <p className="mt-2 text-xs text-mocha-deep/60">
        {t.legal.lastUpdated}: {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
      </p>
      <div className=" mt-8 space-y-4 text-sm leading-relaxed text-mocha-deep/75 [&_h2]:font-display [&_h2]:text-xl [&_h2]:text-mocha [&_h2]:mt-6">
        {children}
      </div>
    </main>
  );
}
