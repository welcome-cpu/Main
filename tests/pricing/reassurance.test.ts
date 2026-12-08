import { describe, expect, it, vi } from "vitest";

const facts = vi.hoisted(() => ({ value: {} as Record<string, { fromPence: number | null; petFeePence: number }> }));
vi.mock("@/lib/pricing/from-prices", () => ({ bookingFactsBySlug: async () => facts.value }));

const { reassuranceItems } = await import("@/lib/reassurance");
const texts = async (slug?: string) => (await reassuranceItems(slug)).map((i) => i.text);

// Live values, 8 Dec 2026.
const live = {
  "muckle-view": { fromPence: 16500, petFeePence: 4000 },
  "mohr-rest": { fromPence: 16500, petFeePence: 4000 },
  "murray-cottage": { fromPence: 10500, petFeePence: 4000 },
};

describe("reassuranceItems", () => {
  it("site-wide: the lowest price across the properties", async () => {
    facts.value = live;
    expect(await texts()).toEqual([
      "From £105/night",
      "Free date changes",
      "Dogs £40/stay",
      "Book direct, best price",
    ]);
  });

  it("for one property: its own from-price", async () => {
    facts.value = live;
    expect((await texts("muckle-view"))[0]).toBe("From £165/night");
  });

  it("leaves out the dog fee when properties charge different amounts", async () => {
    facts.value = { ...live, "murray-cottage": { fromPence: 10500, petFeePence: 2500 } };
    expect(await texts()).not.toContain("Dogs £40/stay");
    expect(await texts("murray-cottage")).toContain("Dogs £25/stay");
  });

  it("falls back to the published price range without the database", async () => {
    facts.value = {};
    const items = await texts();
    expect(items[0]).toBe("From £104/night");
    expect(items).not.toContainEqual(expect.stringMatching(/^Dogs/));
  });
});
