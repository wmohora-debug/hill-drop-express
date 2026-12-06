import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          bg: "#F8FAFC",
          card: "#FFFFFF",
          border: "#E2E8F0",
        },
        ink: {
          DEFAULT: "#0F172A",
          muted: "#475569",
        },
        emeraldBrand: {
          DEFAULT: "#059669",
          dark: "#047857",
          light: "#ECFDF5",
        },
        amberBrand: {
          DEFAULT: "#D97706",
          dark: "#B45309",
          light: "#FFFBEB",
        },
      },
    },
  },
  plugins: [],
};

export default config;
