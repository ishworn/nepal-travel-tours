import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTourBySlug, getTours } from "@/services/tour-service";
import { TourHero } from "@/components/tours/TourHero";
import { TourHighlights } from "@/components/tours/TourHighlights";
import { Itinerary } from "@/components/tours/Itinerary";
import { InclusionsExclusions } from "@/components/tours/InclusionsExclusions";
import { TourFAQ } from "@/components/tours/TourFAQ";
import { TourGallery } from "@/components/tours/TourGallery";
import { BookingSidebar } from "@/components/tours/BookingSidebar";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/site-config";

interface TourPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const tours = await getTours();
  return tours.map((tour) => ({
    slug: tour.slug,
  }));
}

export async function generateMetadata({
  params,
}: TourPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getTourBySlug(slug);

  if (!tour) {
    return {
      title: "Tour Not Found",
    };
  }

  const metaDescription =
    tour.shortDescription.length > 150
      ? `${tour.shortDescription.slice(0, 147)}...`
      : tour.shortDescription;

  const tourImageUrl = tour.heroImage.startsWith("http")
    ? tour.heroImage
    : `${siteConfig.url}${tour.heroImage}`;

  return {
    title: `${tour.title} (${tour.duration})`,
    description: metaDescription,
    alternates: {
      canonical: `${siteConfig.url}/tours/${tour.slug}`,
    },
    openGraph: {
      title: `${tour.title} (${tour.duration}) | TrekWithAmrit`,
      description: metaDescription,
      url: `${siteConfig.url}/tours/${tour.slug}`,
      siteName: siteConfig.name,
      type: "website",
      images: [
        {
          url: tourImageUrl,
          width: 1200,
          height: 630,
          alt: `${tour.title} - ${tour.location}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${tour.title} (${tour.duration}) | TrekWithAmrit`,
      description: metaDescription,
      images: [tourImageUrl],
    },
  };
}

export default async function TourDetailsPage({ params }: TourPageProps) {
  const { slug } = await params;
  const tour = await getTourBySlug(slug);

  if (!tour) {
    notFound();
  }

  const tourImageUrl = tour.heroImage.startsWith("http")
    ? tour.heroImage
    : `${siteConfig.url}${tour.heroImage}`;

  const tourJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.shortDescription,
    touristType: tour.fitnessLevel,
    offers: {
      "@type": "Offer",
      price: tour.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${siteConfig.url}/tours/${tour.slug}`,
    },
    provider: {
      "@type": ["Organization", "TravelAgency"],
      name: siteConfig.name,
      url: siteConfig.url,
      telephone: siteConfig.contact.phone,
      email: siteConfig.contact.email,
    },
    image: tourImageUrl,
    itinerary: {
      "@type": "ItemList",
      numberOfItems: tour.itinerary.length,
      itemListElement: tour.itinerary.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `Day ${item.day}: ${item.title}`,
        description: item.description,
      })),
    },
  };

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* Tour Package Structured Data (JSON-LD) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(tourJsonLd),
        }}
      />

      {/* 1. Large Hero Header with Breadcrumbs & Key Stats */}
      <TourHero tour={tour} />

      {/* Main Content Layout with Sticky Booking Sidebar */}
      <div className="py-14 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 8 Columns: Tour Story, Itinerary, Details */}
            <div className="lg:col-span-8 space-y-12">
              {/* Tour Overview Section */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">
                  Trek Overview
                </h2>
                <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
                  {tour.description}
                </p>
              </section>

              {/* Highlights & Season/Fitness Box */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <TourHighlights
                  highlights={tour.highlights}
                  bestSeason={tour.bestSeason}
                  fitnessLevel={tour.fitnessLevel}
                />
              </section>

              {/* Day-by-Day Interactive Itinerary */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <Itinerary days={tour.itinerary} />
              </section>

              {/* What's Included & Excluded */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <InclusionsExclusions
                  included={tour.included}
                  excluded={tour.excluded}
                />
              </section>

              {/* Photo Showcase */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <TourGallery images={tour.gallery} title={tour.title} />
              </section>

              {/* FAQs */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <TourFAQ faqs={tour.faq} />
              </section>
            </div>

            {/* Right 4 Columns: Sticky Booking & Inquiry Card */}
            <aside className="lg:col-span-4">
              <BookingSidebar tour={tour} />
            </aside>
          </div>
        </Container>
      </div>
    </div>
  );
}
