import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { GoogleReviews } from "@/lib/google-reviews";

const google = vi.hoisted(() => ({ value: null as GoogleReviews | null }));
vi.mock("@/lib/google-reviews", () => ({ getGoogleReviews: async () => google.value }));

const { PropertyGoogleReviews } = await import("@/components/Testimonials");

const review = (author: string, text: string, publishTime: string) => ({
  author,
  rating: 5,
  text,
  when: "a month ago",
  publishTime,
});

const render = async (propertyName: string) => {
  const element = await PropertyGoogleReviews({ propertyName });
  return element ? renderToStaticMarkup(element) : "";
};

describe("PropertyGoogleReviews", () => {
  it("shows up to two reviews that name the property", async () => {
    google.value = {
      rating: 5,
      count: 3,
      reviewsUrl: "https://maps.google.com/?cid=1",
      reviews: [
        review("Ann", "Muckle View is an absolute delight", "2026-11-03"),
        review("Ben", "Loved our stay at MUCKLE VIEW", "2026-11-02"),
        review("Cat", "Muckle View exceeded expectations", "2026-11-01"),
        review("Dan", "Lovely spot above Gardenstown", "2026-10-01"),
      ],
    };
    const html = await render("Muckle View");
    expect(html).toContain("What guests say about Muckle View");
    expect(html).toContain("Ann");
    expect(html).toContain("Ben");
    expect(html).not.toContain("Cat");
    expect(html).not.toContain("Dan");
    expect(html).toContain("5.0 from 3 Google reviews");
  });

  it("still shows two reviews, about Gamrie Chalets, when none names the property", async () => {
    const html = await render("Mohr Rest");
    expect(html).toContain("What guests say about Gamrie Chalets");
    expect(html).toContain("Ann");
    expect(html).toContain("Ben");
    expect(html).not.toContain("Cat");
  });

  it("puts a review naming the property first, and then reviews in general", async () => {
    google.value = {
      rating: 5,
      count: 3,
      reviews: [
        review("Ann", "Muckle View is an absolute delight", "2026-11-03"),
        review("Eve", "Murray Cottage had room for all of us", "2026-10-15"),
        review("Dan", "Lovely spot above Gardenstown", "2026-10-01"),
      ],
    };
    const html = await render("Murray Cottage");
    expect(html.indexOf("Eve")).toBeGreaterThan(-1);
    expect(html.indexOf("Eve")).toBeLessThan(html.indexOf("Ann"));
    expect(html).not.toContain("Dan");
    expect(html).toContain("What guests say about Gamrie Chalets");
  });

  it("shows nothing without Google data", async () => {
    google.value = null;
    expect(await render("Muckle View")).toBe("");
  });
});
