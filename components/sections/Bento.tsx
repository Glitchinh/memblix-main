"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { BENTO } from "@/lib/data";
import { FadeUp } from "@/components/ui/RevealText";
import { useCountUp, useHasPointer } from "@/lib/hooks";

/**
 * A tile whose gradient spotlight follows the pointer.
 * The spotlight position is written to CSS variables to avoid re-rendering.
 */
function Tile({
  item,
  index,
}: {
  item: (typeof BENTO)[number];
  index: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    node.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    node.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-6%" }}
      transition={{ duration: 0.85, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className={item.span}
    >
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        data-cursor-hover
        className={`group relative flex h-full min-h-[190px] flex-col justify-between overflow-hidden rounded-[20px] border p-6 transition-colors duration-500 sm:p-7 ${
          item.accent
            ? "border-blood/35 bg-gradient-to-br from-scab/60 via-carbon to-carbon"
            : "border-bone/10 bg-carbon hover:border-blood/40"
        }`}
      >
        {/* Pointer spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: hovered ? 1 : 0,
            background:
              "radial-gradient(340px circle at var(--mx,50%) var(--my,50%), rgba(255,0,51,.20), transparent 70%)",
          }}
        />
        <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-[0.07]" />

        <div className="relative flex items-start justify-between gap-3">
          <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-dust">
            {item.label}
          </span>
          {item.accent && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blood animate-glow" />
          )}
        </div>

        <div className="relative mt-8">
          <p
            className={`font-display leading-[0.88] ${
              item.accent
                ? "text-grad text-[clamp(3.4rem,9vw,7.5rem)]"
                : "text-[clamp(2.4rem,5vw,4rem)]"
            }`}
          >
            {item.value}
          </p>
          <p className="mt-3 max-w-[34ch] font-body text-[0.82rem] leading-relaxed text-bone/60">
            {item.caption}
          </p>
        </div>

        {/* Corner ornament */}
        <span
          aria-hidden="true"
          className="absolute right-5 bottom-5 font-mono text-[9px] text-fog opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        >
          [{String(index + 1).padStart(2, "0")}]
        </span>
      </div>
    </motion.div>
  );
}

function StatCounter({
  value,
  suffix,
  label,
  decimals = 0,
}: {
  value: number;
  suffix: string;
  label: string;
  decimals?: number;
}) {
  const { ref, value: current } = useCountUp(value, 2000, decimals);

  return (
    <div className="group border-t border-bone/12 pt-5 transition-colors duration-500 hover:border-blood/50">
      <p className="font-display text-[clamp(2.6rem,6.5vw,5.4rem)] leading-none">
        <span ref={ref} className="text-grad tabular-nums">
          {decimals > 0 ? current.toFixed(decimals) : Math.round(current)}
        </span>
        <span className="text-blood">{suffix}</span>
      </p>
      <p className="mt-3 font-mono text-[9.5px] tracking-[0.2em] uppercase text-dust">
        {label}
      </p>
    </div>
  );
}

export default function Bento() {
  const hasPointer = useHasPointer();

  return (
    <section className="relative z-10 px-[5vw] py-[12vh]">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-[7vh] grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
          <FadeUp className="md:col-span-3">
            <span className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-blood" />
              06 / By the numbers
            </span>
          </FadeUp>
          <FadeUp delay={0.1} className="md:col-span-9">
            <h2 className="font-display display-lg">
              RECEIPTS
              <span className="text-blood">.</span>{" "}
              <span className="text-outline">NOT VIBES.</span>
            </h2>
          </FadeUp>
        </div>

        {/* Counters */}
        <div className="mb-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <StatCounter value={214} suffix="+" label="Brands rewired" />
          <StatCounter value={41} suffix="" label="Awards & honours" />
          <StatCounter value={3.8} suffix="B" label="Impressions driven" decimals={1} />
          <StatCounter value={12} suffix="yrs" label="In the trenches" />
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:grid-rows-[repeat(3,minmax(190px,auto))]">
          {BENTO.map((b, i) => (
            <Tile key={b.id} item={b} index={i} />
          ))}
        </div>

        {hasPointer && (
          <p className="mt-6 font-mono text-[9.5px] tracking-[0.2em] uppercase text-fog">
            ↳ Hover the tiles
          </p>
        )}
      </div>
    </section>
  );
}
