import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07111f",
        navy: "#0b1f39",
        midnight: "#030712",
        gold: "#c9a24a",
        line: "rgba(201, 162, 74, 0.18)"
      },
      boxShadow: {
        panel: "0 20px 60px rgba(0, 0, 0, 0.35)",
        glow: "0 0 0 1px rgba(201, 162, 74, 0.22), 0 20px 60px rgba(0, 0, 0, 0.28)"
      }
    }
  },
  plugins: []
};

export default config;
