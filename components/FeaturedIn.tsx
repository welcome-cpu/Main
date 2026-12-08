import Image from "next/image";

const mentions = [
  {
    name: "Scottish Field",
    src: "/Scottish_Field_Logo_2 - Edited.png",
    width: 2123,
    height: 741,
    href: "https://www.scottishfield.co.uk/reviews/review-muckle-view-gardenstown/",
  },
  {
    name: "The Scotsman",
    src: "/The_Scotsman_Logo_og.png",
    width: 1200,
    height: 340,
    // "Head north for a clifftop retreat", The Scotsman, 18 Jul 2026 —
    // only accessible via PressReader's digital-edition reprint, not a
    // standalone scotsman.com article.
    href: "https://www.pressreader.com/uk/the-scotsman/20260718/283850105129638",
  },
  {
    name: "The Press and Journal",
    src: "/The_Press_and_Journal_logo.svg",
    width: 279,
    height: 209,
    href: "https://www.pressandjournal.co.uk/fp/lifestyle/travel/7104304/gamrie-chalets-travel-report-gardenstown/",
  },
  {
    name: "Homes & Interiors Scotland",
    src: "/H_IScotland_Logo.png",
    width: 420,
    height: 196,
    href: "https://homesandinteriorsscotland.com/2026/11/50-luxury-christmas-gifts-for-people-with-exceptional-taste/",
  },
  {
    name: "Take a Break",
    src: "/Take_a_Break.svg",
    width: 1000,
    height: 591,
  },
];

export default function FeaturedIn() {
  return (
    <section className="border-y border-border bg-surface px-6 py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="text-xs font-semibold tracking-[0.3em] text-accent uppercase">
          As Featured In
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-16 gap-y-10">
          {mentions.map((mention) => {
            const logo = (
              <Image
                src={mention.src}
                alt={`${mention.name} logo`}
                width={mention.width}
                height={mention.height}
                className="h-14 w-auto transition-transform hover:scale-105 sm:h-20"
              />
            );

            return mention.href ? (
              <a
                key={mention.name}
                href={mention.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${mention.name}`}
              >
                {logo}
              </a>
            ) : (
              <span key={mention.name} aria-label={mention.name}>
                {logo}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
