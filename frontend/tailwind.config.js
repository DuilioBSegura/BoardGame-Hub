/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#1e40af",
          800: "#1e3a8a",
          900: "#172554",
          950: "#0b1938",
        },
        surface: {
          canvas: "#f5f8fc",
          subtle: "#edf3fa",
          card: "#ffffff",
          "dark-canvas": "#081020",
          "dark-subtle": "#0d182e",
          "dark-card": "#101d35",
          "dark-elevated": "#162645",
        },
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(15, 43, 91, 0.06), 0 1px 3px -1px rgba(15, 43, 91, 0.04)",
        card: "0 6px 24px -6px rgba(15, 43, 91, 0.08), 0 2px 6px -2px rgba(15, 43, 91, 0.04)",
        float: "0 16px 40px -12px rgba(15, 43, 91, 0.16), 0 4px 12px -4px rgba(15, 43, 91, 0.06)",
      },
      keyframes: {
        "sheet-up": {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "sheet-up": "sheet-up 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-in": "fade-in 0.18s ease-out",
      },
    },
  },
  plugins: [],
};
