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
        title: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#065F46",
          hover: "#047857",
          soft: "#ECFDF5",
        },
        "vibrant-emerald": "#10B981",
        amber: {
          DEFAULT: "#D97706",
          soft: "#FEF3C7",
        },
        "on-amber-soft": "#92400E",
        "surface-muted": "#F1F5F9",
        "text-secondary": "#475569",
        "text-muted": "#64748B",
        "footer-bg": "#0F172A",
        "footer-muted": "#94A3B8",
        "success-soft": "#D1FAE5",
        "info-soft": "#DBEAFE",
        "on-info-soft": "#1E40AF",
      },
      maxWidth: {
        container: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
