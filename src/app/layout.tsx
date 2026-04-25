import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Golden Saffron | Fine Dining Indian Restaurant",
  description: "Experience the pinnacle of fine dining Indian cuisine with our interactive AI concierge. Order seamlessly in English, Hindi, or Telugu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col text-slate-50 bg-slate-950 selection:bg-amber-500/30 selection:text-amber-200 no-scrollbar">
        <div className="animated-bg" />
        <SmoothScroll>
          <main className="relative z-10 min-h-screen flex flex-col">
            {children}
          </main>
        </SmoothScroll>
      </body>
    </html>
  );
}
