/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class", // ✅ enables dark mode toggle
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",  // ✅ include Next.js pages
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
