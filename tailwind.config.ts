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
        navy: {
          950: "#060e1f",
          900: "#0a162e",
          800: "#102142",
          700: "#19305c",
        },
        pinkcta: {
          400: "#ff85c0",
          500: "#f472b6",
          600: "#ec4899",
        },
      },
      fontFamily: {
        serif: ["'Fraunces'", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        "pink-glow": "0 8px 24px -4px rgba(244, 91, 91, 0.45)",
        "teal-glow": "0 8px 22px -4px rgba(13, 148, 136, 0.4)",
        "book-featured": "0 24px 38px -12px rgba(19, 34, 59, 0.35), 0 10px 18px -8px rgba(19, 34, 59, 0.22)",
        "book-side": "0 18px 28px -10px rgba(19, 34, 59, 0.28), 0 6px 12px -6px rgba(19, 34, 59, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
