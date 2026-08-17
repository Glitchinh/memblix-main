"use client";

import { motion, useScroll, useSpring } from "motion/react";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9997] h-[3px] w-full origin-left"
      style={{
        scaleX,
        background:
          "linear-gradient(90deg,#4a000d,#ff0033 40%,#ff5e2b 70%,#f6f4f1)",
        boxShadow: "0 0 18px rgba(255,0,51,.7)",
      }}
    />
  );
}
