import { Fragment } from "react";
import type { ReassuranceItem } from "@/lib/reassurance";

/**
 * "From £X/night · Free date changes · Dogs £40 per stay, not per dog · Book direct, best
 * price", shown by the Book buttons. Each item stays whole when the line wraps.
 */
export default function ReassuranceStrip({
  items,
  newTab = false,
  className = "",
}: {
  items: ReassuranceItem[];
  /** Open links in a new tab, e.g. so a guest keeps the dates they picked. */
  newTab?: boolean;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <p className={`text-xs leading-relaxed text-muted-foreground ${className}`}>
      {items.map((item, i) => (
        <Fragment key={item.text}>
          {i > 0 && <span aria-hidden> · </span>}
          {item.highlight ? (
            <Highlight item={item} newTab={newTab} />
          ) : (
            <span className="whitespace-nowrap">
              {item.href ? (
                <a href={item.href} target={newTab ? "_blank" : undefined} className="underline decoration-border underline-offset-2 hover:text-foreground">
                  {item.text}
                </a>
              ) : (
                item.text
              )}
            </span>
          )}
        </Fragment>
      ))}
    </p>
  );
}

/** A selling point that should catch the eye: a green tick badge. */
function Highlight({ item, newTab }: { item: ReassuranceItem; newTab: boolean }) {
  const badge = (
    <>
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0">
        <path
          fillRule="evenodd"
          d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0z"
          clipRule="evenodd"
        />
      </svg>
      {item.text}
    </>
  );
  const className =
    "inline-flex items-start gap-1 rounded-2xl bg-green-100 px-2.5 py-0.5 text-left font-semibold text-green-900 ring-1 ring-green-300";
  return item.href ? (
    <a
      href={item.href}
      target={newTab ? "_blank" : undefined}
      className={`${className} transition-colors hover:bg-green-200`}
    >
      {badge}
    </a>
  ) : (
    <span className={className}>{badge}</span>
  );
}
