"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Two-part custom cursor: a fast dot and a lagging ring.
 * The ring expands and inverts over anything marked [data-cursor-hover].
 */
export default function Cursor() {
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const enabled = hasPointer && !reduced;

  const [variant, setVariant] = useState<"default" | "hover" | "drag">(
    "default",
  );
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  const ringX = useSpring(x, { stiffness: 260, damping: 26, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 260, damping: 26, mass: 0.5 });
  const dotX = useSpring(x, { stiffness: 1100, damping: 46, mass: 0.28 });
  const dotY = useSpring(y, { stiffness: 1100, damping: 46, mass: 0.28 });

  useEffect(() => {
    if (!enabled) {
      document.body.removeAttribute("data-cursor");
      return;
    }

    document.body.setAttribute("data-cursor", "on");

    const onMove = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };

    const onOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor-hover]",
      );
      if (el) {
        setVariant((el.dataset.cursorVariant as "drag") ?? "hover");
        setLabel(el.dataset.cursorLabel ?? "");
      } else {
        setVariant("default");
        setLabel("");
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
      document.body.removeAttribute("data-cursor");
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const ringSize = variant === "default" ? 34 : 92;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999]"
      style={{ opacity: visible ? 1 : 0, transition: "opacity .3s" }}
    >
      {/* Lagging ring */}
      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center rounded-full border"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          mixBlendMode: "difference",
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          backgroundColor:
            variant === "default" ? "rgba(246,244,241,0)" : "rgba(246,244,241,1)",
          borderColor:
            variant === "default"
              ? "rgba(246,244,241,.55)"
              : "rgba(246,244,241,0)",
        }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
      >
        {label ? (
          <span className="font-mono text-[9px] tracking-[0.2em] text-void uppercase">
            {label}
          </span>
        ) : null}
      </motion.div>

      {/* Leading dot */}
      <motion.div
        className="absolute top-0 left-0 rounded-full bg-blood"
        style={{
          x: dotX,
          y: dotY,
          translateX: "-50%",
          translateY: "-50%",
          width: 6,
          height: 6,
          boxShadow: "0 0 14px 2px rgba(255,0,51,.85)",
        }}
        animate={{ scale: variant === "default" ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
      />
    </div>
  );
}
