import "server-only";
import { TERMS_PATH } from "@/lib/booking/terms";
import { formatPence } from "@/lib/money";
import { bookingFactsBySlug } from "@/lib/pricing/from-prices";
import { properties } from "@/lib/properties";

export type ReassuranceItem = { text: string; href?: string; highlight?: boolean };

const pounds = (pence: number) => formatPence(pence).replace(/\.00$/, "");

// Fallback when the database can't be reached: the low end of the
// hand-maintained price range, e.g. "£104–£262" -> 10400.
const rangeLowPence = (range: string) => {
  const match = range.match(/£(\d+)/);
  return match ? Number(match[1]) * 100 : null;
};

/**
 * The line shown by every Book button:
 * "From £X/night · Free date changes · Dogs £40/stay · Book direct, best price".
 * Prices come from the live rates. With a slug it describes that property;
 * without, the lowest price across all of them.
 */
export async function reassuranceItems(
  slug?: string,
  { withPrice = true }: { withPrice?: boolean } = {},
): Promise<ReassuranceItem[]> {
  const facts = await bookingFactsBySlug();
  const scope = slug ? properties.filter((p) => p.slug === slug) : properties;

  const fromPrices = scope
    .map((p) => facts[p.slug]?.fromPence ?? rangeLowPence(p.priceRange))
    .filter((pence): pence is number => pence != null);
  const fromPence = fromPrices.length ? Math.min(...fromPrices) : null;

  // Only claim a dog fee when every property in scope welcomes dogs at the
  // same, known price.
  const dogFees = new Set(
    scope.map((p) => (p.dogFriendly ? facts[p.slug]?.petFeePence : undefined)),
  );
  const [dogFee] = dogFees;
  const showDogs = dogFees.size === 1 && typeof dogFee === "number" && dogFee > 0;

  return [
    ...(withPrice && fromPence ? [{ text: `From ${pounds(fromPence)}/night` }] : []),
    { text: "Free date changes", href: TERMS_PATH, highlight: true },
    ...(showDogs ? [{ text: `Dogs ${pounds(dogFee)}/stay` }] : []),
    { text: "Book direct, best price" },
  ];
}
