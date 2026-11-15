import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./portfolio.css";
import SmoothScroll from "./components/smooth-scroll";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Internship Portfolio",
    template: "%s",
  },
  description: "Selected projects, skills, and experience from an IT undergraduate.",
  openGraph: {
    title: "Internship Portfolio",
    description: "Selected projects, skills, and experience from an IT undergraduate.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} h-full antialiased`}>
      <body>
        <Script src="https://mcp.figma.com/mcp/html-to-design/capture.js" strategy="afterInteractive" />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
