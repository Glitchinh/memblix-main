"use client";

import { motion } from "motion/react";
import { HOLO_CARDS, type HoloCard } from "@/lib/data";
import { useHoloTilt } from "@/lib/hooks";
import { FadeUp } from "@/components/ui/RevealText";

function Card({ card, index }: { card: HoloCard; index: number }) {
  const { ref, onMove, onEnter, onLeave } = useHoloTilt(15);

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: -12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 1, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1200 }}
    >
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        data-cursor-hover
        data-cursor-label="Tilt"
        className="card-3d group relative aspect-[3/4.1] w-full rounded-[24px] border border-bone/15 transition-shadow duration-500 hover:shadow-[0_50px_130px_-45px_rgba(255,0,51,.65)]"
        /* Offsets both foil animations and the stat's gradient so the three
           cards never catch the light at the same moment. Set here rather than
           on the motion wrapper because this node already carries the tilt
           hook's inline vars, and nothing re-renders it. */
        style={{ "--sweep-delay": `${index * 2.35}s` } as React.CSSProperties}
      >
        {/*
          Clipping lives on this inner layer, not the parent.
          `overflow: hidden` forces `transform-style: flat`, which would
          collapse the translateZ depth of the content below.
        */}
        <div
          aria-hidden="true"
          className="holo absolute inset-0 overflow-hidden rounded-[24px]"
          style={{ background: card.aura }}
        >
          <div className="holo-foil" />

          {/* Darkening base so text stays legible over the gradient */}
          <div
            className="absolute inset-0 z-[1]"
            style={{
              background:
                "linear-gradient(180deg,rgba(4,4,5,.25) 0%,rgba(4,4,5,.55) 45%,rgba(4,4,5,.9) 100%)",
            }}
          />
          <div className="dot-grid absolute inset-0 z-[1] opacity-20" />

          {/* Always-alive foil, above the darkening base so it actually reads,
              and below the z-[4] content so it never fights the copy. */}
          <div className="holo-iris" />
          <div className="holo-sweep" />
        </div>

        {/* Content — pushed forward in 3D space so it floats above the foil */}
        <div
          className="relative z-[4] flex h-full flex-col justify-between p-6 sm:p-7"
          style={{ transform: "translateZ(48px)" }}
        >
          <div className="flex items-start justify-between gap-4">
            <span className="font-mono text-[9px] tracking-[0.24em] text-bone/80">
              {card.tier}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-bone/30 font-mono text-[9px]">
              0{index + 1}
            </span>
          </div>

          {/* Big holographic number — foil that keeps travelling across the
              digits, so the shine is there before you ever touch the card. */}
          <div className="relative my-4 flex flex-1 items-center justify-center">
            <span className="holo-stat font-display text-[7.5rem] leading-none sm:text-[9rem]">
              {card.stat}
            </span>
          </div>

          <div>
            <h3 className="font-display text-[clamp(1.7rem,3.6vw,2.4rem)] leading-none">
              {card.title}
            </h3>
            <div className="my-3 h-px w-full bg-gradient-to-r from-bone/40 to-transparent" />
            <p className="font-mono text-[9.5px] leading-relaxed tracking-[0.14em] uppercase text-bone/65">
              {card.spec}
            </p>
          </div>
        </div>

        {/* Edge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] rounded-[24px]"
          style={{
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,.28), inset 0 0 60px rgba(255,255,255,.06)",
          }}
        />
      </div>
    </motion.div>
  );
}

export default function Holographic() {
  return (
    <section className="relative z-10 overflow-hidden px-[5vw] py-[12vh]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 h-[55vw] w-[55vw] -translate-x-1/2 rounded-full animate-glow"
        style={{
          background: "radial-gradient(circle,rgba(255,0,51,.13),transparent 62%)",
          filter: "blur(90px)",
        }}
      />

      <div className="relative mx-auto max-w-[1300px]">
        <div className="mb-[7vh] grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
          <FadeUp className="md:col-span-3">
            <span className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-blood" />
              03 / The Standard
            </span>
          </FadeUp>
          <FadeUp delay={0.1} className="md:col-span-6">
            <h2 className="font-display display-lg">
              THREE
              <br />
              <span className="text-outline-red">NON-NEGOTIABLES.</span>
            </h2>
          </FadeUp>
          <FadeUp delay={0.2} className="md:col-span-3 md:self-end">
            <p className="font-body text-sm leading-relaxed text-dust">
              Move your cursor across the cards. Everything we make responds to
              you — that&apos;s the whole point.
            </p>
          </FadeUp>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {HOLO_CARDS.map((c, i) => (
            <Card key={c.id} card={c} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
