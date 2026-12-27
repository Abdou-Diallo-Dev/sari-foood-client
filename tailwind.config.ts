import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        "ink-soft": "rgb(var(--ink-soft) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        orange: "rgb(var(--orange) / <alpha-value>)",
        "orange-light": "rgb(var(--orange-light) / <alpha-value>)",
        green: "rgb(var(--green) / <alpha-value>)",
        gold: "rgb(var(--gold) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-outfit)", "ui-rounded", "system-ui", "sans-serif"],
        body: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "24px",
      },
      boxShadow: {
        warm: "0 10px 30px -8px rgba(255, 107, 0, 0.10), 0 4px 12px -4px rgba(28, 25, 23, 0.04)",
        "warm-lg": "0 20px 40px -12px rgba(255, 107, 0, 0.16), 0 8px 20px -6px rgba(28, 25, 23, 0.06)",
        glow: "0 10px 25px -5px rgba(255, 107, 0, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
