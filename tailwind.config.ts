import type { Config } from "tailwindcss";

// Palette defined once as CSS variables (globals.css) and exposed here as
// Tailwind colors. Channels are space-separated RGB so opacity modifiers
// (e.g. bg-wine/10) keep working. Do not hardcode hex colors in components.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        sand: "rgb(var(--sand) / <alpha-value>)",
        "sand-deep": "rgb(var(--sand-deep) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        wine: "rgb(var(--wine) / <alpha-value>)",
        "wine-dark": "rgb(var(--wine-dark) / <alpha-value>)",
        "wine-glow": "rgb(var(--wine-glow) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        rose: "rgb(var(--rose) / <alpha-value>)",
        gold: "rgb(var(--gold) / <alpha-value>)",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "var(--font-telugu)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        telugu: ["var(--font-telugu)", "var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
