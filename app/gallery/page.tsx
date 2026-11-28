import React from "react";
import { Metadata } from "next";
import { getGalleryItems } from "@/services/tour-service";
import { GalleryClient } from "./GalleryClient";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Nepal Photo Gallery",
  description:
    "Explore photography of Nepal's Himalayan peaks, sacred high-altitude lakes, ancient monasteries, and trekking trails captured with guide Amrit.",
  alternates: {
    canonical: `${siteConfig.url}/gallery`,
  },
  openGraph: {
    title: "Nepal Photo Gallery | TrekWithAmrit – Authentic Nepal Trekking & Tours",
    description:
      "Explore photography of Nepal's Himalayan peaks, sacred high-altitude lakes, ancient monasteries, and trekking trails captured with guide Amrit.",
    url: `${siteConfig.url}/gallery`,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: `${siteConfig.url}/images/tours/mardi-himal-ridge-view.jpg`,
        width: 1200,
        height: 630,
        alt: "Nepal Himalayan peaks and trekking trail photography gallery",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nepal Photo Gallery | TrekWithAmrit",
    description:
      "Explore photography of Nepal's Himalayan peaks, sacred high-altitude lakes, ancient monasteries, and trekking trails captured with guide Amrit.",
    images: [`${siteConfig.url}/images/tours/mardi-himal-ridge-view.jpg`],
  },
};

export default async function GalleryPage() {
  const items = await getGalleryItems();

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Photo Gallery",
        item: `${siteConfig.url}/gallery`,
      },
    ],
  };

  return (
    <div className="pt-24 sm:pt-28 pb-20 bg-stone-50 min-h-screen">
      <JsonLd data={breadcrumbSchema} />
      {/* Header Banner */}
      <div className="bg-stone-900 text-white py-14 sm:py-20 mb-10 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: `url('/images/tours/mardi-himal-ridge-view.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-transparent" />

        <Container className="relative z-10 text-center max-w-3xl">
          <span className="text-xs uppercase font-bold tracking-widest text-amber-400 bg-stone-800/80 px-3.5 py-1.5 rounded-full border border-amber-400/30">
            Himalayan Visuals
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight">
            Nepal Through the Lens
          </h1>
          <p className="mt-3 text-stone-300 text-sm sm:text-base leading-relaxed">
            A visual chronicle of jagged eight-thousand-meter summits, holy shrines, sacred alpine lakes, and life along the highest trails on earth.
          </p>
        </Container>
      </div>

      <Container>
        <GalleryClient initialItems={items} />
      </Container>
    </div>
  );
}
