"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Counter-based intro curtain. Fully self-contained: it never blocks paint of
 * the page beneath it, so if JS is slow the site is still usable.
 */
export default function Preloader() {
  const reduced = usePrefersReducedMotion();
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduced) {
      setDone(true);
      return;
    }

    let current = 0;
    const id = setInterval(() => {
      // Ease the counter so it decelerates toward 100.
      const remaining = 100 - current;
      current += Math.max(1, Math.round(remaining * 0.13));
      if (current >= 100) {
        current = 100;
        clearInterval(id);
        setTimeout(() => setDone(true), 520);
      }
      setCount(current);
    }, 34);

    return () => clearInterval(id);
  }, [reduced]);

  // Lock scroll while the curtain is up.
  useEffect(() => {
    if (reduced) return;
    document.documentElement.style.overflow = done ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [done, reduced]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[10000] flex flex-col justify-between overflow-hidden bg-void px-[5vw] py-[6vh]"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.87, 0, 0.13, 1] }}
        >
          {/* Sweeping red bar tied to progress */}
          <motion.div
            className="absolute top-0 left-0 h-full origin-left"
            style={{
              width: "100%",
              background:
                "linear-gradient(90deg,rgba(255,0,51,.16),rgba(255,94,43,.05),transparent)",
            }}
            animate={{ scaleX: count / 100 }}
            transition={{ ease: "linear", duration: 0.15 }}
          />

          <div className="relative flex items-start justify-between">
            <span className="eyebrow">Memblix Studio</span>
            <span className="eyebrow">Est. 2014</span>
          </div>

          <div className="relative flex flex-col gap-4">
            <motion.div
              className="h-px w-full origin-left bg-blood"
              animate={{ scaleX: count / 100 }}
              transition={{ ease: "linear", duration: 0.15 }}
            />
            <div className="flex items-end justify-between gap-6">
              <span className="font-display display-md text-grad-blood leading-none">
                Loading
              </span>
              <span className="font-mono text-[clamp(2.5rem,9vw,7rem)] leading-none tabular-nums text-bone">
                {String(count).padStart(3, "0")}
              </span>
            </div>
          </div>

          <div className="relative flex items-end justify-between">
            <span className="eyebrow max-w-[16ch]">
              Calibrating chaos parameters
            </span>
            <span className="eyebrow">
              <span className="text-blood">●</span> Live
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
