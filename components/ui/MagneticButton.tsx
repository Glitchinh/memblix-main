"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";

type Props = {
  children: React.ReactNode;
  /** How far the element is pulled toward the cursor, in px. */
  strength?: number;
  className?: string;
  href?: string;
  onClick?: () => void;
  cursorLabel?: string;
};

/**
 * Wraps a button or link so it leans toward the pointer while hovered,
 * then springs back on exit.
 */
export default function MagneticButton({
  children,
  strength = 22,
  className = "",
  href,
  onClick,
  cursorLabel,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const active = hasPointer && !reduced;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 240, damping: 18, mass: 0.4 });
  const y = useSpring(my, { stiffness: 240, damping: 18, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active) return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    mx.set(Math.max(-1, Math.min(1, dx)) * strength);
    my.set(Math.max(-1, Math.min(1, dy)) * strength);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const inner = (
    <motion.div
      style={{ x, y }}
      whileTap={{ scale: 0.95 }}
      className="inline-flex"
    >
      {children}
    </motion.div>
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-flex ${className}`}
      data-cursor-hover
      data-cursor-label={cursorLabel}
    >
      {href ? (
        <a href={href} className="inline-flex">
          {inner}
        </a>
      ) : (
        <button type="button" onClick={onClick} className="inline-flex">
          {inner}
        </button>
      )}
    </div>
  );
}
