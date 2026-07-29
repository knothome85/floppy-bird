import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Floopy Bird — One Tap. One More Try.",
  description:
    "A fast, responsive arcade game. Flap through the pipes, chase your best score, and stay airborne.",
  manifest: "/manifest.webmanifest",
  applicationName: "Floopy Bird",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Floopy Bird",
  },
  openGraph: {
    title: "Floopy Bird — One Tap. One More Try.",
    description:
      "Flap through the pipes, chase your best score, and stay airborne.",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Floopy Bird flying through a bright arcade landscape",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Floopy Bird — One Tap. One More Try.",
    description:
      "Flap through the pipes, chase your best score, and stay airborne.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
