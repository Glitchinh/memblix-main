"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { PROCESS } from "@/lib/data";
import { FadeUp, RevealText } from "@/components/ui/RevealText";

export default function Process() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.7", "end 0.7"],
  });

  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="relative z-10 overflow-hidden px-[5vw] py-[12vh]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-[15%] h-[45vw] w-[45vw] rounded-full animate-drift-slow"
        style={{
          background: "radial-gradient(circle,rgba(255,0,51,.14),transparent 62%)",
          filter: "blur(100px)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px]">
        <div className="mb-[8vh] grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
          <FadeUp className="md:col-span-3">
            <span className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-blood" />
              07 / How it goes
            </span>
          </FadeUp>
          <FadeUp delay={0.1} className="md:col-span-9">
            <h2 className="font-display display-lg">
              <RevealText text="FIVE STAGES." /> <br />
              <span className="text-grad-blood">
                <RevealText text="NO SURPRISES." delay={0.15} />
              </span>
            </h2>
          </FadeUp>
        </div>

        <div ref={ref} className="relative">
          {/* Progress spine — threads the step markers, whose 28px circles sit
              flush to the grid's left edge at every breakpoint, so this stays
              at 13px. (It used to get pushed to 16.666% at md, which is where
              the 2-column marker cell ends and the headline begins — the line
              came down straight through the first letter of every title.) */}
          <div className="absolute top-0 left-[13px] hidden h-full w-px bg-bone/12 md:block">
            <motion.div
              className="absolute top-0 left-0 w-px origin-top"
              style={{
                scaleY: lineScale,
                height: "100%",
                background:
                  "linear-gradient(180deg,#ff5e2b,#ff0033 40%,#8f0019)",
                boxShadow: "0 0 14px rgba(255,0,51,.65)",
              }}
            />
          </div>

          {PROCESS.map((p) => (
            <motion.div
              key={p.step}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-15%" }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="group relative grid gap-4 py-10 md:grid-cols-12 md:gap-8"
              data-cursor-hover
            >
              {/* Hover furniture, all painted behind the content and all driven
                  off `group`, so there is no per-row React state and nothing
                  animates on the main thread except transform/opacity. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 origin-left scale-x-0 bg-[linear-gradient(90deg,rgba(255,0,51,.13),rgba(255,0,51,.03)_45%,transparent)] transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100"
              />
              {/* Resting hairline + the blood rule that wipes across it */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-bone/10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-blood shadow-[0_0_12px_rgba(255,0,51,.8)] transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100"
              />

              <div className="flex items-center gap-5 md:col-span-2">
                <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-bone/25 bg-void font-mono text-[9px] transition-[background-color,border-color,color,scale] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-125 group-hover:border-blood group-hover:bg-blood group-hover:text-void">
                  {p.step}
                </span>
                {/* Marker halo — a ring that blooms out around the step number
                    while the row is hovered. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 h-7 w-7 scale-75 rounded-full border border-blood/45 opacity-0 transition-all duration-[700ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.9] group-hover:opacity-100"
                />
              </div>

              {/* Title rolls: the bone copy lifts out while a blood copy rises
                  into its place. Both live in the same grid cell so the mask is
                  exactly one line tall and nothing is absolutely positioned. */}
              <h3 className="font-display text-[clamp(2rem,5vw,4.2rem)] leading-[0.95] md:col-span-4">
                <span className="relative grid overflow-hidden pt-[0.06em] -mt-[0.06em]">
                  <span className="[grid-area:1/1] transition-transform duration-[750ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-[105%]">
                    {p.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className="[grid-area:1/1] translate-y-[105%] text-blood transition-transform duration-[750ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0"
                  >
                    {p.title}
                  </span>
                </span>
              </h3>

              <p className="font-body text-[0.95rem] leading-relaxed text-bone/65 transition-[color,translate] duration-[750ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1.5 group-hover:text-bone/90 md:col-span-5 md:col-start-8 md:text-base">
                {p.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
