import "./globals.css";

import { AuthProvider } from "@brandtivate/auth/clerk/provider";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

export const metadata: Metadata = {
  title: "Brandtivate Platform",
  description:
    "Brandable games for trade shows, POS marketing, promotions, and events",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense>
          <AuthProvider>{children}</AuthProvider>
        </Suspense>
      </body>
    </html>
  );
}
