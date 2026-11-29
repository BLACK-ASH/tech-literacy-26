import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSession } from "@/lib/session";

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
  description: "Official platform for TECH LITERACY DAY events and Digital Arena.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getSession().catch(() => null);
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-background">Skip to content</a>
      <header className="border-b border-white/10">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4 text-sm">
          <Link href="/" className="font-semibold text-text-primary">
            TECH LITERACY DAY
          </Link>
          <Link href="/events" className="text-text-secondary hover:text-text-primary">
            Events
          </Link>
          <Link href="/schedule" className="text-text-secondary hover:text-text-primary">
            Schedule
          </Link>
          <Link href="/results" className="text-text-secondary hover:text-text-primary">
            Results
          </Link>
          <Link href="/about" className="text-text-secondary hover:text-text-primary">
            About
          </Link>
          <Link href="/contact" className="text-text-secondary hover:text-text-primary">
            Contact
          </Link>
          {session?.user ? (
            <>
              <Link href="/dashboard" className="text-text-secondary hover:text-text-primary">
                Dashboard
              </Link>
              {(session.user as { role?: string }).role === "admin" && (
                <Link href="/admin" className="text-text-secondary hover:text-text-primary">
                  Admin
                </Link>
              )}
            </>
          ) : (
            <Link href="/login" className="text-text-secondary hover:text-text-primary">
              Login
            </Link>
          )}
        </nav>
      </header>
      <div id="main-content" className="flex-1">{children}</div>
    </body>
    </html>
  );
}
