import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./premium-media.css";
import BackToTop from "@/components/BackToTop";
import PageMotion from "@/components/PageMotion";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Ccentrik – Outcome is our language",
  description: "Ccentrik Infotech delivers expert SAP consulting, implementation and managed services.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <div className="ambient-bg" aria-hidden>
        </div>
        <PageMotion />
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
