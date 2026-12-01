/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        navy: {
          50: "#F0F4F8",
          100: "#D9E2EC",
          200: "#BCCCDC",
          600: "#243B53",
          700: "#1B365D",
          800: "#102A43",
          900: "#0B1F33",
        },
        teal: {
          50: "#F0FDFA",
          100: "#CCFBF1",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
        },
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(16, 42, 67, 0.08)",
        card: "0 4px 20px -4px rgba(15, 23, 42, 0.07)",
      },
    },
  },
  plugins: [],
};
