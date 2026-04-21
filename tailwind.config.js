/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f6f9fc",
          100: "#e9eff5",
          200: "#d4dfeb",
          300: "#a7bdd7",
          400: "#7090bf",
          500: "#486b9f",
          600: "#39547f",
          700: "#2f4466",
          800: "#283953",
          900: "#1f2c40"
        },
        accent: {
          400: "#f6a11b",
          500: "#ea8c00",
          600: "#c97100"
        }
      },
      boxShadow: {
        card: "0 24px 50px rgba(15, 23, 42, 0.16)"
      },
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui"]
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(148,163,184,0.18) 1px, transparent 0)"
      }
    }
  },
  plugins: []
};
