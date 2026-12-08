import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getGoogleReviews } from "@/lib/google-reviews";

const place = {
  rating: 4.9,
  userRatingCount: 23,
  googleMapsUri: "https://maps.google.com/?cid=1",
  googleMapsLinks: { reviewsUri: "https://maps.google.com/?cid=1&reviews" },
  reviews: [
    {
      rating: 5,
      text: { text: "Translated" },
      originalText: { text: "  Stunning views, spotless chalet.  " },
      relativePublishTimeDescription: "a month ago",
      publishTime: "2026-11-01T10:00:00Z",
      googleMapsUri: "https://maps.google.com/review/1",
      authorAttribution: { displayName: "Alex", uri: "https://maps.google.com/contrib/1" },
    },
    { rating: 3, text: { text: "It was fine" }, publishTime: "2026-11-05T10:00:00Z" },
    { rating: 5, publishTime: "2026-11-06T10:00:00Z" },
    {
      rating: 4,
      text: { text: "Lovely stay" },
      publishTime: "2026-11-20T10:00:00Z",
      authorAttribution: { displayName: "Sam" },
    },
  ],
};

describe("getGoogleReviews", () => {
  beforeEach(() => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "test-key");
    vi.stubEnv("GOOGLE_PLACE_ID", "test-place");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns nothing when it isn't configured", async () => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    expect(await getGoogleReviews()).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("keeps 4-5 star reviews with text, newest first, in the original wording", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(place));
    const result = await getGoogleReviews();
    expect(result).toMatchObject({
      rating: 4.9,
      count: 23,
      reviewsUrl: "https://maps.google.com/?cid=1&reviews",
    });
    expect(result!.reviews.map((r) => r.author)).toEqual(["Sam", "Alex"]);
    expect(result!.reviews[1]).toMatchObject({
      text: "Stunning views, spotless chalet.",
      when: "a month ago",
      authorUrl: "https://maps.google.com/contrib/1",
    });
  });

  it("falls back quietly when Google errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 403 }));
    expect(await getGoogleReviews()).toBeNull();
  });
});
