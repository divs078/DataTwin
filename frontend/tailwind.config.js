/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17130f",
        muted: "#5f5853",
        rule: "#d9d4d0",
        blush: "#f8cfd5",
        google: "#1d3fbb",
        tiktok: "#d3302a",
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk Variable"', "Helvetica Neue", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
}
