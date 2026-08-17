"use client";

import { motion } from "motion/react";
import type { Variants } from "motion/react";

/**
 * Splits a string into words wrapped in overflow-hidden masks, then slides
 * each word up from below on viewport entry.
 *
 * Accessibility: the full phrase is exposed to screen readers via aria-label
 * and the visual fragments are hidden, so the text is never read letter-salad.
 */
export function RevealText({
  text,
  className = "",
  delay = 0,
  stagger = 0.055,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "span" | "h1" | "h2" | "h3" | "p" | "div";
}) {
  const words = text.split(" ");

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  const word: Variants = {
    hidden: { y: "115%", rotate: 3 },
    show: {
      y: "0%",
      rotate: 0,
      transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const MotionTag = motion[Tag] as typeof motion.span;

  return (
    <MotionTag
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-12%" }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom"
          /* Padding buys the mask headroom; the matching negative margin gives
             it straight back, so the box paints wider than it measures and the
             layout is untouched. Needed on BOTH edges: Anton's caps sit above
             the top of a sub-1em line box, so a flush top shaves them. */
          style={{
            paddingTop: "0.16em",
            marginTop: "-0.16em",
            paddingBottom: "0.12em",
            marginBottom: "-0.12em",
          }}
        >
          <motion.span variants={word} className="inline-block">
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

/**
 * Per-character entrance. Use for short strings only — one motion node per
 * character gets expensive fast.
 */
export function RevealChars({
  text,
  className = "",
  delay = 0,
  stagger = 0.028,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const chars = Array.from(text);

  return (
    <motion.span
      className={`inline-flex flex-wrap ${className}`}
      /* `vertical-align: bottom` is load-bearing: an inline-flex box otherwise
         reserves descent space below its baseline, which pushed this element
         ~0.5em into whatever followed it. */
      style={{ verticalAlign: "bottom" }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10%" }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      aria-label={text}
    >
      {chars.map((c, i) => (
        <span
          key={`${c}-${i}`}
          aria-hidden="true"
          className="inline-block overflow-hidden"
          /* See RevealText: headroom on both edges, handed back as negative
             margin so nothing shifts. Display caps overflow a tight line box
             at the top and this mask would otherwise clip them. */
          style={{
            paddingTop: "0.16em",
            marginTop: "-0.16em",
            paddingBottom: "0.1em",
            marginBottom: "-0.1em",
          }}
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: {
                y: "0%",
                opacity: 1,
                transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
              },
            }}
          >
            {c === " " ? " " : c}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** Simple fade-and-rise wrapper for blocks of content. */
export function FadeUp({
  children,
  delay = 0,
  y = 40,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
