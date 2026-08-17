"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { BRAND } from "@/lib/data";
import MagneticButton from "@/components/ui/MagneticButton";
import StaticField from "@/components/ui/StaticField";
import { RevealChars } from "@/components/ui/RevealText";

export default function CTA() {
  /* The static field punches a dithered hole around every [data-static-hole]
     block below, so the copy reads as carved out of the noise — and no bright
     resolved glyph ever lands behind text. */
  const contentRef = useRef<HTMLDivElement | null>(null);

  return (
    <section
      id="contact"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-void px-[5vw] py-[14vh]"
    >
      <StaticField contentRef={contentRef} radius={200} />

      <div
        ref={contentRef}
        className="relative flex w-full max-w-[1500px] flex-col items-center text-center"
      >
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          data-static-hole
          className="eyebrow mb-8 flex items-center gap-3"
        >
          <span className="h-px w-8 bg-blood" />
          10 / Let&apos;s go
          <span className="h-px w-8 bg-blood" />
        </motion.span>

        <div data-static-hole className="flex flex-col items-center">
          <h2 className="font-display leading-[0.82]">
            <span className="sr-only">
              Got something worth building? Let&apos;s make noise.
            </span>
            <span
              aria-hidden="true"
              className="block text-[clamp(3rem,13vw,13rem)] text-bone"
            >
              <RevealChars text="LET'S MAKE" />
            </span>
            <span
              aria-hidden="true"
              className="block text-[clamp(3rem,13vw,13rem)] text-outline-red"
            >
              <RevealChars text="SOME NOISE" delay={0.3} />
            </span>
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.35 }}
            className="mt-10 max-w-[46ch] font-body text-base leading-relaxed text-bone/70 sm:text-lg"
          >
            Tell us what you&apos;re building and what&apos;s in the way.
            We&apos;ll come back within two business days with a point of view —
            not a questionnaire.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.45 }}
          className="mt-12 flex flex-col items-center gap-6"
        >
          <MagneticButton
            href={`mailto:${BRAND.email}`}
            strength={28}
            cursorLabel="Email"
          >
            <span
              data-static-hole
              className="flex items-center gap-4 rounded-full bg-blood px-9 py-5 font-mono text-[11px] tracking-[0.22em] text-void uppercase transition-colors duration-500 hover:bg-bone sm:px-12 sm:py-6 sm:text-[12px]"
            >
              {BRAND.email}
              <span aria-hidden="true" className="text-base">
                ↗
              </span>
            </span>
          </MagneticButton>

          <div
            data-static-hole
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
          >
            <a
              href={`tel:${BRAND.phone.replace(/[^\d+]/g, "")}`}
              className="link-wipe font-mono text-[11px] tracking-[0.18em] text-dust uppercase transition-colors hover:text-bone"
              data-cursor-hover
            >
              {BRAND.phone}
            </a>
            <span className="font-mono text-[11px] tracking-[0.18em] text-fog uppercase">
              {BRAND.location}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
