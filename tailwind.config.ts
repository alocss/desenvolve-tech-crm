import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#221e1a", brand: "#815815", cream: "#f6f1ea" } } },
  plugins: []
} satisfies Config;
