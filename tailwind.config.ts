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
        vida: {
          deep: "#00513C",
          base: "#026C4B",
          accent: "#2FB668",
          dark: "#003828",
          white: "#FFFFFF",
          grey: "#E5E7EB",
          black: "#000000",
          line: "#1A7A5E",
          muted: "#7FABA0",
          salmon: "#F5C6CB",
        },
      },
      fontFamily: {
        poppins: ["var(--font-poppins)", "Poppins", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
