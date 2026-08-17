"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { FadeUp } from "@/components/ui/RevealText";

const COPY =
  "Most agencies sell you comfort. A safe palette, a rounded logo, a deck that looks like every other deck in your category. We think that's the expensive option — because invisible work costs you the whole budget and returns nothing. Memblix builds the loud version. The one that makes your competitors nervous.";

/**
 * Each word brightens as the section scrolls through the viewport — the
 * classic scroll-linked reading effect, driven by a single scroll progress
 * value mapped onto per-word ranges.
 */
function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [8, 0]);
  const color = useTransform(progress, range, ["#5a5a66", "#f6f4f1"]);

  return (
    <span className="relative mr-[0.28em] inline-block">
      <motion.span style={{ opacity, y, color }} className="inline-block">
        {children}
      </motion.span>
    </span>
  );
}

export default function Manifesto() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });

  const words = COPY.split(" ");

  return (
    <section
      id="studio"
      className="relative z-10 overflow-hidden px-[5vw] py-[14vh]"
    >
      {/* Ambient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[10%] -left-[10%] h-[42vw] w-[42vw] rounded-full animate-aurora"
        style={{
          background:
            "radial-gradient(circle,rgba(255,0,51,.20),transparent 62%)",
          filter: "blur(80px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[12%] bottom-[6%] h-[38vw] w-[38vw] rounded-full animate-drift-slow"
        style={{
          background:
            "radial-gradient(circle,rgba(255,94,43,.16),transparent 62%)",
          filter: "blur(90px)",
        }}
      />

      <div className="relative mx-auto max-w-[1500px]">
        {/* Section header */}
        <div className="mb-[8vh] grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
          <FadeUp className="md:col-span-3">
            <span className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-blood" />
              01 / Manifesto
            </span>
          </FadeUp>
          <FadeUp delay={0.1} className="md:col-span-9">
            <h2 className="font-display display-lg">
              <span className="text-outline">WE DON&apos;T DO</span>
              <br />
              <span className="text-grad-blood">QUIET WORK.</span>
            </h2>
          </FadeUp>
        </div>

        {/* Scroll-lit paragraph */}
        <div ref={ref} className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-8 md:col-start-4">
            <p className="font-body text-[clamp(1.15rem,2.6vw,2.35rem)] leading-[1.32] font-light tracking-tight">
              {words.map((w, i) => {
                const start = i / words.length;
                const end = start + 1 / words.length;
                return (
                  <Word key={`${w}-${i}`} progress={scrollYProgress} range={[start, end]}>
                    {w}
                  </Word>
                );
              })}
            </p>

            <div className="mt-14 grid gap-10 border-t border-bone/10 pt-10 sm:grid-cols-2">
              <FadeUp>
                <p className="font-editorial text-[clamp(1.4rem,2.6vw,2.1rem)] leading-tight italic text-bone/90">
                  &ldquo;If it doesn&apos;t make someone
                  <span className="text-blood"> uncomfortable</span>, it
                  probably isn&apos;t working yet.&rdquo;
                </p>
              </FadeUp>
              <FadeUp delay={0.12}>
                <p className="font-body text-sm leading-relaxed text-dust">
                  Founded in 2014 by three people who quit the same holding
                  company on the same afternoon. Twelve years later we&apos;re
                  still independent, still senior-only, and still allergic to
                  the phrase &ldquo;let&apos;s make it more approachable.&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blood to-rust" />
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.16em] uppercase">
                      Memblix Founders
                    </p>
                    <p className="font-mono text-[10px] text-fog">
                      Brooklyn · Lisbon · Tokyo
                    </p>
                  </div>
                </div>
              </FadeUp>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
