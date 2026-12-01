/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fef7ee",
          100: "#fdecd7",
          200: "#fad5ae",
          500: "#ea7317",
          600: "#db5a0d",
          700: "#b5420d",
          900: "#742c11",
        },
      },
    },
  },
  plugins: [],
};
