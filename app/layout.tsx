import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Sans, Syne } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// App workspace faces (Pop Feed): Syne for display, Instrument Sans for text and figures.
const syne = Syne({ variable: "--font-syne", subsets: ["latin"], weight: ["600", "700", "800"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "CreatorLens | Creator discovery, campaigns and reporting", template: "%s | CreatorLens" },
  description: "Find the right creators, run the campaign and prove the result, from one workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${syne.variable} ${instrument.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks the page as JS-capable before paint so reveal animations never hide content for no-JS visitors. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
