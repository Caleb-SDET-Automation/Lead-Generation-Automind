import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Automind LeadDesk",
  description:
    "Internal LinkedIn lead-generation drafting desk. Human-reviewed drafts, manual copy-paste, no automation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
          {children}
        </main>
        <footer className="border-t border-border bg-surface/70">
          <p className="mx-auto max-w-6xl px-5 py-3 text-xs text-muted">
            LeadDesk drafts text for a human to review and paste manually. It
            never logs in to, scrapes, or sends on LinkedIn.
          </p>
        </footer>
      </body>
    </html>
  );
}
