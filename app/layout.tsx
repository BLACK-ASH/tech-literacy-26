import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@/styles/event-worlds.css";
import "@/styles/event-details.css";
import "@/styles/events-index.css";
import "@/styles/app-stage.css";
import { NavOverlay } from "@/components/public/nav-overlay";
import { ScrollToTop } from "@/components/public/scroll-to-top";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TECH LITERACY DAY",
  description: "A permanent, read-only archive of TECH LITERACY DAY events, results and dashboards.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-background">Skip to content</a>
      <NavOverlay />
      <div id="main-content" className="flex-1">{children}</div>
      <ScrollToTop />
    </body>
    </html>
  );
}
