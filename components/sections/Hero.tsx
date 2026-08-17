"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "motion/react";
import GradientMesh from "@/components/ui/GradientMesh";
import Marquee from "@/components/ui/Marquee";
import MagneticButton from "@/components/ui/MagneticButton";
import { RevealChars } from "@/components/ui/RevealText";
import { BRAND } from "@/lib/data";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Parallax layers driven by scroll.
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const meshY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const blur = useTransform(scrollYProgress, [0, 1], ["blur(0px)", "blur(9px)"]);

  // Pointer parallax.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 22 });
  const sy = useSpring(py, { stiffness: 90, damping: 22 });
  const tiltX = useTransform(sy, [-0.5, 0.5], [7, -7]);
  const tiltY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const shiftX = useTransform(sx, [-0.5, 0.5], [-26, 26]);
  const shiftY = useTransform(sy, [-0.5, 0.5], [-16, 16]);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!hasPointer || reduced) return;
    px.set(e.clientX / window.innerWidth - 0.5);
    py.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-32 pb-8"
    >
      {/* Gradient mesh */}
      <motion.div style={{ y: meshY }} className="absolute inset-0 -z-20">
        <GradientMesh blobCount={7} opacity={0.9} speed={0.16} />
      </motion.div>

      {/* Vignette + grid */}
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines opacity-40" />
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(90% 70% at 50% 45%, transparent 20%, rgba(4,4,5,.72) 72%, #040405 100%)",
        }}
      />

      {/* Scanline sweep */}
      {!reduced && (
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div
            className="h-[38vh] w-full animate-scan"
            style={{
              background:
                "linear-gradient(180deg,transparent,rgba(255,0,51,.07),transparent)",
            }}
          />
        </div>
      )}

      {/* ---- Top meta row ---- */}
      <motion.div
        style={{ opacity: fade }}
        className="relative z-10 flex flex-wrap items-start justify-between gap-6 px-[5vw]"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1, duration: 0.9 }}
          className="max-w-[24ch]"
        >
          <p className="eyebrow leading-relaxed">
            Independent creative agency
            <br />
            <span className="text-bone/70">{BRAND.location}</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.25, duration: 0.9 }}
          className="hidden max-w-[28ch] text-right sm:block"
        >
          <p className="font-body text-sm leading-relaxed text-dust">
            We build brands that behave like{" "}
            <span className="font-editorial italic text-bone">events</span> —
            impossible to scroll past, impossible to forget.
          </p>
        </motion.div>
      </motion.div>

      {/* ---- The wordmark ---- */}
      <motion.div
        style={{ y: titleY, scale: titleScale, opacity: fade, filter: blur }}
        className="relative z-10 px-[5vw]"
      >
        <motion.div
          style={{
            rotateX: hasPointer && !reduced ? tiltX : 0,
            rotateY: hasPointer && !reduced ? tiltY : 0,
            transformPerspective: 1400,
          }}
          className="origin-center"
        >
          {/* Eyebrow line */}
          <div className="mb-4 flex items-center gap-4 sm:mb-6">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 2, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="h-px flex-1 origin-left bg-gradient-to-r from-blood via-flare to-transparent"
            />
            <span className="eyebrow shrink-0">{BRAND.tagline}</span>
          </div>

          {/* MEMBLIX */}
          <h1 className="font-display display-xl relative">
            <span className="sr-only">
              Memblix — chaos, engineered. Independent creative agency.
            </span>
            <motion.span
              style={{ x: shiftX, y: shiftY }}
              aria-hidden="true"
              className="block text-white"
            >
              MEMBLIX
            </motion.span>
          </h1>

          {/* Sub-line */}
          <div className="mt-5 flex flex-col gap-6 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[30ch] font-display text-[clamp(1.1rem,2.4vw,2rem)] leading-[1.05] text-white">
              <RevealChars text="STRATEGY. DESIGN." />
              <br />
              <RevealChars text="MOTION. MOMENTUM." delay={0.25} />
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton href="#work" cursorLabel="View">
                <span className="glow-red flex items-center gap-3 rounded-full bg-gradient-to-r from-blood to-flare px-7 py-4 font-mono text-[11px] tracking-[0.2em] text-void uppercase">
                  See the work
                  <span aria-hidden="true">→</span>
                </span>
              </MagneticButton>

              <MagneticButton href="#services" strength={14}>
                <span className="btn-fill flex items-center gap-3 rounded-full border border-bone/20 px-7 py-4 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-500 hover:border-transparent hover:text-void">
                  What we do
                </span>
              </MagneticButton>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ---- Bottom rail ---- */}
      <motion.div style={{ opacity: fade }} className="relative z-10">
        <div className="mb-5 flex items-center justify-between gap-6 px-[5vw]">
          <div className="flex items-center gap-3">
            <motion.span
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
              className="font-mono text-xs text-blood"
              aria-hidden="true"
            >
              ↓
            </motion.span>
            <span className="eyebrow">Scroll</span>
          </div>
          <span className="eyebrow hidden md:block">
            Booking Q4 2026 · 2 slots left
          </span>
        </div>

        {/* Ticker strip */}
        <div className="relative border-y border-bone/10 bg-carbon/40 py-3 backdrop-blur-sm">
          <Marquee duration={26} gap="2.5rem">
            {[
              "Brand Warfare",
              "Kinetic Motion",
              "Digital Experience",
              "Growth Engine",
              "Content Machine",
            ].map((w) => (
              <span
                key={w}
                className="flex items-center gap-6 font-mono text-[11px] tracking-[0.24em] whitespace-nowrap uppercase text-bone/70"
              >
                {w}
                <span className="text-blood">✳</span>
              </span>
            ))}
          </Marquee>
        </div>
      </motion.div>
    </section>
  );
}
