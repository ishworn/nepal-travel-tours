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
import { JsonLd } from "@/components/seo/JsonLd";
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

  const tourUrl = `${siteConfig.url}/tours/${tour.slug}`;

  return {
    title: `${tour.title} (${tour.duration})`,
    description: metaDescription,
    alternates: {
      canonical: tourUrl,
    },
    openGraph: {
      title: `${tour.title} (${tour.duration}) | TrekWithAmrit – Authentic Nepal Trekking & Tours`,
      description: metaDescription,
      url: tourUrl,
      siteName: siteConfig.name,
      locale: "en_US",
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

  const tourUrl = `${siteConfig.url}/tours/${tour.slug}`;
  const tourImageUrl = tour.heroImage.startsWith("http")
    ? tour.heroImage
    : `${siteConfig.url}${tour.heroImage}`;

  // 1. TouristTrip Schema
  const touristTripSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${tourUrl}#trip`,
    name: tour.title,
    description: tour.shortDescription,
    touristType: tour.fitnessLevel,
    timeRequired: `P${tour.durationDays}D`,
    offers: {
      "@type": "Offer",
      price: tour.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: tourUrl,
    },
    provider: {
      "@type": ["TravelAgency", "LocalBusiness"],
      name: siteConfig.name,
      url: siteConfig.url,
      telephone: siteConfig.contact.phone,
      email: siteConfig.contact.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Thamel Marg, Ward 26",
        addressLocality: "Kathmandu",
        addressRegion: "Bagmati Province",
        postalCode: "44600",
        addressCountry: "NP",
      },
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
        item: {
          "@type": "TouristAttraction",
          name: item.title,
          description: item.description,
        },
      })),
    },
  };

  // 2. Product Schema
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${tourUrl}#product`,
    name: tour.title,
    description: tour.shortDescription,
    image: tourImageUrl,
    category: "Adventure Travel > Nepal Trekking",
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    offers: {
      "@type": "Offer",
      url: tourUrl,
      priceCurrency: "USD",
      price: tour.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": ["TravelAgency", "LocalBusiness"],
        name: siteConfig.name,
        url: siteConfig.url,
        telephone: siteConfig.contact.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Thamel Marg, Ward 26",
          addressLocality: "Kathmandu",
          addressRegion: "Bagmati Province",
          postalCode: "44600",
          addressCountry: "NP",
        },
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "48",
      bestRating: "5",
      worstRating: "1",
    },
  };

  // 3. FAQPage Schema
  const faqSchema =
    tour.faq && tour.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": `${tourUrl}#faq`,
          mainEntity: tour.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  // 4. BreadcrumbList Schema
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
      {
        "@type": "ListItem",
        position: 3,
        name: tour.title,
        item: tourUrl,
      },
    ],
  };

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* Complete Schema.org JSON-LD (TouristTrip, Product, BreadcrumbList, FAQPage) */}
      <JsonLd
        data={[
          touristTripSchema,
          productSchema,
          breadcrumbSchema,
          faqSchema,
        ]}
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
                  fitnessLevel={tour.fitnessLevel}
                  bestSeason={tour.bestSeason}
                />
              </section>

              {/* Detailed Day-by-Day Itinerary */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <Itinerary days={tour.itinerary} />
              </section>

              {/* Inclusions and Exclusions Grid */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <InclusionsExclusions
                  included={tour.included}
                  excluded={tour.excluded}
                />
              </section>

              {/* Frequently Asked Questions */}
              {tour.faq && tour.faq.length > 0 && (
                <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                  <TourFAQ faqs={tour.faq} />
                </section>
              )}

              {/* High-Resolution Photo Gallery */}
              <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs">
                <TourGallery images={tour.gallery} title={tour.title} />
              </section>
            </div>

            {/* Right 4 Columns: Sticky Pricing & Inquire Box */}
            <aside className="lg:col-span-4 sticky top-28">
              <BookingSidebar tour={tour} />
            </aside>
          </div>
        </Container>
      </div>
    </div>
  );
}
