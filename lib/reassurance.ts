import "server-only";
import { TERMS_PATH } from "@/lib/booking/terms";
import { formatPence } from "@/lib/money";
import { fromPricesBySlug, petFeesBySlug } from "@/lib/pricing/from-prices";
import { properties } from "@/lib/properties";

export type ReassuranceItem = { text: string; href?: string; highlight?: boolean };

const pounds = (pence: number) => formatPence(pence).replace(/\.00$/, "");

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
): Promise<{ fromText: string | null; items: ReassuranceItem[] }> {
  const property = properties.find((p) => p.slug === slug);
  if (!property) return { fromText: null, items: [] };

  const [fromPence, petFees] = await Promise.all([fromPricesBySlug(), petFeesBySlug()]);
  const from = fromPence[slug]
    ? pounds(fromPence[slug])
    : property.priceRange.split("–")[0];
  const petFee = petFees[slug];

  return {
    fromText: from ? `From ${from}/night` : null,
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
