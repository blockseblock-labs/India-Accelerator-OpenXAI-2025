import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // for convenience if you want to use class names
        neonBlue: "#00f7ff",
        neonPink: "#ff00ff",
        neonGreen: "#39ff14",
        bgDark: "#0a0a0f",
        textLight: "#e5e5e5",
      },
      boxShadow: {
        glass: "0 0 20px rgba(0, 247, 255, 0.15)",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};
export default config;