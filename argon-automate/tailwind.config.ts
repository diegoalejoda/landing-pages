import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#050506",
        surface: "#0E0E11",
        panel: "#16161A",
        raised: "#1C1C21",
        argon: {
          DEFAULT: "#FF2D2D",
          bright: "#FF4747",
          deep: "#B01010",
          glow: "#7A0E0E",
        },
        ink: "#F4F4F6",
        muted: "#7C7C85",
        faint: "#4A4A52",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        shell: "1240px",
      },
      letterSpacing: {
        label: "0.28em",
      },
    },
  },
  plugins: [],
};

export default config;
