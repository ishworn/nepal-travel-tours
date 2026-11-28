import React, { Suspense } from "react";
import { Metadata } from "next";
import { getTours } from "@/services/tour-service";
import { ToursClient } from "./ToursClient";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Trekking & Tours in Nepal",
  description:
    "Browse hand-crafted Nepal trekking packages and cultural tours. From Everest Base Camp to tranquil Rara Lake with local guide Amrit.",
  alternates: {
    canonical: `${siteConfig.url}/tours`,
  },
  openGraph: {
    title: "Trekking & Tours in Nepal | TrekWithAmrit – Authentic Nepal Trekking & Tours",
    description:
      "Browse hand-crafted Nepal trekking packages and cultural tours. From Everest Base Camp to tranquil Rara Lake with local guide Amrit.",
    url: `${siteConfig.url}/tours`,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: `${siteConfig.url}/images/destinations/everest.jpeg`,
        width: 1200,
        height: 630,
        alt: "Nepal Trekking Packages & Cultural Tours with TrekWithAmrit",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trekking & Tours in Nepal | TrekWithAmrit",
    description:
      "Browse hand-crafted Nepal trekking packages and cultural tours. From Everest Base Camp to tranquil Rara Lake with local guide Amrit.",
    images: [`${siteConfig.url}/images/destinations/everest.jpeg`],
  },
};

export default async function ToursPage() {
  const allTours = await getTours();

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
        name: "Trekking & Tours",
        item: `${siteConfig.url}/tours`,
      },
    ],
  };

  return (
    <div className="pt-24 sm:pt-28 pb-20 bg-stone-50 min-h-screen">
      <JsonLd data={breadcrumbSchema} />
      {/* Page Header */}
      <div className="bg-stone-900 text-white py-14 sm:py-20 mb-10 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage: `url('/images/hero/hero-himalayas-sunburst.jpg')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-transparent" />

        <Container className="relative z-10 text-center">
          <span className="text-xs uppercase font-bold tracking-widest text-amber-400 bg-stone-800/80 px-3.5 py-1.5 rounded-full border border-amber-400/30">
            Nepal Expeditions &amp; Treks
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight">
            Nepal Trekking Packages &amp; Cultural Tours
          </h1>
          <p className="mt-3 text-stone-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Browse our hand-crafted selection of Nepal trekking routes and tours.
            All itineraries can be tailored to your private schedule.
          </p>
        </Container>
      </div>

      <Container>
        <Suspense fallback={<div className="py-20 text-center text-stone-500">Loading tours...</div>}>
          <ToursClient initialTours={allTours} />
        </Suspense>
      </Container>
    </div>
  );
}
