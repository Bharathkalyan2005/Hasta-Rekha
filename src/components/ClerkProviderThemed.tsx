"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { teIN } from "@clerk/localizations";
import { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

const appearance = {
  variables: {
    colorPrimary: "#C2185B",
    colorForeground: "#2A1B5C",
    colorBackground: "#FFFDF2",
    colorInputBackground: "#FFFDF2",
    colorNeutral: "#4A4262",
    borderRadius: "0.75rem",
    fontFamily: "Inter, sans-serif",
  },
  elements: {
    card: {
      boxShadow: "0 8px 30px rgba(42,27,92,0.08)",
      border: "1px solid #E2D9B8",
    },
    headerTitle: {
      color: "#2A1B5C",
      fontFamily: "'Cormorant Garamond', Georgia, serif",
    },
    headerSubtitle: { color: "#4A4262" },
    formButtonPrimary: {
      background: "#C2185B",
      "&:hover": { background: "#9E1049" },
    },
    socialButtonsBlockButton: {
      border: "1px solid #E2D9B8",
      color: "#2A1B5C",
    },
    footerActionLink: { color: "#C2185B" },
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
