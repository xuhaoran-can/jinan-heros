/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1a0a0a",
          light: "#2d1212",
          dark: "#0f0505",
        },
        vermilion: {
          DEFAULT: "#c41e3a",
          light: "#e63950",
          dark: "#9a1830",
        },
        gold: {
          DEFAULT: "#d4a853",
          light: "#f0cc6e",
          dark: "#b8922e",
        },
        crimson: {
          DEFAULT: "#5c0a1a",
          light: "#7a1428",
          dark: "#3d0712",
        },
        paper: {
          DEFAULT: "#f5efe0",
          dark: "#e8dcc8",
        },
        slate: {
          DEFAULT: "#a09080",
          light: "#b8a898",
          dark: "#786858",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "serif"],
        sans: ['"Noto Sans SC"', "sans-serif"],
      },
      transitionDuration: {
        '1500': '1500ms',
      },
      animation: {
        "breathe": "breathe 3s ease-in-out infinite",
        "fade-in": "fadeIn 1s ease-out forwards",
        "fade-in-up": "fadeInUp 0.8s ease-out forwards",
        "float": "float 6s ease-in-out infinite",
        "particle": "particle 10s linear infinite",
        "typewriter": "typewriter 2s steps(12) forwards",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { opacity: "0.6", boxShadow: "0 0 20px rgba(196, 30, 58, 0.3)" },
          "50%": { opacity: "1", boxShadow: "0 0 40px rgba(196, 30, 58, 0.6)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(30px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        particle: {
          "0%": { transform: "translateY(0) translateX(0)", opacity: "0" },
          "10%": { opacity: "0.6" },
          "90%": { opacity: "0.4" },
          "100%": { transform: "translateY(-100vh) translateX(50px)", opacity: "0" },
        },
        typewriter: {
          from: { width: "0" },
          to: { width: "100%" },
        },
      },
    },
  },
  plugins: [],
};
