import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        label: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        headline: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        title: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#065F46",
          hover: "#047857",
          soft: "#ECFDF5",
        },
        "on-primary": "#FFFFFF",
        "on-primary-soft": "#065F46",
        "vibrant-emerald": "#10B981",
        amber: {
          DEFAULT: "#D97706",
          soft: "#FEF3C7",
        },
        "on-amber": "#0F172A",
        "on-amber-soft": "#92400E",
        background: "#F8FAFC",
        "on-background": "#0F172A",
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F1F5F9",
        },
        "on-surface": "#0F172A",
        "on-surface-muted": "#475569",
        "text-secondary": "#475569",
        "text-muted": "#64748B",
        border: "#E2E8F0",
        "footer-bg": "#0F172A",
        "on-footer-bg": "#F8FAFC",
        "footer-muted": "#94A3B8",
        success: {
          DEFAULT: "#10B981",
          soft: "#D1FAE5",
        },
        "on-success-soft": "#065F46",
        warning: {
          DEFAULT: "#F59E0B",
          soft: "#FEF3C7",
        },
        "on-warning-soft": "#92400E",
        info: {
          DEFAULT: "#3B82F6",
          soft: "#DBEAFE",
        },
        "on-info-soft": "#1E40AF",
      },
      maxWidth: {
        container: "1280px",
      },
      transitionDuration: {
        "state-change": "150ms",
        "card-hover": "200ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "card-hover": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
