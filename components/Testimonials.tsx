import Marquee from "@/components/Marquee";
import { reviews } from "@/lib/reviews";
import { getGoogleReviews, type GoogleReview } from "@/lib/google-reviews";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Review/AggregateRating schema lives here, next to the reviews it
// describes, so it can only ever appear on a page where they're actually
// rendered — Google requires review markup to match visible content.
// Only our own reviews go in it: Google's guidelines don't allow marking
// up reviews taken from other sites (Google, Airbnb, …) as our own.
const reviewJsonLd = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: SITE_NAME,
  url: SITE_URL,
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: (
      reviews.reduce((sum, review) => sum + review.ratingValue, 0) / reviews.length
    ).toFixed(1),
    reviewCount: String(reviews.length),
  },
  review: reviews.map((review) => ({
    "@type": "Review",
    author: { "@type": "Person", name: review.name },
    datePublished: review.datePublished,
    name: review.title,
    reviewBody: review.text,
    reviewRating: {
      "@type": "Rating",
      ratingValue: String(review.ratingValue),
      bestRating: "5",
    },
  })),
};

// Cards share a fixed width so the scrolling line looks even.
const CARD_CLASS = "w-[min(22rem,calc(100vw-3rem))] shrink-0 text-left";

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <div className="text-oak" role="img" aria-label={`Rated ${rating} out of 5`}>
      <span aria-hidden>
        {"★".repeat(full)}
        <span className="opacity-30">{"★".repeat(5 - full)}</span>
      </span>
    </div>
  );
}

function GoogleMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

function GoogleReviewCard({
  review,
  className = CARD_CLASS,
}: {
  review: GoogleReview;
  /** Sizing; defaults to the fixed width used in the scrolling line. */
  className?: string;
}) {
  return (
    <div
      className={`${className} flex flex-col rounded-2xl border border-border bg-background p-8`}
    >
      <div className="flex items-center justify-between">
        <Stars rating={review.rating} />
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <GoogleMark />
          Google
        </span>
      </div>
      <p className="mt-4 line-clamp-[10] text-sm leading-relaxed text-muted-foreground">
        &ldquo;{review.text}&rdquo;
      </p>
      {review.reviewUrl && (
        <a
          href={review.reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 text-xs font-medium text-accent underline underline-offset-2"
        >
          Read on Google
        </a>
      )}
      <div className="mt-auto pt-6">
        <p className="text-sm font-medium text-foreground">
          {review.authorUrl ? (
            <a href={review.authorUrl} target="_blank" rel="noopener noreferrer">
              {review.author}
            </a>
          ) : (
            review.author
          )}
        </p>
        <p className="text-xs text-muted-foreground">{review.when}</p>
      </div>
    </div>
  );
}

export default async function Testimonials() {
  const google = await getGoogleReviews();

  return (
    <section className="bg-muted px-6 py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewJsonLd) }}
      />
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-xs font-semibold tracking-[0.3em] text-accent uppercase">
          What Our Guests Say About Gamrie Chalets
        </h2>
        <p className="mt-4 text-center text-base text-muted-foreground">
          Read why guests return to our clifftop chalets above the Moray
          Firth.
        </p>

        {google && (
          <div className="mt-6 flex justify-center">
            <a
              href={google.reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-border bg-background px-5 py-2 text-sm text-foreground transition-colors hover:border-accent"
            >
              <GoogleMark className="h-5 w-5" />
              <span className="font-semibold">{google.rating.toFixed(1)}</span>
              <Stars rating={google.rating} />
              <span className="text-muted-foreground">
                from {google.count} Google review{google.count === 1 ? "" : "s"}
              </span>
            </a>
          </div>
        )}

        {/* One line of cards that slowly scrolls (pausing on hover/touch)
            when they don't all fit. */}
        <Marquee className="mt-10" gap={24} speed={25}>
          {reviews.map((review) => (
            <div
              key={review.name}
              className={`${CARD_CLASS} flex flex-col rounded-2xl border border-border bg-background p-8`}
            >
              <Stars rating={review.ratingValue} />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {review.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{review.text}&rdquo;
              </p>
              <div className="mt-auto pt-6">
                <p className="text-sm font-medium text-foreground">{review.name}</p>
                <p className="text-xs text-muted-foreground">{review.context}</p>
              </div>
            </div>
          ))}
          {google?.reviews.map((review) => (
            <GoogleReviewCard
              key={`${review.author}-${review.publishTime}`}
              review={review}
            />
          ))}
        </Marquee>
      </div>
    </section>
  );
}

/**
 * Two Google reviews for a property page. The reviews are for Gamrie Chalets
 * as a whole, so every page gets them; ones that name this property come
 * first, and the heading only names the property when every review shown
 * does. Uses the same daily Google data as the homepage, so nothing extra is
 * fetched; renders nothing without Google data.
 */
export async function PropertyGoogleReviews({ propertyName }: { propertyName: string }) {
  const google = await getGoogleReviews();
  const name = propertyName.toLowerCase();
  const names = (text: string) => text.toLowerCase().includes(name);
  const all = google?.reviews ?? [];
  const shown = [...all.filter((r) => names(r.text)), ...all.filter((r) => !names(r.text))].slice(0, 2);
  if (!google || shown.length === 0) return null;
  const about = shown.every((r) => names(r.text)) ? propertyName : "Gamrie Chalets";

  return (
    <section aria-labelledby="property-reviews" className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="property-reviews" className="text-xl font-semibold text-foreground sm:text-2xl">
          What guests say about {about}
        </h2>
        {google.reviewsUrl && (
          <a
            href={google.reviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <GoogleMark />
            {google.rating.toFixed(1)} from {google.count} Google review{google.count === 1 ? "" : "s"}
          </a>
        )}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {shown.map((review) => (
          <GoogleReviewCard
            key={`${review.author}-${review.publishTime}`}
            review={review}
            className="text-left"
          />
        ))}
      </div>
    </section>
  );
}
