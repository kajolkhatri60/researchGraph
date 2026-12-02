import type { Config } from "tailwindcss";

/**
 * Tailwind configuration for ResearchGraph.
 *
 * All color and radius utilities reference CSS custom properties defined in
 * `src/styles/tokens.css`. Because the tokens are overridden at the
 * `[data-theme="dark"]` selector level, light/dark switching happens
 * automatically without any extra Tailwind variant — the `var()` values just
 * resolve to whatever the active token value is.
 *
 * Requirements: 2.4
 */
const config: Config = {
  // ── Content paths ──────────────────────────────────────────────────────
  content: ["./index.html", "./src/**/*.{ts,tsx}"],

  // ── Dark-mode strategy ─────────────────────────────────────────────────
  // Uses [data-theme="dark"] on <html> (set by the inline theme script in
  // index.html) rather than the default .dark class strategy.
  darkMode: ["selector", '[data-theme="dark"]'],

  theme: {
    extend: {
      // ── Colors ──────────────────────────────────────────────────────────
      // All values point at CSS custom properties so they automatically
      // respect the active theme without duplicating values here.
      colors: {
        // Surface tokens
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",

        // Border token (also usable as `border-border`)
        border: "var(--border)",

        // Text tokens
        text: {
          DEFAULT: "var(--text)",
          muted: "var(--text-muted)",
          accent: "var(--accent)",
          "status-success": "var(--status-success)",
          "status-warning": "var(--status-warning)",
          "status-danger": "var(--status-danger)",
        },

        // Accent (bg-accent, text-accent)
        accent: "var(--accent)",

        // Status tokens for backgrounds
        status: {
          success: "var(--status-success)",
          warning: "var(--status-warning)",
          danger: "var(--status-danger)",
        },
      },

      // ── Border radius ────────────────────────────────────────────────────
      // Maps to the shape tokens from tokens.css:
      //   rounded-control → 6 px   (inputs, buttons)
      //   rounded-card    → 10 px  (cards)
      //   rounded-panel   → 14 px  (panels, drawers)
      borderRadius: {
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        panel: "var(--radius-panel)",
      },
    },
  },

  plugins: [],
};

export default config;
