"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/**
 * Lays its children out on one line. When they're wider than the space
 * available, the line turns into a slowly scrolling loop that pauses while
 * someone hovers over, touches or tabs into it. Visitors who prefer reduced
 * motion get a swipeable row instead.
 */
export default function Marquee({
  children,
  gap = 40,
  speed = 40,
  className = "",
}: {
  children: ReactNode;
  /** Space between items, in pixels. */
  gap?: number;
  /** Scroll speed, in pixels per second. */
  speed?: number;
  className?: string;
}) {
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
      // copy; leave it out when deciding whether the items fit.
      const trailing = parseFloat(getComputedStyle(set).paddingRight) || 0;
      const setWidth = set.scrollWidth;
      setOverflowing(setWidth - trailing > viewport.clientWidth);
      setDuration(Math.max(15, setWidth / speed));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(set);
    return () => observer.disconnect();
  }, [speed]);

  const setStyle: CSSProperties = {
    gap: `${gap}px`,
    paddingRight: overflowing ? `${gap}px` : 0,
  };

  return (
    <div ref={viewportRef} className={`marquee-viewport overflow-hidden ${className}`}>
      <div
        className={`flex w-max ${overflowing ? "marquee-track" : "mx-auto"}`}
        style={
          overflowing
            ? ({ "--marquee-duration": `${duration}s` } as CSSProperties)
            : undefined
        }
      >
        <div ref={setRef} className="flex shrink-0 items-stretch" style={setStyle}>
          {children}
        </div>
        {overflowing && (
          <div className="flex shrink-0 items-stretch" style={setStyle} aria-hidden inert>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
