"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { BRAND, CLIENTS, TESTIMONIALS } from "@/lib/data";
import type { DotsConfig, MarkerConfig } from "@/components/ui/Globe";
import Marquee from "@/components/ui/Marquee";
import { FadeUp } from "@/components/ui/RevealText";
import { useMinWidth, usePrefersReducedMotion } from "@/lib/hooks";

/* --------------------------------------------------------------------------
   WORD OF MOUTH — orbital testimonials

   The quotes ride an ellipse around a rotating globe. Depth is faked with
   scale / opacity / blur, but the occlusion is real: the globe's ocean sphere
   is opaque, so the card at the back of the ring is genuinely hidden behind it
   by z-index rather than by a mask. That single detail is what makes the ring
   read as a ring instead of four cards sliding sideways.

   Two things worth knowing before editing:

   · The ring is driven by ONE monotonic motion value (`pos`, in card-slots).
     Every card's angle is `FRONT + (index - pos) * SLOT`, which decreases
     forever, so there is no modular wrap to interpolate across. Tweening x/y
     between two ring positions instead would cut the chord — the card would
     slide straight through the middle of the globe.
   · `step` therefore also has to keep counting up. Storing the active index
     (0…3) and wrapping 3 → 0 would animate the ring backwards through every
     other card on the last advance.
   -------------------------------------------------------------------------- */

/* three.js is a ~600 KB dependency that only this section needs, so the globe
   is its own chunk. ssr:false because it builds a WebGL context and rasterises
   a land bitmap on a 2D canvas — neither exists on the server, and there is
   nothing meaningful to pre-render. */
const Globe = dynamic(() => import("@/components/ui/Globe"), { ssr: false });

/* Module scope, not inline props. `dots` and `markerConfig` are object literals
   in Globe's effect dependency array, so an inline object would be a new
   reference on every render and rebuild the entire globe — refetch, re-raster,
   re-instance — several times a second. */
const GLOBE_DOTS: DotsConfig = {
  color: "#ff1f45",
  size: 8,
  density: 6,
  allDots: false,
};

/* The three studio cities from BRAND.location, so the markers can't drift away
   from the copy. */
const GLOBE_MARKERS: MarkerConfig = {
  markers: [
    { lat: 40.65, lng: -73.95 }, // Brooklyn
    { lat: 38.72, lng: -9.14 }, // Lisbon
    { lat: 35.68, lng: 139.65 }, // Tokyo
  ],
  color: "#ffffff",
  size: 40,
};

const TOTAL = TESTIMONIALS.length;
const SLOT = (Math.PI * 2) / TOTAL;
/** Bottom-centre of the ellipse is the near point — the card facing you. */
const FRONT = Math.PI / 2;

const METRICS = [
  { value: "94%", label: "Clients who renew" },
  { value: "03", label: BRAND.location },
  { value: "11", label: "Awards, two years" },
  { value: "41", label: "Markets shipped in" },
];

/* --------------------------------------------------------------------------
   CARD
   -------------------------------------------------------------------------- */
