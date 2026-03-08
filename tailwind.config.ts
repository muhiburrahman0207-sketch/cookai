import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          forest: "#1C3A2A",
          moss: "#3D6B4F",
          sage: "#7FA882",
          mint: "#E8F2EC",
          pale: "#F2F7F4",
        },
        semantic: {
          amber: "#E8A020",
          "amber-bg": "#FEF6E4",
          red: "#C0392B",
          "red-bg": "#FEF0EE",
          blue: "#2563EB",
          "blue-bg": "#EFF6FF",
        },
      },
      height: {
        "13": "3.25rem",
        "14": "3.5rem",
      },
    },
  },
  plugins: [],
};
export default config;
