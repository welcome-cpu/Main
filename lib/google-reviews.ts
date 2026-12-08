import "server-only";

// Live Google reviews for the homepage, from the Google Places API (New).
// Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID (find the ID with
// `node scripts/google-place-lookup.mjs`). Without them, or if Google is
// unreachable, this returns null and the page shows only our own reviews.

export type GoogleReview = {
  author: string;
  authorUrl?: string;
  rating: number;
  text: string;
  when: string; // Google's own wording, e.g. "2 months ago"
  publishTime: string;
  reviewUrl?: string;
};

export type GoogleReviews = {
  rating: number;
  count: number;
  mapsUrl?: string;
  reviewsUrl?: string;
  reviews: GoogleReview[];
};

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: { reviewsUri?: string };
  reviews?: {
    rating?: number;
    text?: { text?: string };
    originalText?: { text?: string };
    relativePublishTimeDescription?: string;
    publishTime?: string;
    googleMapsUri?: string;
    authorAttribution?: { displayName?: string; uri?: string };
  }[];
};

// Refresh at most once a day: reviews don't change often, and it keeps the
// API usage far inside Google's free monthly allowance.
const REVALIDATE_SECONDS = 60 * 60 * 24;

// Only show glowing reviews with something written in them.
const MIN_RATING = 4;

export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) return null;

  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en-GB&regionCode=GB`,
      {
        headers: {
          "X-Goog-Api-Key": key,
          "X-Goog-FieldMask":
            "rating,userRatingCount,googleMapsUri,googleMapsLinks.reviewsUri,reviews",
        },
        next: { revalidate: REVALIDATE_SECONDS, tags: ["google-reviews"] },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) {
      console.error(`Google reviews: Places API returned ${res.status}`);
      return null;
    }

    const place = (await res.json()) as PlacesResponse;
    if (!place.rating || !place.userRatingCount) return null;

    const reviews = (place.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName ?? "Google user",
        authorUrl: r.authorAttribution?.uri,
        rating: r.rating ?? 0,
        text: (r.originalText?.text ?? r.text?.text ?? "").trim(),
        when: r.relativePublishTimeDescription ?? "",
        publishTime: r.publishTime ?? "",
        reviewUrl: r.googleMapsUri,
      }))
      .filter((r) => r.rating >= MIN_RATING && r.text.length > 0)
      .sort((a, b) => b.publishTime.localeCompare(a.publishTime));

    return {
      rating: place.rating,
      count: place.userRatingCount,
      mapsUrl: place.googleMapsUri,
      reviewsUrl: place.googleMapsLinks?.reviewsUri ?? place.googleMapsUri,
      reviews,
    };
  } catch (error) {
    console.error("Google reviews: fetch failed", error);
    return null;
  }
}
