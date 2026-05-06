/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        asphalt: "#090909",
        court: "#151515",
        gold: "#f6c343",
        ember: "#d97706",
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(246, 195, 67, 0.2), 0 14px 40px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};
