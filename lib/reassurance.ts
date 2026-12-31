import "server-only";
import { TERMS_PATH } from "@/lib/booking/terms";
import { formatPence } from "@/lib/money";
import { fromPricesBySlug, petFeesBySlug } from "@/lib/pricing/from-prices";
import { properties } from "@/lib/properties";

export type ReassuranceItem = { text: string; href?: string; highlight?: boolean };

const numberWords: Record<number, string> = { 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight" };

const pounds =(pence: number) => formatPence(pence).replace(/\.00$/, "");

/**
 * What a property page shows around its Book button:
 * - fromText: "From £165/night", worked out exactly as on the properties page
 *   (the live rates, falling back to the low end of the listed price range);
 * - items: "Dogs welcome (£40 per stay, not per dog) · Move your dates free, once, up to
 *   48 hours before arrival · Secure card payment", with the dog fee from the
 *   live pricing settings.
 */
export async function propertyBookingFacts(
  slug: string,
): Promise<{ fromText: string | null; perPersonText: string | null; items: ReassuranceItem[] }> {
  const property = properties.find((p) => p.slug === slug);
  if (!property) return { fromText: null, perPersonText: null, items: [] };

  const [fromPence, petFees] = await Promise.all([fromPricesBySlug(), petFeesBySlug()]);
  const from = fromPence[slug]
    ? pounds(fromPence[slug])
    : property.priceRange.split("–")[0];
  const petFee = petFees[slug];
  // For the bigger houses, the From price shared across a full house, e.g.
  // "about £17 per person per night when six share".
  const fromWholePence = fromPence[slug] ?? Math.round(Number(from?.replace(/[^0-9.]/g, "")) * 100);
  const perPersonText =
    property.sleeps > 2 && fromWholePence > 0
      ? `about £${Math.round(fromWholePence / property.sleeps / 100)} per person per night when ${numberWords[property.sleeps] ?? property.sleeps} share`
      : null;

  return {
    fromText: from ? `From ${from}/night` : null,
    perPersonText,
    items: [
      ...(property.dogFriendly
        ? [{ text: petFee ? `Dogs welcome (${pounds(petFee)} per stay, not per dog)` : "Dogs welcome" }]
        : []),
      {
        text: "Move your dates free, once, up to 48 hours before arrival",
        href: TERMS_PATH,
        highlight: true,
      },
      { text: "Secure card payment" },
    ],
  };
}
