import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PropertyMedia from "@/components/PropertyMedia";
import LodgifyBookingWidget from "@/components/LodgifyBookingWidget";
import TwinChaletCalendar from "@/components/TwinChaletCalendar";
import PropertyBooking from "@/components/booking/PropertyBooking";
import ReassuranceStrip from "@/components/ReassuranceStrip";
import { PropertyGoogleReviews } from "@/components/Testimonials";
import { isDirectBookingEnabled } from "@/lib/booking/feature";
import { propertyBookingFacts } from "@/lib/reassurance";
import { properties } from "@/lib/properties";
import { breadcrumbJsonLd } from "@/lib/breadcrumb";
import { pageOpenGraph, pageTwitter, socialImage } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";

// "From £X/night" and the Google reviews come from live data; refresh hourly,
// like the properties page.
export const revalidate = 3600;

const opening = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function generateStaticParams() {
  return properties.map((property) => ({ slug: property.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const property = properties.find((p) => p.slug === slug);

  if (!property) {
    return {};
  }

  const title = property.comingSoon
    ? `${property.name} (Coming Soon)`
    : property.name;
  const { description } = property;

  return {
    title,
    description,
    alternates: { canonical: `/properties/${property.slug}` },
    // Coming-soon properties have no real content yet — keep them out of
    // search results until the listing actually launches.
    ...(property.comingSoon && { robots: { index: false, follow: true } }),
    openGraph: pageOpenGraph({
      title,
      description,
      path: `/properties/${property.slug}`,
      images: [socialImage(property.image)],
    }),
    twitter: pageTwitter({ title, description, images: [socialImage(property.image).url] }),
  };
}

export default async function PropertyPage({
  params,
}: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const property = properties.find((p) => p.slug === slug);

  if (!property) {
    notFound();
  }
  const twin = property.twinSlug ? properties.find((p) => p.slug === property.twinSlug) : undefined;
  // "From £X/night" by the booking heading, and the reassurance line under
  // the Book button.
  const { fromText, perPersonText, items: reassurance } = await propertyBookingFacts(property.slug);
  // The bigger houses also show what the From price works out at per person.
  const priceText = fromText && perPersonText ? `${fromText} (${perPersonText})` : fromText;
  const chalets = properties.filter((p) => p.stayType === "chalet" && !p.comingSoon);

  const jsonLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Properties", path: "/properties" },
    { name: property.name, path: `/properties/${property.slug}` },
  ]);

  const vacationRentalJsonLd = {
    "@context": "https://schema.org",
    "@type": "VacationRental",
    name: property.name,
    description: property.description,
    url: `${SITE_URL}/properties/${property.slug}`,
    image: [`${SITE_URL}${property.image.src}`],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Gardenstown",
      addressRegion: "Aberdeenshire",
      addressCountry: "GB",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: property.location.lat,
      longitude: property.location.lng,
    },
    occupancy: { "@type": "QuantitativeValue", maxValue: property.sleeps },
    ...(property.priceRange && { priceRange: property.priceRange }),
    petsAllowed: property.features.some((feature) => /dog/i.test(feature)),
    amenityFeature: property.features.map((feature) => ({
      "@type": "LocationFeatureSpecification",
      name: feature,
    })),
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vacationRentalJsonLd) }}
      />
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <Link
          href="/properties"
          className="text-xs font-medium tracking-wide text-primary uppercase hover:underline"
        >
          ← All Properties
        </Link>
      </div>

      <div className="mt-6">
        <PropertyMedia
          image={property.image}
          gallery={property.gallery}
          name={property.name}
          index={properties.indexOf(property)}
          overlayLabel={property.comingSoon ? "Coming Soon" : undefined}
        />
      </div>

      <div className="mx-auto max-w-6xl px-6">
        <div className="mt-10">
          {property.comingSoon && (
            <span className="inline-block rounded-full bg-oak/30 px-3 py-1 text-xs font-semibold tracking-wide text-foreground uppercase">
              Coming Soon
            </span>
          )}
          {property.tagline && (
            <p className="mt-4 text-xs font-semibold tracking-[0.3em] text-accent uppercase">
              {property.tagline}
            </p>
          )}
          <h1 className="mt-2 text-3xl font-semibold text-foreground sm:text-4xl">
            {property.name}
          </h1>
          {(property.longDescription ?? [property.description]).map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}

          {property.features && (
            <ul className="mt-6 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {property.features.map((feature) => (
                <li
                  key={feature}
                  className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
                >
                  <span className="text-accent">•</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {property.familyInfo && (
            <section className="mt-8 rounded-2xl border border-border bg-muted px-5 py-6 sm:px-8 sm:py-8">
              <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Good to know for families</h2>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
                {property.familyInfo.notes.map((note) => (
                  <li key={note} className="flex gap-2">
                    <span className="text-accent">•</span>
                    <span>{note}</span>
                  </li>
                ))}
                {chalets.length > 0 && (
                  <li className="flex gap-2">
                    <span className="text-accent">•</span>
                    <span>
                      Bringing grandparents or friends too? Our studio chalets,{" "}
                      {chalets.map((c) => c.name).join(" and ")}, each sleep two and are a short walk away, so
                      a bigger group can stay together with everyone keeping their own space.
                    </span>
                  </li>
                )}
              </ul>
              <Link
                href={property.familyInfo.guide.href}
                className="mt-5 inline-block text-sm font-semibold text-primary underline-offset-2 hover:underline"
              >
                {property.familyInfo.guide.label} →
              </Link>
            </section>
          )}

          {property.comingSoon ? (
            <>
              <div className="mt-8 rounded-xl border border-border bg-muted px-5 py-4 text-sm text-muted-foreground">
                {property.name} isn&apos;t open for booking yet.{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-primary hover:underline"
                >
                  Get in touch
                </Link>{" "}
                to be the first to know when it&apos;s ready.
              </div>
              <Link
                href="/contact"
                className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {`Register Interest in ${property.name}`}
              </Link>
            </>
          ) : property.lodgifyRentalId ? (
            <div className="mt-8">
              {/* Decided at build time: the next deploy after opening day drops it. */}
              {property.bookableFrom && property.bookableFrom > new Date().toISOString().slice(0, 10) && (
                <p className="mb-4 rounded-xl border border-border bg-muted px-5 py-4 text-sm text-muted-foreground">
                  {property.name} welcomes its first guests from{" "}
                  <span className="font-semibold text-foreground">{opening.format(new Date(`${property.bookableFrom}T00:00:00Z`))}</span>.
                  Book now for stays from that date.
                </p>
              )}
              {/* Google reviews that mention this property by name, if any. */}
              <PropertyGoogleReviews propertyName={property.name} />
              {twin && (
                <p className="mt-8 rounded-xl border border-border bg-muted px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-foreground">Travelling with friends?</span>{" "}
                  {property.name} and {twin.name} sit side by side.{" "}
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain <a> forces a full reload so the Lodgify booking widget's one-time DOM scan runs fresh */}
                  <a href="/properties#availability" className="font-semibold text-primary underline-offset-2 hover:underline">
                    Book both for two couples, each with their own space.
                  </a>
                </p>
              )}
              {/* Where direct booking is on (the dev site; decided at build
                  time), guests book through our own pages, which also offer
                  the chalet next door. Production keeps Lodgify. */}
              {isDirectBookingEnabled() ? (
                <section id="book" className="mt-8 scroll-mt-24 rounded-2xl border border-border bg-background px-4 py-6 sm:px-8 sm:py-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Book {property.name}</h2>
                    {priceText && <p className="text-lg font-semibold text-foreground-strong">{priceText}</p>}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Pick your dates to see the full price, then book and pay securely by card.
                    {twin && ` If they're taken, we'll show you whether ${twin.name}, the identical chalet next door, is free.`}
                  </p>
                  <div className="mt-6">
                    <PropertyBooking slug={property.slug} reassurance={reassurance} />
                  </div>
                </section>
              ) : (
                <div className="mt-8">
                  {priceText && <p className="mb-3 text-lg font-semibold text-foreground-strong">{priceText}</p>}
                  <LodgifyBookingWidget rentalId={property.lodgifyRentalId} />
                  <ReassuranceStrip items={reassurance} className="mt-3" />
                </div>
              )}
              {twin && !isDirectBookingEnabled() && (
                <section className="mt-10 rounded-2xl border border-border bg-muted px-5 py-6 sm:px-8 sm:py-8">
                  <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                    Dates taken? Check both studio chalets
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {property.name} and {twin.name} are identical studio chalets side by side. Pick your dates to see
                    which is free, then book whichever suits.
                  </p>
                  <div className="mt-6">
                    <TwinChaletCalendar slug={property.slug} />
                  </div>
                </section>
              )}
            </div>
          ) : (
            <Link
              href="/contact"
              className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {`Enquire about ${property.name}`}
            </Link>
          )}
        </div>

        {property.floorPlan && (
          <section className="mt-16">
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">Floor Plan</h2>
            {/* The plan opens full size in a new tab, for zooming in on a phone. */}
            <a
              href={property.floorPlan.src}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-6 block overflow-hidden rounded-2xl border border-border ${property.floorPlan.width < property.floorPlan.height ? "max-w-xl" : ""}`}
            >
              <Image
                src={property.floorPlan.src}
                width={property.floorPlan.width}
                height={property.floorPlan.height}
                alt={property.floorPlan.alt}
                sizes={property.floorPlan.width < property.floorPlan.height ? "(min-width: 640px) 576px, 100vw" : "(min-width: 1152px) 1104px, 100vw"}
                className="h-auto w-full"
              />
            </a>
            <p className="mt-2 text-sm text-muted-foreground">Tap the plan to open it full size.</p>
          </section>
        )}

        {property.location && (
          <div className="mt-16 rounded-2xl border border-border bg-muted px-6 py-8 shadow-lg sm:px-10 sm:py-10">
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
              Where to Find Us
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Gamrie Chalets sits above Gardenstown on the Aberdeenshire
              coast, roughly:
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                <span>1 hour from Aberdeen</span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                <span>2 hours from Inverness Airport</span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                <span>20 minutes from Banff and Macduff</span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                <span>On the North East Coast 250 scenic route</span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent">•</span>
                <span>On the Malt Whisky Trail</span>
              </li>
            </ul>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Coastal walks, dolphin watching, distillery visits, and
              historic fishing villages are all within a short drive or an
              easy stroll.
            </p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${property.location.lat},${property.location.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Get Directions
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
