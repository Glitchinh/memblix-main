"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";

type Burst = { id: number; x: number; y: number };

const SPARKS = 8;
const LIFETIME = 900;
/** Hard cap on simultaneous bursts — a rapid click-storm shouldn't pile up. */
const MAX_LIVE = 4;

/**
 * Emits a shockwave ring plus a ring of sparks wherever the visitor clicks.
 * Mounted once, globally; purely decorative and never intercepts pointers.
 */
export default function ClickBurst() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const seq = useRef(0);
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const onDown = (e: PointerEvent) => {
      // Primary button / single-finger taps only.
      if (e.button !== 0) return;

      seq.current += 1;
      const id = seq.current;
      setBursts((prev) =>
        [...prev, { id, x: e.clientX, y: e.clientY }].slice(-MAX_LIVE),
      );

      const timer = setTimeout(() => {
        timers.current.delete(timer);
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, LIFETIME);
      timers.current.add(timer);
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      for (const t of timers.current) clearTimeout(t);
      timers.current.clear();
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] overflow-hidden"
    >
      <AnimatePresence>
        {bursts.map((b) => (
          <div
            key={b.id}
            className="absolute"
            style={{ left: b.x, top: b.y }}
          >
            {/* Shockwave */}
            <motion.span
              className="absolute rounded-full border border-blood"
              style={{ translateX: "-50%", translateY: "-50%" }}
              initial={{ width: 0, height: 0, opacity: 0.9 }}
              animate={{ width: 220, height: 220, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            />
            {/* Inner flash */}
            <motion.span
              className="absolute rounded-full"
              style={{
                translateX: "-50%",
                translateY: "-50%",
                background:
                  "radial-gradient(circle,rgba(255,94,43,.85),rgba(255,0,51,.35) 55%,transparent 72%)",
              }}
              initial={{ width: 10, height: 10, opacity: 1 }}
              animate={{ width: 90, height: 90, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            {/* Sparks */}
            {Array.from({ length: SPARKS }).map((_, i) => {
              const angle = (i / SPARKS) * Math.PI * 2;
              const dist = 46 + (i % 3) * 16;
              return (
                <motion.span
                  key={i}
                  className="absolute h-[3px] w-[3px] rounded-full bg-flare"
                  style={{ translateX: "-50%", translateY: "-50%" }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    opacity: 0,
                    scale: 0.4,
                  }}
                  transition={{
                    duration: 0.6 + (i % 3) * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
