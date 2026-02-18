import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/constants";

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "jarvis.ai — autonomous agent",
  description:
    "Personal AI assistant living on macOS. Built for Yashvardhan Gupta. Executes real tasks — terminal, files, browser, code, and agent-to-agent communication.",
  keywords: [
    "AI",
    "agent",
    "JARVIS",
    "macOS",
    "personal assistant",
    "A2A",
    "automation",
  ],
  authors: [{ name: "Yashvardhan Gupta" }],
  creator: "Yashvardhan Gupta",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    title: "jarvis.ai — autonomous agent",
    description:
      "Personal AI assistant living on macOS. Built for Yashvardhan Gupta.",
    siteName: "jarvis.ai",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "jarvis.ai — autonomous agent",
    description: "Personal AI assistant living on macOS",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={mono.variable}>
      <body className="antialiased font-mono">{children}</body>
    </html>
  );
}