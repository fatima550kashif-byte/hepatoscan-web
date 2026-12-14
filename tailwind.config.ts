import type { Config } from "tailwindcss";

/**
 * HepatoScan bright editorial palette.
 * pristine  #F2E8DA  main page background canvas
 * garden    #1F5129  Formal Garden emerald/forest green for brand typography, headings, icons & borders
 * plumeria  #FB90A2  Plumeria vibrant coral-pink for primary CTAs, highlights & accents
 * raspberry #A61E58  Raspberry for interactive Line Ripple strokes & deep active highlights
 * surface   #FAF5EE  clean warm surface paired with pure #FFFFFF
 * line      rgba(31, 81, 41, 0.14)  subtle 1px architectural borders
 * crimson   #D9385A  tumor / high-urgency alerts
 * healthy   #16803C  healthy / normal status
 * ink       #18241C  high-contrast readable body typography
 */
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        pristine: "#F2E8DA",
        surface: "#FAF5EE",
        line: "rgba(31, 81, 41, 0.14)",
        garden: { DEFAULT: "#1F5129", dark: "#163C1E", soft: "#E6F3EA" },
        plumeria: { DEFAULT: "#FB90A2", dark: "#EC6E85", soft: "#FEECEF" },
        raspberry: { DEFAULT: "#A61E58", dark: "#861646", soft: "#FCEBF2" },
        crimson: { DEFAULT: "#D9385A", dark: "#B72847", soft: "#FDECEF" },
        healthy: { DEFAULT: "#16803C", soft: "#E4F6EA" },
        ink: "#18281C",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      // Tip 9: Every interactive timing token stays under 400ms.
      transitionDuration: {
        fast: "160ms",
        base: "240ms",
        reveal: "380ms",
      },
      boxShadow: {
        card: "0 1px 0 rgba(31,81,41,0.04), 0 14px 34px -22px rgba(31,81,41,0.18)",
        lift: "0 18px 42px -18px rgba(166,30,88,0.28)",
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(0.6)", opacity: "0.55" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        pageIn: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        scanSweep: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        gentleFloat: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "pulse-ring": "pulseRing 380ms ease-out forwards",
        "page-in": "pageIn 340ms cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 1.2s linear infinite",
        "scan-sweep": "scanSweep 1.6s ease-in-out infinite alternate",
        "gentle-float": "gentleFloat 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
