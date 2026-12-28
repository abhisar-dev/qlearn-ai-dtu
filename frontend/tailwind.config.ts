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
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-space)", "Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        studio: {
          bg: "#0b0b10",
          surface: "#13131b",
          elevated: "#1b1b26",
          border: "#272736",
          emerald: "#10b981",
          amber: "#f59e0b",
          orchid: "#c084fc",
        },
        quantum: {
          bg: "#0b0b10",
          surface: "#13131b",
          card: "#181822",
          border: "#272736",
          cyan: "#10b981",
          indigo: "#c084fc",
          violet: "#f59e0b",
        },
      },
    },
  },
  plugins: [],
};
export default config;
