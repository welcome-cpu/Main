import Image from "next/image";
import Marquee from "@/components/Marquee";

type Mention = {
  name: string;
  src: string;
  width: number;
  height: number;
  href?: string;
};

const mentions: Mention[] = [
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
    <section className="border-y border-border bg-surface py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="px-6 text-xs font-semibold tracking-[0.3em] text-accent uppercase">
          As Featured In
        </h2>
        {/* All on one line; scrolls when it doesn't fit (phones, tablets). */}
        <Marquee className="mt-10 py-2">
          {mentions.map((mention) => {
            const logo = (
              <Image
                src={mention.src}
                alt={`${mention.name} logo`}
                width={mention.width}
                height={mention.height}
                className="h-14 w-auto max-w-none transition-transform hover:scale-105 sm:h-20"
              />
            );

            return (
              <div key={mention.name} className="flex shrink-0 items-center">
                {mention.href ? (
                  <a
                    href={mention.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${mention.name}`}
                  >
                    {logo}
                  </a>
                ) : (
                  logo
                )}
              </div>
            );
          })}
        </Marquee>
      </div>
    </section>
  );
}
