"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { teIN } from "@clerk/localizations";
import { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

const appearance = {
  variables: {
    colorPrimary: "#7F011F",
    colorForeground: "#3A1B20",
    colorBackground: "#FBF5E4",
    colorInputBackground: "#FBF5E4",
    colorNeutral: "#3A1B20",
    borderRadius: "0.75rem",
    fontFamily: "Inter, sans-serif",
  },
  elements: {
    card: {
      boxShadow: "0 8px 30px rgba(127,1,31,0.08)",
      border: "1px solid #D9C9A0",
    },
    headerTitle: {
      color: "#7F011F",
      fontFamily: "'Cormorant Garamond', Georgia, serif",
    },
    headerSubtitle: { color: "#3A1B20" },
    formButtonPrimary: {
      background: "#7F011F",
      "&:hover": { background: "#5E0117" },
    },
    socialButtonsBlockButton: {
      border: "1px solid #D9C9A0",
      color: "#3A1B20",
    },
    footerActionLink: { color: "#7F011F" },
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