function QuoteCard({
  quote,
  author,
  role,
  className = "",
}: {
  quote: string;
  author: string;
  role: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[18px] border border-bone/12 p-6 sm:p-7 ${className}`}
      /* Near-opaque on purpose. The card passes in front of the globe, so a
         translucent panel would let the dot map crawl behind the quote. */
      style={{
        background:
          "linear-gradient(158deg,rgba(20,20,26,.96) 0%,rgba(4,4,5,.94) 100%)",
      }}
    >
      {/* Block-level so the oversized glyph can't bleed into the paragraph */}
      <span
        aria-hidden="true"
        className="block h-[0.4em] font-editorial text-[3.2rem] leading-none text-blood"
      >
        &ldquo;
      </span>
      <p className="mt-3 font-editorial text-[clamp(1rem,1.15vw,1.2rem)] leading-[1.45] text-bone/90">
        {quote}
      </p>
      <footer className="mt-6 flex items-center gap-3 border-t border-bone/10 pt-4">
        <span className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-blood via-crimson to-scab" />
        <div className="min-w-0">
          <p className="truncate font-mono text-[10px] tracking-[0.16em] uppercase">
            {author}
          </p>
          <p className="truncate font-mono text-[9px] text-fog">{role}</p>
        </div>
      </footer>
    </div>
  );
}

/* --------------------------------------------------------------------------
   ONE CARD ON THE RING
   -------------------------------------------------------------------------- */
function OrbitCard({
  index,
  quote,
  author,
  role,
  pos,
  rx,
  ry,
  onSelect,
}: {
  index: number;
  quote: string;
  author: string;
  role: string;
  pos: MotionValue<number>;
  rx: MotionValue<number>;
  ry: MotionValue<number>;
  onSelect: (index: number) => void;
}) {
  const theta = useTransform(pos, (p) => FRONT + (index - p) * SLOT);
  const x = useTransform([theta, rx], ([t, r]: number[]) => Math.cos(t) * r);
  const y = useTransform([theta, ry], ([t, r]: number[]) => Math.sin(t) * r);

  /* +1 nearest, −1 furthest. Every depth cue below is a function of this. */
  const depth = useTransform(theta, (t) => Math.sin(t));
  const scale = useTransform(depth, (d) => 0.58 + 0.5 * ((d + 1) / 2));
  /* Squared so the far half falls away fast and the ring doesn't read as four
     equally-weighted cards. The 0.15 floor is deliberate: at 0.05 the back card
     was invisible and the ring looked like three cards, which throws away the
     one detail doing the real work — the globe cutting across the card behind
     it. */
  const opacity = useTransform(depth, (d) => {
    const u = (d + 1) / 2;
    return 0.15 + 0.85 * u * u;
  });
  const filter = useTransform(
    depth,
    (d) => `blur(${((1 - (d + 1) / 2) * 5.5).toFixed(2)}px)`,
  );
  /* The globe wrapper sits at z-10, so anything below that is occluded by the
     opaque ocean sphere and anything above it passes in front. Rounded because
     a fractional z-index is invalid and would be dropped. */
  const zIndex = useTransform(depth, (d) => Math.round(5 + ((d + 1) / 2) * 20));
  /* Side cards turn to face the centre — the only genuine 3D rotation here. */
  const rotateY = useTransform(theta, (t) => -Math.cos(t) * 16);
  const glow = useTransform(depth, (d) => Math.max(0, d) ** 2.2);

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <motion.div
        /* Click-to-front is a redundant affordance: the arrows and the progress
           ticks below drive the same thing and are keyboard-reachable, so this
           handler deliberately stays off the tab order rather than wrapping a
           blockquote in a button role. */
        onClick={() => onSelect(index)}
        data-cursor-hover
        data-cursor-label="Focus"
        className="pointer-events-auto relative will-change-transform"
        style={{ x, y, scale, rotateY, opacity, filter, zIndex }}
      >
        <QuoteCard
          quote={quote}
          author={author}
          role={role}
          className="w-[clamp(230px,24vw,340px)]"
        />
        {/* Warms the border and throws a red halo, only at the near point. */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[19px] border border-blood/45 shadow-[0_40px_120px_-40px_rgba(255,0,51,.65)]"
          style={{ opacity: glow }}
        />
      </motion.div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   SECTION
   -------------------------------------------------------------------------- */
export default function Testimonials() {
  /* Counts up forever; the visible card is derived, never stored. */
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);

  const reduced = usePrefersReducedMotion();
  const wide = useMinWidth(768);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const pos = useMotionValue(0);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);

  const active = ((step % TOTAL) + TOTAL) % TOTAL;

  /* Shortest signed path to a slot, so jumping from the last card to the first
     turns one step forward instead of three steps back. */
  const go = useCallback((target: number) => {
    setStep((s) => {
      const current = ((s % TOTAL) + TOTAL) % TOTAL;
      let delta = target - current;
      if (delta > TOTAL / 2) delta -= TOTAL;
      if (delta < -TOTAL / 2) delta += TOTAL;
      return s + delta;
    });
  }, []);

  /* Ring radii as motion values rather than state: the cards read them inside
     useTransform, so a resize repositions the ring without re-rendering the
     four cards. */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      rx.set(r.width * 0.355);
      /* 0.28 rather than a rounder 0.3: it drops the back card far enough that
         the globe covers most of it, while still leaving the tallest quote at
         the front ~40px of clearance above the stage's bottom edge. */
      ry.set(r.height * 0.28);
      setReady(true);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rx, ry, wide]);

  /* Mount the globe only once the section is close. Until then three.js is
     never fetched and no WebGL context exists. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const controls = animate(pos, step, {
      duration: reduced ? 0 : 1.5,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [step, pos, reduced]);

  // Auto-advance — paused while the pointer is on the stage, and for
  // reduced-motion users.
  useEffect(() => {
    if (reduced || paused) return;
    const id = setInterval(() => setStep((s) => s + 1), 5600);
    return () => clearInterval(id);
  }, [reduced, paused]);

  const globe = (
    <Globe
      speed={reduced ? 0 : 2}
      smoothing={8}
      direction="left"
      fill="dots"
      dots={GLOBE_DOTS}
      markerConfig={GLOBE_MARKERS}
      /* The outline path builds one TubeGeometry per landmass ring — hundreds
         of draw calls for a silhouette the dot map already describes. */
      showOutline={false}
      /* Graticule tubes sit at exactly globeRadius, the same distance as the
         ocean sphere, and z-fight against it. */
      showGrid={false}
      oceanColor="#0a0a0e"
      scale={8}
      initialLatitude={18}
      initialLongitude={-30}
      stopOnHover
      dragSpeed={5}
    />
  );

  const longest = TESTIMONIALS.reduce((a, b) =>
    b.quote.length > a.quote.length ? b : a,
  );

  return (
    <section ref={sectionRef} className="relative z-10 overflow-hidden py-[13vh]">
      {/* Client marquee */}
      <div className="mb-[11vh] border-y border-bone/10 py-6">
        <Marquee duration={38} gap="4rem" pauseOnHover>
          {CLIENTS.map((c) => (
            <span
              key={c}
              className="font-display text-[clamp(1.3rem,2.8vw,2.4rem)] whitespace-nowrap text-bone/25 transition-colors duration-500 hover:text-blood"
            >
              {c}
            </span>
          ))}
        </Marquee>
      </div>

      <div className="px-[5vw]">
        <div className="mx-auto max-w-[1400px]">
          <div className="mb-[9vh] grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
            <FadeUp className="md:col-span-3">
              <span className="eyebrow flex items-center gap-3">
                <span className="h-px w-8 bg-blood" />
                09 / Word of mouth
              </span>
            </FadeUp>
            <FadeUp delay={0.1} className="md:col-span-6">
              <h2 className="font-display display-lg">
                THEY <span className="text-grad-blood">SAID IT</span>
                <br />
                <span className="text-outline">FIRST.</span>
              </h2>
            </FadeUp>
            <FadeUp delay={0.2} className="md:col-span-3 md:self-end">
              <p className="font-body text-sm leading-relaxed text-dust">
                Four continents, one opinion. Drag the globe — the room keeps
                talking either way.
              </p>
            </FadeUp>
          </div>

          {/* ---------------- ORBIT STAGE (md and up) ---------------- */}
          {wide ? (
            <div
              ref={stageRef}
              onPointerEnter={() => setPaused(true)}
              onPointerLeave={() => setPaused(false)}
              className="relative mx-auto aspect-[16/11] w-full max-w-[1180px] min-h-[640px]"
            >
              {/* Red bloom under the globe, so the sphere doesn't read as a
                  hole punched in the page. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle,rgba(255,0,51,.22),transparent 68%)",
                  filter: "blur(70px)",
                }}
              />

              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div
                  className="pointer-events-auto relative aspect-square w-[56%]"
                  data-cursor-hover
                  data-cursor-label="Drag"
                >
                  {inView && globe}
                </div>
              </div>

              {/* Rendered a frame late, once the ring radii are measured —
                  otherwise all four cards paint stacked at dead centre. */}
              {ready &&
                TESTIMONIALS.map((t, i) => (
                  <OrbitCard
                    key={t.author}
                    index={i}
                    quote={t.quote}
                    author={t.author}
                    role={t.role}
                    pos={pos}
                    rx={rx}
                    ry={ry}
                    onSelect={go}
                  />
                ))}
            </div>
          ) : (
            /* ---------------- STACK (below md) ----------------
               No orbit: at this width the ring would collapse into a pile.
               The globe sits above a single crossfading quote. */
            <div className="flex flex-col items-center">
              <div className="relative aspect-square w-[78%] max-w-[360px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[8%] rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle,rgba(255,0,51,.24),transparent 68%)",
                    filter: "blur(46px)",
                  }}
                />
                {inView && globe}
              </div>

              <div className="relative mt-10 w-full">
                {/* Height reservation — never painted, never announced. The
                    visible quote is absolutely positioned for the crossfade. */}
                <div className="invisible" aria-hidden="true">
                  <QuoteCard
                    quote={longest.quote}
                    author={longest.author}
                    role={longest.role}
                    className="w-full"
                  />
                </div>
                {/* Overlapping crossfade, not mode="wait". Waiting holds the
                    incoming quote back until the outgoing one has fully left,
                    which leaves a beat with no card on screen and lets the
                    NN/NN counter run ahead of the quote it labels. Both cards
                    are absolute over the spacer above, so letting them overlap
                    costs no layout and reads as one quote dissolving into the
                    next. */}
                <AnimatePresence initial={false}>
                  <motion.blockquote
                    key={active}
                    initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <QuoteCard
                      quote={TESTIMONIALS[active]!.quote}
                      author={TESTIMONIALS[active]!.author}
                      role={TESTIMONIALS[active]!.role}
                      className="w-full"
                    />
                  </motion.blockquote>
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* ---------------- CONTROLS ---------------- */}
          <div className="mx-auto mt-[6vh] flex max-w-[560px] items-center gap-5">
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              aria-label="Previous testimonial"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-bone/20 transition-colors duration-400 hover:border-transparent hover:bg-blood hover:text-void"
              data-cursor-hover
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              aria-label="Next testimonial"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-bone/20 transition-colors duration-400 hover:border-transparent hover:bg-blood hover:text-void"
              data-cursor-hover
            >
              →
            </button>

            <div className="flex flex-1 items-center gap-2">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.author}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === active}
                  className="group h-6 flex-1 py-2.5"
                  data-cursor-hover
                >
                  <span
                    className={`block h-px w-full transition-all duration-500 ${
                      i === active
                        ? "bg-blood shadow-[0_0_10px_rgba(255,0,51,.9)]"
                        : "bg-bone/20 group-hover:bg-bone/50"
                    }`}
                  />
                </button>
              ))}
            </div>

            <span className="font-mono text-[10px] tabular-nums text-dust">
              {String(active + 1).padStart(2, "0")}/
              {String(TOTAL).padStart(2, "0")}
            </span>
          </div>

          {/* ---------------- METRIC ROW ----------------
              Replaces the old bordered side panel. Hairlines only, so the
              stage above keeps all of the visual weight. */}
          <div className="mt-[10vh] grid grid-cols-2 border-t border-bone/10 md:grid-cols-4">
            {METRICS.map((m, i) => (
              <FadeUp
                key={m.label}
                delay={i * 0.08}
                className={`border-b border-bone/10 py-8 md:border-b-0 ${
                  i % 2 === 1 ? "border-l" : ""
                } md:border-l md:first:border-l-0 md:pl-8`}
              >
                <p className="font-display text-[clamp(2.2rem,4vw,3.2rem)] leading-none text-grad">
                  {m.value}
                </p>
                <p className="mt-3 font-mono text-[9.5px] leading-relaxed tracking-[0.16em] uppercase text-dust">
                  {m.label}
                </p>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
