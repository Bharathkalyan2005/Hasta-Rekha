"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { teIN } from "@clerk/localizations";
import { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

const appearance = {
  variables: {
    colorPrimary: "#5B4632",
    colorForeground: "#3B2C1F",
    colorBackground: "#FFFBF0",
    colorInputBackground: "#FFFBF0",
    colorNeutral: "#3B2C1F",
    borderRadius: "0.75rem",
    fontFamily: "Inter, sans-serif",
  },
  elements: {
    card: {
      boxShadow: "0 8px 30px rgba(59,44,31,0.08)",
      border: "1px solid #E6D3A6",
    },
    headerTitle: {
      color: "#5B4632",
      fontFamily: "'Cormorant Garamond', Georgia, serif",
    },
    headerSubtitle: { color: "#3B2C1F" },
    formButtonPrimary: {
      background: "#5B4632",
      "&:hover": { background: "#3B2C1F" },
    },
    socialButtonsBlockButton: {
      border: "1px solid #E6D3A6",
      color: "#3B2C1F",
    },
    footerActionLink: { color: "#5B4632" },
  },
};

export default function ClerkProviderThemed({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  return (
    <ClerkProvider
      appearance={appearance}
      localization={lang === "te" ? teIN : undefined}
    >
      {children}
    </ClerkProvider>
  );
}
