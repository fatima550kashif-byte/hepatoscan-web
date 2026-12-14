import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import ClinicalGlyphRail from "@/components/ClinicalGlyphRail";
import Footer from "@/components/Footer";
import LineRippleBackground from "@/components/LineRippleBackground";
import LogoRevealIntro from "@/components/LogoRevealIntro";
import Navbar from "@/components/Navbar";
import ScrollBounce from "@/components/ScrollBounce";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HepatoScan | Clinical Triage and Explainable AI for 2D MRI Liver Scans",
    template: "%s | HepatoScan",
  },
  description:
    "AI-assisted screening for five hepatic classes using DenseNet121 and Grad-CAM visual heatmaps. Academic, non-diagnostic triage workspace.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#F2E8DA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-garden focus:px-4 focus:py-3 focus:text-white"
        >
          Skip to content
        </a>

        {/* Full-screen GSAP Logo Build Reveal intro on initial load */}
        <LogoRevealIntro />

        {/* Subtle Raspberry Line Ripple background fixed behind the Pristine canvas */}
        <LineRippleBackground
          backgroundColor="#F2E8DA"
          strokeColor="rgba(166, 30, 88, 0.16)"
          count={52}
          movement={22}
          hover={true}
          force={4}
          resolution={9}
        />

        <AuthProvider>
          {/* Persistent editorial chrome */}
          <Navbar />
          <ClinicalGlyphRail />

          <div className="relative z-10">
            <ScrollBounce>
              <main id="main">{children}</main>
              <Footer />
            </ScrollBounce>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
