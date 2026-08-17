"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { SERVICES, type Service } from "@/lib/data";
import { FadeUp } from "@/components/ui/RevealText";

/**
 * One card in the stack.
 *
 * Each card is sticky at a slightly different top offset, so as you scroll the
 * previous card stays pinned while the next slides over it. The pinned card
 * simultaneously scales down and desaturates, producing a physical "deck of
 * cards" compression.
 */
function StackCard({
  service,
  index,
  total,
  progress,
}: {
  service: Service;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  // The slice of overall progress during which this card is being covered.
  const start = index / total;
  const end = (index + 1) / total;

  const scale = useTransform(progress, [start, end], [1, 0.86]);
  const rotate = useTransform(progress, [start, end], [0, index % 2 ? -2.5 : 2.5]);
  // Brightness only — a blur filter on an element this large is expensive and
  // would repaint on every frame of the stack compression.
  const filter = useTransform(
    progress,
    [start, end],
    ["brightness(1)", "brightness(0.4)"],
  );

  return (
    <div
      className="sticky flex justify-center"
      style={{ top: `calc(14vh + ${index * 2.2}rem)` }}
    >
      <motion.article
        style={{ scale, rotate, filter, transformOrigin: "center top" }}
        className="relative w-full overflow-hidden rounded-[28px] border border-bone/12 bg-carbon shadow-[0_40px_120px_-40px_rgba(0,0,0,.9)]"
      >
        {/* Gradient wash */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-[0.22]`}
        />
        {/* Blooming corner light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-1/3 -right-1/4 h-[70%] w-[60%] rounded-full opacity-60"
          style={{
            background:
              "radial-gradient(circle,rgba(255,0,51,.35),transparent 65%)",
            filter: "blur(70px)",
          }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 dot-grid opacity-[0.15]" />

        <div className="relative grid gap-8 p-7 sm:p-10 md:grid-cols-12 md:gap-6 lg:p-14">
          {/* Index + title */}
          <div className="md:col-span-5">
            <div className="mb-6 flex items-center gap-4">
              <span className="font-mono text-[11px] tracking-[0.2em] text-blood">
                {service.index}
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-blood/60 to-transparent" />
            </div>

            <h3 className="font-display text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[0.9]">
              {service.title}
            </h3>

            <p className="mt-4 font-editorial text-lg italic text-blood/90 sm:text-xl">
              {service.kicker}
            </p>
          </div>

          {/* Body + deliverables */}
          <div className="flex flex-col justify-between gap-8 md:col-span-6 md:col-start-7">
            <p className="font-body text-[0.98rem] leading-relaxed text-bone/75 sm:text-lg">
              {service.body}
            </p>

            <ul className="grid gap-0">
              {service.deliverables.map((d) => (
                <li
                  key={d}
                  className="group flex items-center justify-between gap-4 border-t border-bone/10 py-3 last:border-b"
                >
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-bone/80 sm:text-[11px]">
                    {d}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-blood opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    →
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function StackCards() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <section id="services" className="relative z-10 px-[5vw] pt-[10vh] pb-[6vh]">
      {/* Header */}
      <div className="mx-auto mb-[8vh] max-w-[1500px]">
        <div className="grid gap-8 border-b border-bone/10 pb-8 md:grid-cols-12">
          <FadeUp className="md:col-span-3">
            <span className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-blood" />
              02 / Capabilities
            </span>
          </FadeUp>
          <FadeUp delay={0.1} className="md:col-span-6">
            <h2 className="font-display display-lg">
              FIVE WAYS
              <br />
              <span className="text-grad">TO WIN.</span>
            </h2>
          </FadeUp>
          <FadeUp delay={0.2} className="md:col-span-3 md:self-end">
            <p className="font-body text-sm leading-relaxed text-dust">
              Hire us for one. Most clients end up using all five, because the
              pieces are designed to feed each other.
            </p>
          </FadeUp>
        </div>
      </div>

      {/* The stack */}
      <div ref={ref} className="mx-auto max-w-[1400px]">
        {SERVICES.map((s, i) => (
          <StackCard
            key={s.id}
            service={s}
            index={i}
            total={SERVICES.length}
            progress={scrollYProgress}
          />
        ))}
        {/* Runway so the last card can settle before the next section */}
        <div className="h-[45vh]" aria-hidden="true" />
      </div>
    </section>
  );
}
