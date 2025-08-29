/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: "#a78bfa", // lavender
          DEFAULT: "#7c3aed", // purple
          dark: "#4c1d95", // deep violet
        },
        secondary: {
          light: "#fcd34d", // yellow
          DEFAULT: "#f59e0b", // amber
          dark: "#b45309", // golden brown
        },
        accent: {
          pink: "#ec4899",
          blue: "#3b82f6",
          teal: "#14b8a6",
        },
      },
      backgroundImage: {
        "gradient-main":
          "linear-gradient(135deg, #7c3aed 0%, #3b82f6 50%, #14b8a6 100%)",
      },
    },
  },
  plugins: [],
};

