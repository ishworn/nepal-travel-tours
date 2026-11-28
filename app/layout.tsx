import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { siteConfig } from "@/lib/site-config";

const fontSans = localFont({
  src: "./fonts/geist.woff2",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "TrekWithAmrit – Authentic Nepal Trekking & Tours",
    template: "%s | TrekWithAmrit – Authentic Nepal Trekking & Tours",
  },
  description: siteConfig.description,
  keywords: [
    "TrekWithAmrit",
    "Nepal Trekking",
    "Local Nepali Guides",
    "Everest Base Camp Trek",
    "Annapurna Circuit Trek",
    "Annapurna Base Camp",
    "Kanchenjunga Trek",
    "Tsho Rolpa Trek",
    "Jugal Himal Trek",
    "Mardi Himal Trek",
    "Langtang Valley Trek",
    "Manaslu Circuit Trek",
    "Ghorepani Poon Hill",
    "Gokyo Lakes Trek",
    "Tilicho Lake Trek",
    "Rara Lake Trek",
    "Nepal Tour Packages",
    "Kathmandu Cultural Tour",
    "Licensed Nepal Mountain Guide",
    "Himalayan Hiking Adventures",
  ],
  authors: [{ name: "Amrit", url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: "TrekWithAmrit – Authentic Nepal Trekking & Tours",
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} - Nepal Himalayan Treks & Tours`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrekWithAmrit – Authentic Nepal Trekking & Tours",
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full scroll-smooth antialiased ${fontSans.variable}`}>
      <body className="min-h-full flex flex-col bg-white text-stone-900 selection:bg-orange-500 selection:text-white font-sans">
        {/* Navigation Header with semantic header & nav landmarks */}
        <Navbar />

        {/* Main Content Landmark */}
        <main className="flex-1">{children}</main>

        {/* Floating WhatsApp Contact Button on every page */}
        <FloatingWhatsApp />

        {/* Semantic HTML5 Footer Landmark */}
        <footer className="border-t border-stone-200/80 bg-stone-50 py-6 text-center text-xs text-stone-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-1">
            <p>
              © {new Date().getFullYear()}{" "}
              <strong className="text-stone-800">TrekWithAmrit</strong> • Authentic Nepal Trekking & Tours • Kathmandu, Nepal. All rights reserved.
            </p>
            <p className="text-[11px] text-stone-400">
              Licensed Nepali Mountain Guide Amrit • Everest, Annapurna, Langtang, Kanchenjunga, Tsho Rolpa & Remote Himalayan Expeditions
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
