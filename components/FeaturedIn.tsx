"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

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

// Marquee speed, in pixels per second.
const SCROLL_SPEED = 40;

function LogoSet({
  hidden = false,
  trailingGap = false,
}: {
  hidden?: boolean;
  trailingGap?: boolean;
}) {
  return (
    <ul
      className={`flex shrink-0 items-center gap-x-10 ${trailingGap ? "pr-10" : ""}`}
      aria-hidden={hidden || undefined}
    >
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
          <li key={mention.name} className="shrink-0">
            {mention.href ? (
              <a
                href={mention.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${mention.name}`}
                tabIndex={hidden ? -1 : undefined}
              >
                {logo}
              </a>
            ) : (
              <span aria-label={hidden ? undefined : mention.name}>{logo}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * All the logos sit on one line. When the line is wider than the screen
 * (phones, tablets) it turns into a slowly scrolling, looping strip;
 * visitors who prefer reduced motion can swipe it instead.
 */
export default function FeaturedIn() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [duration, setDuration] = useState(30);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const set = setRef.current;
    if (!viewport || !set) return;

    const measure = () => {
      // While scrolling, the set carries a trailing gap before the repeated
      // copy; leave it out when deciding whether the logos fit.
      const list = set.firstElementChild as HTMLElement | null;
      const trailing = list ? parseFloat(getComputedStyle(list).paddingRight) : 0;
      const setWidth = set.scrollWidth;
      const fits = setWidth - trailing <= viewport.clientWidth;
      setOverflowing(!fits);
      setDuration(Math.max(15, setWidth / SCROLL_SPEED));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(set);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="border-y border-border bg-surface py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="px-6 text-xs font-semibold tracking-[0.3em] text-accent uppercase">
          As Featured In
        </h2>
        <div
          ref={viewportRef}
          className="featured-viewport mt-10 overflow-hidden py-2"
        >
          <div
            className={`flex w-max ${
              overflowing ? "featured-marquee" : "mx-auto"
            }`}
            style={
              overflowing
                ? ({ "--featured-duration": `${duration}s` } as CSSProperties)
                : undefined
            }
          >
            <div ref={setRef} className="flex shrink-0">
              <LogoSet trailingGap={overflowing} />
            </div>
            {overflowing && <LogoSet hidden trailingGap />}
          </div>
        </div>
      </div>
    </section>
  );
}
