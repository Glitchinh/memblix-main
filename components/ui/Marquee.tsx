"use client";

import { Children, type ReactNode } from "react";

/**
 * CSS-only infinite marquee. The children are rendered twice and the track is
 * translated -50%, so the loop is seamless with no JS measuring.
 */
export default function Marquee({
  children,
  duration = 32,
  direction = "left",
  pauseOnHover = false,
  className = "",
  gap = "3rem",
}: {
  children: ReactNode;
  /** seconds for one full pass */
  duration?: number;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  className?: string;
  gap?: string;
}) {
  const items = Children.toArray(children);

  return (
    <div
      className={`marquee-host relative flex overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <div
        className="marquee-track"
        data-dir={direction}
        data-pause={pauseOnHover ? "true" : "false"}
        style={
          {
            "--marquee-duration": `${duration}s`,
            gap,
            paddingRight: gap,
          } as React.CSSProperties
        }
      >
        {items.map((child, i) => (
          <div key={`a-${i}`} className="flex shrink-0 items-center">
            {child}
          </div>
        ))}
        {items.map((child, i) => (
          <div key={`b-${i}`} className="flex shrink-0 items-center">
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
