/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          900: "#0a0325",
          800: "#150a3d",
          700: "#1e1060",
          600: "#2b1b85",
          500: "#4a2fb8",
        },
        neon: {
          pink: "#ff4ecd",
          purple: "#a855f7",
          blue: "#38bdf8",
          cyan: "#22d3ee",
          yellow: "#facc15",
          green: "#4ade80",
          orange: "#fb923c",
          red: "#f87171",
        },
      },
      fontFamily: {
        display: ["'Baloo 2'", "'Comic Sans MS'", "system-ui", "sans-serif"],
        body: ["'Nunito'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "neon-pink": "0 0 25px rgba(255,78,205,0.55)",
        "neon-blue": "0 0 25px rgba(56,189,248,0.55)",
        "neon-purple": "0 0 25px rgba(168,85,247,0.55)",
        "neon-yellow": "0 0 25px rgba(250,204,21,0.55)",
        "neon-green": "0 0 25px rgba(74,222,128,0.55)",
        pop: "0 10px 0 rgba(0,0,0,0.35)",
      },
      keyframes: {
        "float-slow": {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        "twinkle": {
          "0%,100%": { opacity: 0.3, transform: "scale(1)" },
          "50%": { opacity: 1, transform: "scale(1.2)" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.5)", opacity: 0 },
          "60%": { transform: "scale(1.1)", opacity: 1 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        "shake": {
          "0%,100%": { transform: "translateX(0)" },
          "20%,60%": { transform: "translateX(-8px)" },
          "40%,80%": { transform: "translateX(8px)" },
        },
        "glow": {
          "0%,100%": { filter: "drop-shadow(0 0 8px rgba(250,204,21,0.6))" },
          "50%": { filter: "drop-shadow(0 0 22px rgba(250,204,21,1))" },
        },
      },
      animation: {
        "float-slow": "float-slow 4s ease-in-out infinite",
        "twinkle": "twinkle 3s ease-in-out infinite",
        "pop-in": "pop-in 0.4s cubic-bezier(.2,1.4,.4,1)",
        "shake": "shake 0.5s ease-in-out",
        "glow": "glow 2s ease-in-out infinite",
      },
      backgroundImage: {
        "cosmic": "radial-gradient(ellipse at top, #2b1b85 0%, #150a3d 50%, #0a0325 100%)",
        "nebula": "radial-gradient(circle at 30% 20%, rgba(255,78,205,0.25), transparent 50%), radial-gradient(circle at 80% 70%, rgba(56,189,248,0.22), transparent 55%)",
      },
    },
  },
  plugins: [],
};
