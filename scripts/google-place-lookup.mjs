// One-time lookup of your Google Business Profile's Place ID, for the Google
// reviews on the homepage.
//
// 1. Put your key in .env.local (in the project folder) on its own line:
//      GOOGLE_PLACES_API_KEY=your-key
// 2. From the project folder run:
//      node scripts/google-place-lookup.mjs                 (searches "Gamrie Chalets, Gardenstown")
//      node scripts/google-place-lookup.mjs "Other name"    (searches for something else)
//      node scripts/google-place-lookup.mjs --pick 2        (choose result 2 instead of 1)
//
// It lists what Google finds, with ratings, and saves the chosen place's
// GOOGLE_PLACE_ID into .env.local. The key is never printed, and goes only
// to Google.

import { existsSync, readFileSync, writeFileSync } from "node:fs";

const ENV_PATH = ".env.local";
const envText = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, "utf8") : "";
const fromFile = envText.match(/^GOOGLE_PLACES_API_KEY=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "");
const key = process.env.GOOGLE_PLACES_API_KEY || fromFile;

if (!key) {
  console.log(`No key found. Add this line to ${ENV_PATH} in the project folder, then run this again:`);
  console.log("  GOOGLE_PLACES_API_KEY=your-key");
  process.exit(1);
}

const args = process.argv.slice(2);
const pickAt = args.indexOf("--pick");
const pick = pickAt >= 0 ? Number(args[pickAt + 1]) : 1;
const query =
  args.filter((_, i) => i !== pickAt && i !== pickAt + 1).join(" ").trim() ||
  "Gamrie Chalets, Gardenstown";

const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": key,
    "X-Goog-FieldMask":
      "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount",
  },
  body: JSON.stringify({ textQuery: query, regionCode: "GB", languageCode: "en-GB" }),
});
const body = await res.json();
if (!res.ok) {
  console.log(`Google said no (${res.status}): ${body.error?.message ?? JSON.stringify(body)}`);
  console.log("Check the key is right and that the Places API (New) is enabled for it.");
  process.exit(1);
}

const places = (body.places ?? []).slice(0, 5);
if (places.length === 0) {
  console.log(`Nothing found for "${query}". Try the exact name shown on Google Maps.`);
  process.exit(1);
}

console.log(`Google results for "${query}":\n`);
places.forEach((p, i) => {
  const stars = p.rating ? `${p.rating}★ from ${p.userRatingCount} reviews` : "no reviews";
  console.log(`${i === pick - 1 ? "→" : " "} ${i + 1}. ${p.displayName?.text} — ${p.formattedAddress} (${stars})`);
});

const place = places[pick - 1];
if (!place) {
  console.log(`\nThere's no result ${pick}.`);
  process.exit(1);
}

const kept = envText
  .split(/\r?\n/)
  .filter((l) => !/^GOOGLE_PLACE_ID=/.test(l))
  .join("\n")
  .replace(/\n*$/, "\n");
writeFileSync(ENV_PATH, `${kept}GOOGLE_PLACE_ID=${place.id}\n`);

console.log(`\nSaved GOOGLE_PLACE_ID=${place.id} to ${ENV_PATH} (result ${pick}).`);
if (places.length > 1) {
  console.log("If that's the wrong one, run again with --pick and the right number.");
}
