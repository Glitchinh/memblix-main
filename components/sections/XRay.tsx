"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import MagneticChars from "@/components/ui/MagneticChars";
import { FadeUp } from "@/components/ui/RevealText";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";

const POLITE_BULLETS = [
  "Holistic omnichannel activation",
  "Stakeholder alignment workshops",
  "Best-in-class synergy frameworks",
  "Data-informed ideation sprints",
] as const;

const TRUTH_FRAGMENTS = [
  "WE ARGUE IN PUBLIC",
  "WE SHIP IN WEEKS",
  "WE KILL OUR OWN IDEAS",
  "WE ANSWER THE PHONE",
] as const;

/**
 * X-RAY — the pointer punches a hole through the corporate veneer.
 *
 * Two layers sit exactly on top of each other. The upper one (the polite
 * agency boilerplate) carries an alpha mask: a radial gradient whose centre
 * is transparent, so wherever the cursor goes the layer stops painting and
 * the honest layer beneath shows through.
 *
 * Touch devices get a scroll-linked wipe instead — a cursor spotlight with no
 * cursor is a dead interaction, and a fake auto-orbiting one reads as decor.
 */
export default function XRay() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const spotlight = hasPointer && !reduced;

  /* ---------- pointer spotlight ---------- */
  const mx = useMotionValue(-9999);
  const my = useMotionValue(-9999);
  const radius = useMotionValue(0);

  const sx = useSpring(mx, { stiffness: 320, damping: 30, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 320, damping: 30, mass: 0.4 });
  const sr = useSpring(radius, { stiffness: 180, damping: 22 });

  // Transparent core → the polite layer stops painting there.
  // Radius 0 degenerates to "everything past the last stop", i.e. fully
  // opaque, which is exactly the resting state we want.
  const mask = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, transparent 0%, transparent 54%, #000 82%)`;

  // Hoisted: the ring is rendered conditionally, so these cannot live inside
  // that branch without breaking the Rules of Hooks.
  const ringSize = useTransform(sr, (v) => v * 1.42);

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const node = stageRef.current;
      if (!node || !spotlight) return;
      const r = node.getBoundingClientRect();
      mx.set(e.clientX - r.left);
      my.set(e.clientY - r.top);
    },
    [spotlight, mx, my],
  );

  const onEnter = useCallback(() => {
    if (spotlight) radius.set(210);
  }, [spotlight, radius]);

  const onLeave = useCallback(() => {
    radius.set(0);
  }, [radius]);

  // Park the spotlight off-stage on mount so the first frame is never a hole
  // sitting at 0,0 in the top-left corner.
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    mx.jump(r.width / 2);
    my.jump(r.height / 2);
    sx.jump(r.width / 2);
    sy.jump(r.height / 2);
  }, [mx, my, sx, sy]);

  /* ---------- touch fallback: scroll-linked wipe ---------- */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 40%"],
  });
  const wipe = useTransform(scrollYProgress, [0.15, 0.85], [0, 100]);
  const clip = useMotionTemplate`inset(0% 0% 0% ${wipe}%)`;

  return (
    <section
      id="xray"
      ref={sectionRef}
      className="relative z-10 py-[12vh]"
      aria-labelledby="xray-heading"
    >
      <div className="px-[5vw]">
        <div className="mx-auto max-w-[1500px]">
          {/* ---- Heading ---- */}
          <div className="mb-[5vh] grid gap-6 md:grid-cols-12">
            <FadeUp className="md:col-span-3">
              <span className="eyebrow flex items-center gap-3">
                <span className="h-px w-8 bg-blood" />
                04 / X-Ray
              </span>
            </FadeUp>
            <FadeUp delay={0.1} className="md:col-span-9">
              <h2 id="xray-heading" className="font-display display-md">
                <span className="sr-only">
                  What agencies say, and what we actually mean.
                </span>
                <span aria-hidden="true" className="text-bone">
                  <MagneticChars text="WHAT THEY SAY" />
                </span>
                <br />
                <span aria-hidden="true" className="text-grad-blood">
                  <MagneticChars text="VS. WHAT WE MEAN" />
                </span>
              </h2>
              <p className="mt-5 max-w-[42ch] font-body text-sm leading-relaxed text-dust">
                {spotlight
                  ? "Drag your cursor across the panel. The brochure burns away where you look."
                  : "Keep scrolling — the brochure burns away."}
              </p>
            </FadeUp>
          </div>

          {/* ---- The stage ---- */}
          <div
            ref={stageRef}
            onPointerMove={onMove}
            onPointerEnter={onEnter}
            onPointerLeave={onLeave}
            className="relative isolate min-h-[74vh] overflow-hidden rounded-[26px] border border-bone/12"
            data-cursor-hover
            data-cursor-label={spotlight ? "X-Ray" : undefined}
          >
            {/* ============ TRUTH LAYER (underneath) ============ */}
            <div aria-hidden="true" className="absolute inset-0">
              <div
                className="absolute inset-0"
                style={{
                  background: `
                    radial-gradient(75% 60% at 18% 12%, rgba(255,0,51,.72), transparent 62%),
                    radial-gradient(65% 65% at 82% 78%, rgba(255,94,43,.58), transparent 60%),
                    radial-gradient(50% 50% at 50% 50%, rgba(209,0,41,.5), transparent 70%),
                    linear-gradient(150deg,#2a0009,#0b0002 70%)
                  `,
                }}
              />
              <div className="absolute inset-0 animate-aurora opacity-60 mix-blend-color-dodge">
                <div
                  className="h-full w-full"
                  style={{
                    background:
                      "conic-gradient(from 0deg,transparent,rgba(255,94,43,.35),transparent 40%,rgba(255,0,51,.4),transparent)",
                  }}
                />
              </div>
              <div className="absolute inset-0 dot-grid opacity-40" />
            </div>

            {/* Truth content — real text, so it is in the DOM once and read once */}
            <div className="relative z-[1] flex min-h-[74vh] flex-col justify-between p-7 sm:p-12">
              <div className="flex items-start justify-between gap-6">
                <span className="rounded-full border border-bone/40 bg-void/30 px-4 py-1.5 font-mono text-[9.5px] tracking-[0.2em] uppercase backdrop-blur-sm">
                  Unfiltered
                </span>
                <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-bone/70">
                  No account managers were involved
                </span>
              </div>

              <div>
                <p className="font-display text-[clamp(2.2rem,7.5vw,7rem)] leading-[0.86] text-bone">
                  WE MAKE THINGS
                  <br />
                  <span className="text-outline">PEOPLE ACTUALLY</span>
                  <br />
                  REMEMBER.
                </p>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2">
                {TRUTH_FRAGMENTS.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-bone"
                  >
                    <span aria-hidden="true">✳</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* ============ POLITE LAYER (masked away by the pointer) ============ */}
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 z-[2] bg-carbon"
              style={
                spotlight
                  ? {
                      maskImage: mask,
                      WebkitMaskImage: mask,
                      maskRepeat: "no-repeat",
                      WebkitMaskRepeat: "no-repeat",
                    }
                  : { clipPath: clip }
              }
            >
              <div className="absolute inset-0 grid-lines opacity-30" />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(90% 70% at 50% 40%, rgba(255,0,51,.05), transparent 70%)",
                }}
              />

              <div className="relative flex min-h-[74vh] flex-col justify-between p-7 sm:p-12">
                <div className="flex items-start justify-between gap-6">
                  <span className="rounded-full border border-bone/15 px-4 py-1.5 font-mono text-[9.5px] tracking-[0.2em] uppercase text-dust">
                    Approved copy
                  </span>
                  <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-fog">
                    Rev. 14 — legal signed off
                  </span>
                </div>

                <div>
                  <p className="max-w-[24ch] font-display text-[clamp(2.2rem,7.5vw,7rem)] leading-[0.86] text-bone/25">
                    WE LEVERAGE HOLISTIC BRAND SYNERGY.
                  </p>
                </div>

                <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-2">
                  {POLITE_BULLETS.map((b) => (
                    <li
                      key={b}
                      className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-fog"
                    >
                      <span>—</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Spotlight ring, so the hole feels like an instrument */}
            {spotlight && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute z-[3] rounded-full border border-blood/70"
                style={{
                  left: sx,
                  top: sy,
                  width: ringSize,
                  height: ringSize,
                  translateX: "-50%",
                  translateY: "-50%",
                  boxShadow: "0 0 40px rgba(255,0,51,.35)",
                }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
