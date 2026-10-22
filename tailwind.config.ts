import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        namegame: {
          accent: "var(--namegame-accent)",
          "accent-dark": "var(--namegame-accent-dark)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
