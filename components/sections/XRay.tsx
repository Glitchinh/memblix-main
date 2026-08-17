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

const TRUTH_FRAGMENTS = [
  "WE ARGUE IN PUBLIC",
  "WE SHIP IN WEEKS",
  "WE KILL OUR OWN IDEAS",
  "WE ANSWER THE PHONE",
] as const;

/**
 * A black slab whose copy only exists where a small circle of light touches it.
 *
 * The light is a radial gradient painted on the copy block and clipped to the
 * glyphs with `background-clip: text`, so it lives *inside* the letterforms and
 * nowhere else — the panel itself never brightens. Core is bone, the falloff
 * runs through blood, so a word half-inside the circle reads white at the
 * centre and red at the edge.
 *
 * Every text child here is deliberately colourless: the container is
 * `text-transparent` and the clipped gradient is the only thing painting the
 * type. Adding a `text-*` colour to any child fills the glyph on top of the
 * gradient and kills the effect outright.
 *
 * Rest state falls out of the geometry for free: at radius 0 a radial gradient
 * degenerates to "everything is past the last stop", and the last stop is a
 * fully transparent blood, so nothing is painted until the pointer arrives.
 *
 * An earlier version did this as an x-ray — an opaque blackout layer with a
 * 210px hole tracking the cursor. That lit the whole panel through the hole
 * rather than the words, which is why the light is now clipped to the text.
 *
 * Touch gets the same circle swept across by scroll; a cursor spotlight with no
 * cursor is a dead interaction. Reduced motion gets the copy plainly lit.
 */
export default function XRay() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const spotlight = hasPointer && !reduced;

  /* ---------- pointer light ---------- */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const radius = useMotionValue(0);

  const sx = useSpring(mx, { stiffness: 320, damping: 30, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 320, damping: 30, mass: 0.4 });
  const sr = useSpring(radius, { stiffness: 180, damping: 22 });

  // Bone core → blood falloff → transparent. The final stop must be fully
  // transparent for the radius-0 rest state above to come out black.
  const glow = useMotionTemplate`radial-gradient(circle ${sr}px at ${sx}px ${sy}px, rgba(255,255,255,.97) 0%, rgba(255,158,172,.92) 26%, rgba(255,0,51,.62) 58%, rgba(255,0,51,0) 100%)`;

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Measured against the copy block, not the stage: the gradient's
      // positioning area is that block's padding box, and the stage's 1px
      // border would otherwise offset the light from the cursor.
      const node = copyRef.current;
      if (!node || !spotlight) return;
      const r = node.getBoundingClientRect();
      mx.set(e.clientX - r.left);
      my.set(e.clientY - r.top);
    },
    [spotlight, mx, my],
  );

  const onEnter = useCallback(() => {
    if (spotlight) radius.set(130);
  }, [spotlight, radius]);

  const onLeave = useCallback(() => {
    radius.set(0);
  }, [radius]);

  // Park the light at the centre on mount so the first pointer frame grows it
  // in place instead of flying in from the top-left corner.
  useEffect(() => {
    const node = copyRef.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    mx.jump(r.width / 2);
    my.jump(r.height / 2);
    sx.jump(r.width / 2);
    sy.jump(r.height / 2);
  }, [mx, my, sx, sy]);

  /* ---------- touch: sweep the same circle on scroll ---------- */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 40%"],
  });
  const sweepX = useTransform(scrollYProgress, [0.12, 0.88], ["4%", "96%"]);
  const sweepGlow = useMotionTemplate`radial-gradient(circle 130px at ${sweepX} 58%, rgba(255,255,255,.97) 0%, rgba(255,158,172,.92) 26%, rgba(255,0,51,.62) 58%, rgba(255,0,51,0) 100%)`;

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
              <h2
                id="xray-heading"
                className="font-display display-md leading-[0.95]"
              >
                <span className="sr-only">
                  Look closer — the panel below reveals what we actually stand
                  for.
                </span>
                <span aria-hidden="true" className="text-bone">
                  <MagneticChars text="LOOK" />
                </span>
                <br />
                <span aria-hidden="true" className="text-grad-blood">
                  <MagneticChars text="CLOSER." />
                </span>
              </h2>
              <p className="mt-5 max-w-[42ch] font-body text-sm leading-relaxed text-dust">
                {spotlight
                  ? "The panel is black on purpose. Move your cursor across it — the light only lives inside the letters."
                  : "The panel is black on purpose. Keep scrolling and the light travels through the letters."}
              </p>
            </FadeUp>
          </div>

          {/* ---- The stage ---- */}
          <div
            onPointerMove={onMove}
            onPointerEnter={onEnter}
            onPointerLeave={onLeave}
            className="relative isolate min-h-[74vh] overflow-hidden rounded-[26px] border border-bone/12 bg-void"
            data-cursor-hover
            data-cursor-label={spotlight ? "Light" : undefined}
          >
            {/* A flat black rectangle reads as a broken element. `.grid-lines`
                is bone at 5%; halved, it is just enough to say "surface". */}
            <div
              aria-hidden="true"
              className="absolute inset-0 grid-lines opacity-50"
            />

            {/* The lit copy. Colour comes exclusively from the clipped
                gradient — see the note at the top of this file. */}
            <motion.div
              ref={copyRef}
              className="relative z-[1] flex min-h-[74vh] flex-col justify-between gap-10 p-7 text-transparent sm:p-12"
              style={
                reduced
                  ? { color: "#f6f4f1" }
                  : {
                      backgroundImage: spotlight ? glow : sweepGlow,
                      backgroundRepeat: "no-repeat",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      // Follows the painted result, so only the lit glyphs
                      // bleed — the black panel stays black.
                      filter: "drop-shadow(0 0 26px rgba(255,0,51,.38))",
                    }
              }
            >
              <div className="flex items-start justify-between gap-6">
                <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase">
                  Unfiltered
                </span>
                <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase">
                  No account managers were involved
                </span>
              </div>

              {/* 0.95, not the 0.9 .font-display default and definitely not
                  the 0.86 this used to carry. Anton's caps measure 0.878em, so
                  0.86 made consecutive lines of uppercase *overlap* by 0.018em
                  (measured: -1.64px at a 92px font) and 0.9 leaves a 0.022em
                  hairline that reads as touching. 0.95 gives a 0.072em gap —
                  still tight enough to stack as a block, wide enough that the
                  light circle can sit between two lines without smearing them
                  into one another. */}
              <p className="font-display text-[clamp(2.2rem,7.5vw,7rem)] leading-[0.95]">
                WE MAKE THINGS
                <br />
                PEOPLE ACTUALLY
                <br />
                REMEMBER.
              </p>

              <ul className="flex flex-wrap gap-x-7 gap-y-2">
                {TRUTH_FRAGMENTS.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase"
                  >
                    <span aria-hidden="true">✳</span>
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
