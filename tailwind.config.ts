import type { Config } from "tailwindcss";

const config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      sm: "40rem",
      md: "48rem",
      lg: "64rem",
      xl: "80rem",
      "2xl": "96rem",
    },
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554",
        },
        navy: {
          800: "#102a4c",
          900: "#0b1f3a",
          950: "#071426",
        },
        cyan: {
          50: "#ecfeff",
          100: "#cffafe",
          200: "#a5f3fc",
          300: "#67e8f9",
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
          700: "#0e7490",
          800: "#155e75",
          900: "#164e63",
        },
        surface: {
          DEFAULT: "#f8fafc",
          raised: "#ffffff",
          inverse: "#0b1f3a",
        },
        content: {
          primary: "#0f172a",
          secondary: "#475569",
          muted: "#64748b",
          inverse: "#f8fafc",
        },
        success: {
          50: "#f0fdf4",
          100: "#dcfce7",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
        },
        warning: {
          50: "#fffbeb",
          100: "#fef3c7",
          600: "#d97706",
          700: "#b45309",
        },
        danger: {
          50: "#fef2f2",
          100: "#fee2e2",
          600: "#dc2626",
          700: "#b91c1c",
          800: "#991b1b",
        },
      },
      spacing: {
        4.5: "1.125rem",
        18: "4.5rem",
        22: "5.5rem",
        30: "7.5rem",
      },
      borderRadius: {
        xs: "0.25rem",
        DEFAULT: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
        xl: "1.5rem",
        "2xl": "2rem",
      },
      boxShadow: {
        xs: "0 1px 2px rgb(15 23 42 / 0.05)",
        soft: "0 10px 40px -16px rgb(15 23 42 / 0.18)",
        brand: "0 18px 50px -20px rgb(37 99 235 / 0.5)",
        glow: "0 0 40px rgb(6 182 212 / 0.18)",
        inset: "inset 0 1px 0 rgb(255 255 255 / 0.08)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
        display: [
          '"Plus Jakarta Sans"',
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        mono: ["ui-monospace", '"SFMono-Regular"', "Consolas", "monospace"],
      },
      maxWidth: {
        content: "75rem",
        reading: "46rem",
      },
      transitionDuration: {
        250: "250ms",
      },
      lineHeight: {
        snug: "1.2",
        relaxed: "1.7",
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
