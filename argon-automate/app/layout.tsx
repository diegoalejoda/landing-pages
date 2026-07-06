import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ARGON.automate — Custom Software. Business Automated.",
  description:
    "Diseñamos CRMs, embudos de venta, automatizaciones, aplicaciones internas y experiencias digitales conectadas alrededor de cómo opera realmente tu empresa.",
  metadataBase: new URL("https://argon.automate"),
  openGraph: {
    title: "ARGON.automate — Custom Software. Business Automated.",
    description:
      "Tu empresa no necesita más herramientas. Necesita un sistema que funcione.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">
        <SmoothScroll />
        <div className="noise" aria-hidden />
        {children}
      </body>
    </html>
  );
}
