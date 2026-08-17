"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "motion/react";
import { INTERACTIVE_WORDS } from "@/lib/data";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";
import { FadeUp } from "@/components/ui/RevealText";

/**
 * A grid of cells that light up and lift as the pointer sweeps across them,
 * plus a word column where each row skews and fills on hover.
 */
export default function InteractiveGrid() {
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const interactive = hasPointer && !reduced;

  const [active, setActive] = useState<number | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);

  // 8 columns x 5 rows of reactive cells.
  const COLS = 8;
  const ROWS = 5;
  const cells = COLS * ROWS;

  const onCellEnter = useCallback((i: number) => setActive(i), []);

  return (
    <section className="relative z-10 overflow-hidden px-[5vw] py-[12vh]">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-[7vh] grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
          <FadeUp className="md:col-span-3">
            <span className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-blood" />
              08 / House style
            </span>
          </FadeUp>
          <FadeUp delay={0.1} className="md:col-span-6">
            <h2 className="font-display display-lg">
              WE ONLY
              <br />
              <span className="text-grad">SPEAK IN</span>
            </h2>
          </FadeUp>
          <FadeUp delay={0.2} className="md:col-span-3 md:self-end">
            <p className="font-body text-sm leading-relaxed text-dust">
              Eight adjectives we&apos;ll defend in a meeting. Everything else
              is negotiable.
            </p>
          </FadeUp>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Word list */}
          <div className="lg:col-span-7">
            {INTERACTIVE_WORDS.map((w, i) => (
              <motion.div
                key={w}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-8%" }}
                transition={{
                  duration: 0.7,
                  delay: i * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative flex items-center justify-between gap-4 overflow-hidden border-b border-bone/10 py-3"
                data-cursor-hover
              >
                {/* Red fill wipe */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-left scale-x-0 bg-gradient-to-r from-blood to-flare transition-transform duration-[0.7s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100"
                />
                <span className="flex items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-[9px] text-blood transition-colors duration-500 group-hover:text-void">
                    0{i + 1}
                  </span>
                  <span className="font-display text-[clamp(2.4rem,7.5vw,5.6rem)] leading-[0.92] transition-all duration-[0.6s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-skew-x-6 group-hover:text-void">
                    {w}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="translate-x-6 font-mono text-lg opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:text-void group-hover:opacity-100"
                >
                  →
                </span>
              </motion.div>
            ))}
          </div>

          {/* Reactive cell field */}
          <div className="lg:col-span-5">
            <div
              ref={hostRef}
              onPointerLeave={() => setActive(null)}
              className="relative overflow-hidden rounded-[20px] border border-bone/10 bg-carbon p-2"
            >
              <div
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${COLS},minmax(0,1fr))` }}
              >
                {Array.from({ length: cells }).map((_, i) => {
                  const isActive = active === i;
                  // Cells adjacent to the hovered one glow faintly.
                  const row = Math.floor(i / COLS);
                  const col = i % COLS;
                  const aRow = active === null ? -9 : Math.floor(active / COLS);
                  const aCol = active === null ? -9 : active % COLS;
                  const dist =
                    active === null
                      ? 99
                      : Math.abs(row - aRow) + Math.abs(col - aCol);
                  const near = dist === 1;
                  const near2 = dist === 2;

                  return (
                    <div
                      key={i}
                      onPointerEnter={
                        interactive ? () => onCellEnter(i) : undefined
                      }
                      className="aspect-square rounded-[5px] transition-all duration-300"
                      style={{
                        background: isActive
                          ? "linear-gradient(135deg,#ff0033,#ff5e2b)"
                          : near
                            ? "rgba(255,0,51,.32)"
                            : near2
                              ? "rgba(255,0,51,.13)"
                              : "rgba(246,244,241,.05)",
                        transform: isActive
                          ? "scale(1.22)"
                          : near
                            ? "scale(1.08)"
                            : "scale(1)",
                        boxShadow: isActive
                          ? "0 0 22px rgba(255,0,51,.8)"
                          : "none",
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex items-start justify-between gap-4">
              <p className="max-w-[24ch] font-editorial text-lg italic text-bone/80">
                Every pixel earns its place, or it gets cut.
              </p>
              <p className="shrink-0 font-mono text-[9px] tracking-[0.2em] uppercase text-fog">
                {ROWS}×{COLS} grid
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
