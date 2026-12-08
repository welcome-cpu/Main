import { Fragment } from "react";
import type { ReassuranceItem } from "@/lib/reassurance";

/**
 * "From £X/night · Free date changes · Dogs £40/stay · Book direct, best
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
          <span className="whitespace-nowrap">
            {item.href ? (
              <a href={item.href} target={newTab ? "_blank" : undefined} className="underline decoration-border underline-offset-2 hover:text-foreground">
                {item.text}
              </a>
            ) : (
              item.text
            )}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
