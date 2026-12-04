import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { forest: "#164d3a", paper: "#f7f8f3" } } },
  plugins: [],
} satisfies Config;
