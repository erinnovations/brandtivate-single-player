import "./globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: {
    default: "Brandtivate — Brandable Games for Events & Promotions",
    template: "%s | Brandtivate",
  },
  description:
    "Create custom-branded interactive games for trade shows, POS marketing, promotions, and events. Prize wheels, trivia, and more — ready in minutes.",
  keywords: [
    "branded games",
    "trade show games",
    "event marketing",
    "prize wheel",
    "promotional games",
    "interactive marketing",
    "lead capture games",
    "kiosk games",
    "BYOD games",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Brandtivate",
    title: "Brandtivate — Brandable Games for Events & Promotions",
    description:
      "Create custom-branded interactive games for trade shows, POS marketing, promotions, and events.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brandtivate — Brandable Games for Events & Promotions",
    description:
      "Create custom-branded interactive games for trade shows, POS marketing, promotions, and events.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link
          crossOrigin="anonymous"
          href="https://fonts.gstatic.com"
          rel="preconnect"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="font-[DM_Sans,sans-serif] antialiased"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
