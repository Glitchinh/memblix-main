"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}=+*^?#";

/**
 * Decodes text glyph-by-glyph out of random noise.
 *
 * `trigger: "hover"` replays on pointer enter; `trigger: "view"` plays once
 * when the element scrolls into view.
 */
export default function ScrambleText({
  text,
  className = "",
  speed = 34,
  revealEvery = 3,
  trigger = "hover",
}: {
  text: string;
  className?: string;
  /** ms between frames */
  speed?: number;
  /** frames required to lock in each character */
  revealEvery?: number;
  trigger?: "hover" | "view";
}) {
  const [output, setOutput] = useState(text);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const stop = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  const run = useCallback(() => {
    if (reduced) return;
    stop();

    let frame = 0;
    const chars = Array.from(text);

    timer.current = setInterval(() => {
      const locked = Math.floor(frame / revealEvery);

      setOutput(
        chars
          .map((c, i) => {
            if (c === " ") return " ";
            if (i < locked) return c;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
          })
          .join(""),
      );

      frame += 1;
      if (locked >= chars.length) {
        setOutput(text);
        stop();
      }
    }, speed);
  }, [text, speed, revealEvery, reduced, stop]);

  // Play once on scroll-in when configured that way.
  useEffect(() => {
    if (trigger !== "view" || reduced) return;
    const node = hostRef.current;
    if (!node) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [trigger, run, reduced]);

  useEffect(() => stop, [stop]);

  return (
    <span
      ref={hostRef}
      className={className}
      onMouseEnter={trigger === "hover" ? run : undefined}
      aria-label={text}
    >
      {/* Reserve the final width so scrambling never reflows the layout. */}
      <span aria-hidden="true" className="inline-block">
        {output}
      </span>
    </span>
  );
}
