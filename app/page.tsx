import React from "react";
import type { Metadata } from "next";
import { getTours, getDestinations } from "@/services/tour-service";
import { Hero } from "@/components/home/Hero";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { FeaturedTrekking } from "@/components/home/FeaturedTrekking";
import { PopularDestinations } from "@/components/home/PopularDestinations";
import { NepalTours } from "@/components/home/NepalTours";
import { AboutSection } from "@/components/home/AboutSection";
import { InquirySection } from "@/components/home/InquirySection";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: {
    absolute: "TrekWithAmrit – Authentic Nepal Trekking & Tours",
  },
  description:
    "Discover Nepal with TrekWithAmrit. Authentic Himalayan trekking adventures and cultural tours guided by passionate local experts.",
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    title: "TrekWithAmrit – Authentic Nepal Trekking & Tours",
    description:
      "Discover Nepal with TrekWithAmrit. Authentic Himalayan trekking adventures and cultural tours guided by passionate local experts.",
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "TrekWithAmrit - Authentic Nepal Trekking and Cultural Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrekWithAmrit – Authentic Nepal Trekking & Tours",
    description:
      "Discover Nepal with TrekWithAmrit. Authentic Himalayan trekking adventures and cultural tours guided by passionate local experts.",
    images: [siteConfig.ogImage],
  },
};

export default async function HomePage() {
  const [tours, destinations] = await Promise.all([
    getTours(),
    getDestinations(),
  ]);

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    url: siteConfig.url,
    description:
      "Authentic Nepal trekking adventures and cultural tours guided by passionate local Himalayan experts.",
    inLanguage: "en-US",
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteConfig.url}/tours?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "LocalBusiness"],
    "@id": `${siteConfig.url}/#organization`,
    name: "TrekWithAmrit",
    legalName: "TrekWithAmrit Adventure Travel",
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/hero/hero-himalayas-sunburst.jpg`,
    image: siteConfig.ogImage,
    description:
      "Premier Nepal trekking and adventure travel operator led by native local guide Amrit. Tailored expeditions across Everest, Annapurna, Langtang, Kanchenjunga, and remote Himalayan circuits.",
    telephone: siteConfig.contact.phone,
    email: siteConfig.contact.email,
    priceRange: "$$",
    currenciesAccepted: "USD, EUR, GBP, AUD, CAD, NPR",
    paymentAccepted: "Cash, Credit Card, Bank Transfer, Wire Transfer",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "06:00",
        closes: "22:00",
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Thamel Marg, Ward 26",
      addressLocality: "Kathmandu",
      addressRegion: "Bagmati Province",
      postalCode: "44600",
      addressCountry: "NP",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 27.7172,
      longitude: 85.324,
    },
    founder: {
      "@type": "Person",
      name: "Amrit",
      jobTitle: "Founder & Lead Himalayan Trekking Guide",
    },
    areaServed: {
      "@type": "Country",
      name: "Nepal",
    },
    sameAs: [`https://wa.me/${siteConfig.contact.whatsappFull}`],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.contact.phone,
      contactType: "customer service",
      availableLanguage: ["English", "Nepali"],
    },
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Official WebSite, TravelAgency & LocalBusiness Structured Data (JSON-LD) */}
      <JsonLd data={[websiteSchema, organizationSchema]} />

      {/* 1. Large Himalayan Hero Section */}
      <Hero />

      {/* 2. Why Choose TrekWithAmrit */}
      <WhyChooseUs />

      {/* 3. Featured Trekking Packages (MOST IMPORTANT) */}
      <FeaturedTrekking tours={tours} />

      {/* 4. Popular Trekking Destinations in Nepal */}
      <PopularDestinations destinations={destinations} />

      {/* 5. Tours in Nepal */}
      <NepalTours tours={tours} />

      {/* 6. About TrekWithAmrit */}
      <AboutSection />

      {/* 7. Contact and Trip Inquiry Section */}
      <InquirySection />
    </div>
  );
}
