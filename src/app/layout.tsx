import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Noto_Serif_Telugu } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import ClerkProviderThemed from "@/components/ClerkProviderThemed";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const telugu = Noto_Serif_Telugu({ subsets: ["telugu", "latin"], variable: "--font-telugu" });

export const metadata: Metadata = {
  title: "Hasta Rekha — Your destiny, written in your hands",
  description:
    "Book a personal phone astrology consultation. Jathakam & palmistry readings in Telugu and English for just ₹9.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable} ${telugu.variable}`}
    >
      <body className="min-h-screen bg-paper font-sans text-mocha-deep antialiased">
        <LanguageProvider>
          <ClerkProviderThemed>
            <Navbar />
            {children}
            <Footer />
          </ClerkProviderThemed>
        </LanguageProvider>
      </body>
    </html>
  );
}
