import type { Metadata } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/content";
import "./globals.css";

const inter = localFont({ src: "./fonts/inter.woff2", weight: "400 600", variable: "--font-inter" });
const cormorant = localFont({
  src: [
    { path: "./fonts/cormorant.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/cormorant-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
