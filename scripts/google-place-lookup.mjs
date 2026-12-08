// One-time lookup of your Google Business Profile's Place ID, for the Google
// reviews on the homepage. Run it yourself in a terminal, from the project
// folder:
//
//   node scripts/google-place-lookup.mjs
//
// It asks for your Google Places API key, searches Google for your business,
// shows the rating and review count it finds so you can check it's the right
// one, and prints the GOOGLE_* settings to add to Vercel. It can also save
// them to .env.local for local testing. The key goes only to Google and, if
// you choose, into .env.local.

import { createInterface } from "node:readline";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, (a) => resolve(a.trim())));

const key = process.env.GOOGLE_PLACES_API_KEY || (await ask("Google Places API key: "));
if (!key) {
  console.log("No key given.");
  process.exit(1);
}

const query =
  (await ask('Search for (Enter for "Gamrie Chalets, Gardenstown"): ')) ||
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
  console.log(`\nGoogle said no (${res.status}): ${body.error?.message ?? JSON.stringify(body)}`);
  console.log("Check the key is right and that the Places API (New) is enabled for it.");
  process.exit(1);
}

const places = body.places ?? [];
if (places.length === 0) {
  console.log("\nNothing found. Try the exact name shown on Google Maps.");
  process.exit(1);
}

console.log("");
places.slice(0, 5).forEach((p, i) => {
  const stars = p.rating ? `${p.rating}★ from ${p.userRatingCount} reviews` : "no reviews";
  console.log(`${i + 1}. ${p.displayName?.text} — ${p.formattedAddress} (${stars})`);
});

const pick = Number((await ask("\nWhich one is yours? [1]: ")) || "1");
const place = places[pick - 1];
if (!place) {
  console.log("Not a valid choice.");
  process.exit(1);
}

const lines = [`GOOGLE_PLACES_API_KEY=${key}`, `GOOGLE_PLACE_ID=${place.id}`];
console.log(`\nAdd these to Vercel (Preview for dev, Production for live):\n`);
console.log(`  GOOGLE_PLACES_API_KEY=<the key you just entered>`);
console.log(`  GOOGLE_PLACE_ID=${place.id}\n`);

if ((await ask("Also save them to .env.local for local testing? [y/N]: ")).toLowerCase() === "y") {
  const path = ".env.local";
  let env = existsSync(path) ? readFileSync(path, "utf8") : "";
  env = env
    .split(/\r?\n/)
    .filter((l) => !/^GOOGLE_(PLACES_API_KEY|PLACE_ID)=/.test(l))
    .join("\n")
    .replace(/\n*$/, "\n");
  writeFileSync(path, `${env}${lines.join("\n")}\n`);
  console.log("Saved to .env.local.");
}

rl.close();
