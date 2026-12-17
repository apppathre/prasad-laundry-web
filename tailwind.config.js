/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--sw-bg) / <alpha-value>)",
        foreground: "rgb(var(--sw-fg) / <alpha-value>)",
        card: "rgb(var(--sw-card) / <alpha-value>)",
        muted: "rgb(var(--sw-muted) / <alpha-value>)",
        border: "rgb(var(--sw-border) / <alpha-value>)",
        nav: "rgb(var(--sw-nav) / <alpha-value>)",
        "nav-elevated": "rgb(var(--sw-nav-elevated) / <alpha-value>)",
        navy: {
          DEFAULT: "#0b1f3a",
          soft: "#16345c",
        },
        copper: {
          DEFAULT: "#d4732c",
          dark: "#b85f24",
        },
        water: "#7ec8e3",
        success: "#0f766e",
        danger: "#c53030",
      },
      fontFamily: {
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Outfit"', '"DM Sans"', "ui-sans-serif", "sans-serif"],
      },
      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.1rem",
        pill: "1.85rem",
      },
      boxShadow: {
        soft: "0 8px 28px rgba(11, 31, 58, 0.08)",
        float: "0 10px 36px rgba(11, 31, 58, 0.14), 0 2px 8px rgba(11, 31, 58, 0.06)",
        "float-lg": "0 16px 48px rgba(11, 31, 58, 0.2), 0 4px 12px rgba(11, 31, 58, 0.08)",
        drawer: "8px 0 40px rgba(0, 0, 0, 0.35)",
      },
      transitionDuration: {
        nav: "180ms",
      },
    },
  },
  plugins: [],
};
