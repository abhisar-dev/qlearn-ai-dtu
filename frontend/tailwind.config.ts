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
        quantum: {
          bg: "#060b19",
          surface: "#0d152c",
          card: "#111c3a",
          border: "#1f2e57",
          cyan: "#22d3ee",
          indigo: "#6366f1",
          violet: "#8b5cf6",
        },
      },
    },
  },
  plugins: [],
};
export default config;
