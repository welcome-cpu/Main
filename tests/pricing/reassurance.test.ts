import { describe, expect, it, vi } from "vitest";

const data = vi.hoisted(() => ({
  from: {} as Record<string, number>,
  pets: {} as Record<string, number>,
}));
vi.mock("@/lib/pricing/from-prices", () => ({
  fromPricesBySlug: async () => data.from,
  petFeesBySlug: async () => data.pets,
}));

const { propertyBookingFacts } = await import("@/lib/reassurance");

// Live values, 8 Dec 2026.
const liveFrom = { "muckle-view": 16500, "mohr-rest": 16500, "murray-cottage": 10500 };
const livePets = { "muckle-view": 4000, "mohr-rest": 4000, "murray-cottage": 4000 };

describe("propertyBookingFacts", () => {
  it("gives the from-price and the reassurance line for a property", async () => {
    data.from = liveFrom;
    data.pets = livePets;
    const facts = await propertyBookingFacts("muckle-view");
    expect(facts.fromText).toBe("From £165/night");
    expect(facts.items.map((i) => i.text)).toEqual([
      "Dogs welcome (£40 per stay, not per dog)",
      "Move your dates free, once, up to 48 hours before arrival",
      "Secure card payment",
    ]);
    expect(facts.items[1]).toMatchObject({ href: "/faqs#cancellation", highlight: true });
  });

  it("uses each property's own price", async () => {
    data.from = liveFrom;
    expect((await propertyBookingFacts("murray-cottage")).fromText).toBe("From £105/night");
  });

  it("falls back like the properties page when the database is unavailable", async () => {
    data.from = {};
    data.pets = {};
    const facts = await propertyBookingFacts("murray-cottage");
    expect(facts.fromText).toBe("From £104/night");
    expect(facts.items[0].text).toBe("Dogs welcome");
  });

  it("returns nothing for an unknown property", async () => {
    expect(await propertyBookingFacts("nope")).toEqual({ fromText: null, items: [] });
  });
});
