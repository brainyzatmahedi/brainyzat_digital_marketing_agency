import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SceneBackground } from "@/components/canvas/SceneBackground";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { brandName, shellCopy, tagline } from "@/content/site";
import { findBrandLogo } from "@/lib/brand";
import { experienceBootstrap } from "@/lib/experiencePreferences";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./home.css";
import "./inner.css";
import "./experience.css";

const inter = localFont({
  src: "./fonts/Inter.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const sora = localFont({
  src: "./fonts/Sora.woff2",
  variable: "--font-sora",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: brandName,
  description: tagline,
  icons: findBrandLogo() ?? undefined,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const logo = findBrandLogo();
  const hasHand = existsSync(join(process.cwd(), "public", "models", "hand.glb"));

  return (
    <html
      lang="en"
      className={`${inter.variable} ${sora.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: experienceBootstrap }} />
      </head>
      <body>
        <SceneBackground hasHand={hasHand} />
        <a href="#main-content" className="skip-link">
          {shellCopy.skip}
        </a>
        <SmoothScrollProvider>
          <Header logo={logo} />
          {children}
          <Footer logo={logo} />
        </SmoothScrollProvider>
        <Experience />
      </body>
    </html>
  );
}
