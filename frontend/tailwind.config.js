/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Tonos crema, chocolate y dorado suave - pastelería artesanal
        crema: {
          50: "#fffbf7",
          100: "#fdfaf5",
          200: "#f7efe3",
          300: "#efe3cd",
          400: "#e4d3b2",
          500: "#d9c39e",
        },
        chocolate: {
          50: "#fbf4ef",
          100: "#f1e3d8",
          200: "#e9ccbd",
          300: "#dfb399",
          400: "#d49875",
          500: "#c97d56",
          600: "#9a4d34",
          700: "#7c3d2a",
          800: "#5e2e20",
          900: "#3f1f14",
        },
        dorado: {
          100: "#fef3c7",
          200: "#fde047",
          300: "#facc15",
          400: "#eab308",
          500: "#ca8a04",
          600: "#a16207",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Playfair Display", "Georgia", "serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        "soft": "0 4px 20px -4px rgba(74, 44, 26, 0.08)",
        "card": "0 10px 40px -10px rgba(74, 44, 26, 0.12)",
        "gold": "0 0 20px -4px rgba(202, 138, 4, 0.35)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-slight": "bounce 2s infinite",
      },
    },
  },
  plugins: [],
};
