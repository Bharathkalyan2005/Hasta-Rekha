import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F8F5E1",
        sand: "#EFE9CF",
        card: "#FFFDF2",
        line: "#E2D9B8",
        indigo: "#2A1B5C",
        body: "#4A4262",
        rani: "#C2185B",
        "rani-dark": "#9E1049",
        saffron: "#F29A1F",
        "saffron-text": "#B96A00",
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
