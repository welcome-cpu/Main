import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ImageProtection from "@/components/ImageProtection";
import MobileBookBar from "@/components/MobileBookBar";
import { isDirectBookingEnabled } from "@/lib/booking/feature";
import { reassuranceItems } from "@/lib/reassurance";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// The reassurance strip by the Book buttons shows "From £X/night" from the
// live rates; refresh pages hourly so it keeps up with rate changes.
export const revalidate = 3600;

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
// Only fire GA on the actual production deployment, so preview builds and
// local dev don't pollute real traffic data with test/bot pageviews.
const GA_ENABLED = Boolean(GA_MEASUREMENT_ID) && process.env.VERCEL_ENV === "production";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = {
  default: "Luxury Dog-Friendly Self-Catering, Aberdeenshire | Gamrie Chalets",
  template: "%s | Gamrie Chalets",
};

const description =
  "Luxury dog-friendly self-catering above Gardenstown, with Moray Firth views, coastal walks, and log-burner evenings. Check availability at Gamrie Chalets.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  // Belt-and-suspenders alongside robots.ts: any non-production deploy
  // (Vercel previews, branch aliases) also gets a page-level noindex, so a
  // preview URL can't end up indexed even if something links to it before
  // a crawler ever reads robots.txt.
  ...(process.env.VERCEL_ENV !== "production" && {
    robots: { index: false, follow: false },
  }),
  openGraph: {
    title,
    description,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const lodgingBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: SITE_NAME,
  description,
  url: SITE_URL,
  email: "welcome@gamriechalets.co.uk",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Gardenstown",
    addressRegion: "Aberdeenshire",
    addressCountry: "GB",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 57.670563223386880,
    longitude: -2.337134626983644,
  },
  // Listed nightly rate range across both bookable chalets (Lodgify
  // original_min/max_price, checked 2026-08-29).
  priceRange: "£104–£295",
  image: [
    `${SITE_URL}/7907_Gamrie_High_158.jpg`,
    `${SITE_URL}/78491_Murray-002.jpg`,
  ],
  amenityFeature: [
    { "@type": "LocationFeatureSpecification", name: "Dog-Friendly" },
    { "@type": "LocationFeatureSpecification", name: "Log Burner" },
    { "@type": "LocationFeatureSpecification", name: "On-Site EV Charging" },
    { "@type": "LocationFeatureSpecification", name: "Clifftop Sea Views" },
  ],
  subjectOf: [
    {
      "@type": "CreativeWork",
      headline: "Win a luxurious one-night stay for two at Gamrie Chalets",
      url: "https://www.scottishfield.co.uk/competitions/win-a-luxurious-one-night-stay-for-two-at-gamrie-chalets/",
      publisher: { "@type": "Organization", name: "Scottish Field" },
    },
  ],
  // Review/AggregateRating deliberately live only on the homepage, next to
  // the <Testimonials> component (see components/Testimonials.tsx) —
  // Google requires review markup to match reviews genuinely shown on the
  // page, and this layout renders on every route.
};

// "cover" lets the mobile booking bar use the iPhone safe-area inset.
export const viewport: Viewport = { viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // "From £X/night · Free date changes · …" by the Book buttons, site-wide.
  const reassurance = await reassuranceItems();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {GA_ENABLED && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(lodgingBusinessJsonLd) }}
        />
        <ImageProtection />
        <Header reassurance={reassurance} />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileBookBar chaletBookingOnPage={isDirectBookingEnabled()} reassurance={reassurance} />
        <SpeedInsights />
      </body>
    </html>
  );
}
