import type { Metadata } from "next";
import { Patrick_Hand, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "../styles/globals.css";
import { ThemeProvider } from "./providers";
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site";
import RouteTransition from "@/components/route-transition";
// removed framer-motion in server layout; using CSS animations instead

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"] });
// Handwriting for the light "sketch" theme
const hand = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-hand" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({
    title: "Mohaned Metawea | Software Engineer",
    absoluteTitle: true,
    description:
      "Mohaned Metawea is a software and product engineer with 4 years of experience building scalable web products with React, Next.js and Node.js. Creator of Rakiz.",
    path: "/",
  }),
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

import Loader from "@/components/loader";
import Header from "@/components/header";
import GlassDistortion from "@/components/effects/glass-distortion";

import GoogleAnalytics from "@/components/analytics";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {process.env.NEXT_PUBLIC_GA_ID && (
         <GoogleAnalytics GA_MEASUREMENT_ID={process.env.NEXT_PUBLIC_GA_ID} />
      )}
      <body className={`${spaceGrotesk.className} ${hand.variable} min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <Loader />
          <Header />
          <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden>
            <div className="background-canvas" />
            <div className="haze absolute blur-3xl mix-blend-multiply dark:mix-blend-screen haze-amber" />
            <div className="haze absolute blur-3xl mix-blend-multiply dark:mix-blend-screen haze-teal" />
          </div>
          <RouteTransition>{children}</RouteTransition>
        </ThemeProvider>
        <GlassDistortion />
        <Analytics />
      </body>
    </html>
  );
}
