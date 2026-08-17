"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** Wraps `v` into [min, max) so the track can loop without a seam. */
function wrap(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

/**
 * Four identical copies sit side by side, so the track is 400% of one copy
 * and translating by -25% lands copy 2 exactly where copy 1 started.
 */
const COPIES = 4;

/**
 * A marquee whose speed, direction and skew are driven by scroll velocity.
 *
 * Scroll down and it accelerates; scroll up and it reverses; stop and it
 * idles at `baseVelocity`. The skew is what sells it — the band leans into
 * the scroll like it has mass.
 */
export default function VelocityMarquee({
  children,
  baseVelocity = 2.4,
  className = "",
}: {
  children: React.ReactNode;
  /** Idle speed in % of one copy per second. */
  baseVelocity?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const baseX = useMotionValue(0);
  const direction = useRef(1);

  const reduced = usePrefersReducedMotion();
  const inView = useInView(hostRef, { margin: "200px 0px" });

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smooth = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  // Unclamped so fast scrolling keeps adding speed instead of flat-lining.
  const factor = useTransform(smooth, [0, 1200], [0, 5], { clamp: false });
  const skew = useTransform(smooth, [-2400, 2400], [6, -6], { clamp: true });

  const x = useTransform(baseX, (v) => `${wrap(-100 / COPIES, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced || !inView) return;

    let moveBy = direction.current * baseVelocity * (delta / 1000);

    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;

    // Scroll velocity multiplies the idle crawl rather than replacing it.
    moveBy += direction.current * moveBy * Math.abs(f);

    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div ref={hostRef} className={`overflow-hidden ${className}`}>
      <motion.div style={{ skewX: reduced ? 0 : skew }}>
        <motion.div className="flex w-max will-change-transform" style={{ x }}>
          {Array.from({ length: COPIES }).map((_, i) => (
            <div
              key={i}
              className="flex shrink-0 items-center"
              aria-hidden={i > 0 ? "true" : undefined}
            >
              {children}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
