"use client";

import { motion } from "motion/react";
import type { Variants } from "motion/react";

/**
 * Deterministic pseudo-random in [-1, 1] from an integer seed.
 *
 * Not Math.random(): the scatter has to be stable across re-renders, or a
 * parent state change mid-hover would teleport every glyph to a new spot.
 */
function jitter(i: number, salt: number) {
  const n = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return (n - Math.floor(n) - 0.5) * 2;
}

const container: Variants = {
  rest: {},
  shatter: { transition: { staggerChildren: 0.012 } },
};

const glyph: Variants = {
  rest: {
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 240, damping: 17, mass: 0.65 },
  },
  shatter: (i: number) => ({
    x: jitter(i, 1) * 32,
    y: jitter(i, 2) * 24,
    rotate: jitter(i, 3) * 24,
    scale: 1 + Math.abs(jitter(i, 4)) * 0.26,
    transition: { type: "spring", stiffness: 340, damping: 11, mass: 0.5 },
  }),
};

/**
 * Blows the characters apart on hover and springs them back on exit.
 * `whileTap` mirrors it so touch devices, which have no hover, still get it.
 */
export default function ShatterText({
  text,
  className = "",
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  as?: "span" | "h2" | "h3" | "p" | "div";
}) {
  const chars = Array.from(text);
  const MotionTag = motion[Tag] as typeof motion.span;

  return (
    <MotionTag
      className={`inline-block ${className}`}
      variants={container}
      initial="rest"
      animate="rest"
      whileHover="shatter"
      whileTap="shatter"
      aria-label={text}
    >
      {chars.map((c, i) => (
        <motion.span
          key={`${c}-${i}`}
          aria-hidden="true"
          custom={i}
          variants={glyph}
          className="inline-block will-change-transform"
        >
          {c === " " ? " " : c}
        </motion.span>
      ))}
    </MotionTag>
  );
}
