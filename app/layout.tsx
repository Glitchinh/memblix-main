import type { Metadata, Viewport } from "next";
import {
  Anton,
  Instrument_Serif,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

import SmoothScroll from "@/components/providers/SmoothScroll";
import Cursor from "@/components/ui/Cursor";
import ClickBurst from "@/components/ui/ClickBurst";
import Grain from "@/components/ui/Grain";
import ScrollProgress from "@/components/ui/ScrollProgress";
import Preloader from "@/components/ui/Preloader";

/* --------------------------------------------------------------------------
   FONT STACK
   Anton        — colossal condensed display
   Instrument   — high-contrast editorial serif (italic accents)
   Space Grotesk— geometric grotesque for body/UI
   JetBrains    — monospace for labels, counters, eyebrows
   -------------------------------------------------------------------------- */
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-jb",
  display: "swap",
});

const SITE_URL = "https://memblix.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MEMBLIX — Chaos, Engineered.",
    template: "%s · MEMBLIX",
  },
  description:
    "Memblix is an independent creative agency building brands that behave like events. Strategy, identity, motion, digital experience and growth for companies that refuse to be ignored.",
  keywords: [
    "creative agency",
    "brand strategy",
    "motion design",
    "web design",
    "art direction",
    "growth marketing",
    "digital experience",
  ],
  authors: [{ name: "Memblix Studio" }],
  creator: "Memblix Studio",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "MEMBLIX",
    title: "MEMBLIX — Chaos, Engineered.",
    description:
      "An independent creative agency for brands that would rather be argued about than ignored.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MEMBLIX — Chaos, Engineered.",
    description:
      "An independent creative agency for brands that would rather be argued about than ignored.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#040405",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${instrument.variable} ${grotesk.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-void text-bone antialiased">
        <Preloader />
        <Cursor />
        <ClickBurst />
        <Grain />
        <ScrollProgress />

        {/* Skip link for keyboard users — the page is animation-heavy */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10005] focus:rounded-full focus:bg-blood focus:px-5 focus:py-2 focus:font-mono focus:text-xs focus:text-void"
        >
          Skip to content
        </a>

        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
