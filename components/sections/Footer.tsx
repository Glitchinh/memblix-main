"use client";

import { motion } from "motion/react";
import { BRAND, NAV_LINKS } from "@/lib/data";
import { useClock } from "@/lib/hooks";
import ScrambleText from "@/components/ui/ScrambleText";

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Behance", href: "https://behance.net" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Dribbble", href: "https://dribbble.com" },
] as const;

export default function Footer() {
  const nyc = useClock("America/New_York");
  const tokyo = useClock("Asia/Tokyo");
  const year = 2026;

  return (
    <footer className="relative z-10 overflow-hidden border-t border-bone/10 bg-carbon pt-[8vh]">
      {/* Top ambient bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[20%] left-1/2 h-[50vw] w-[80vw] -translate-x-1/2 rounded-full"
        style={{
          background: "radial-gradient(circle,rgba(255,0,51,.13),transparent 62%)",
          filter: "blur(90px)",
        }}
      />

      {/* Red glow rising from the bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%]"
        style={{
          background:
            "linear-gradient(0deg, rgba(255,0,51,.42) 0%, rgba(209,0,41,.26) 22%, rgba(143,0,25,.14) 45%, transparent 82%)",
        }}
      />
      {/* Hot core centred on the bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-28%] left-1/2 h-[46vw] w-[110vw] -translate-x-1/2 rounded-[50%] animate-glow"
        style={{
          background:
            "radial-gradient(circle, rgba(255,94,43,.45) 0%, rgba(255,0,51,.34) 35%, transparent 70%)",
          filter: "blur(70px)",
        }}
      />
      {/* Crisp bottom hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, #ff0033 35%, #ff5e2b 65%, transparent)",
          boxShadow: "0 0 24px rgba(255,0,51,.9)",
        }}
      />

      <div className="relative px-[5vw]">
        <div className="mx-auto max-w-[1500px]">
          {/* Link columns */}
          <div className="grid gap-10 border-b border-bone/10 pb-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="font-editorial text-2xl italic text-bone/90">
                Chaos, engineered.
              </p>
              <p className="mt-4 max-w-[30ch] font-body text-sm leading-relaxed text-dust">
                An independent creative agency for brands that would rather be
                argued about than ignored.
              </p>

              {/* Live clocks */}
              <div className="mt-7 flex gap-8">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-fog">
                    Brooklyn
                  </p>
                  <p className="font-mono text-sm tabular-nums text-bone">
                    {nyc || "--:--:--"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-fog">
                    Tokyo
                  </p>
                  <p className="font-mono text-sm tabular-nums text-bone">
                    {tokyo || "--:--:--"}
                  </p>
                </div>
              </div>
            </div>

            <nav className="md:col-span-3 md:col-start-6">
              <p className="eyebrow mb-5">Navigate</p>
              <ul className="space-y-2.5">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="link-swap font-body text-sm text-bone/75"
                      data-cursor-hover
                    >
                      <span>{l.label}</span>
                      <span aria-hidden="true">{l.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="md:col-span-3">
              <p className="eyebrow mb-5">Elsewhere</p>
              <ul className="space-y-2.5">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-swap font-body text-sm text-bone/75"
                      data-cursor-hover
                    >
                      <span>{s.label}</span>
                      <span aria-hidden="true">{s.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Giant wordmark */}
          <div className="relative py-8">
            <motion.h2
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-5%" }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-center text-[19vw] leading-[0.78] text-outline select-none"
              aria-hidden="true"
            >
              {BRAND.name}
            </motion.h2>
          </div>

          {/* Legal bar */}
          <div className="flex flex-col-reverse items-center justify-between gap-5 border-t border-bone/10 py-7 sm:flex-row">
            <p className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-fog">
              © {year} {BRAND.name} Studio — All rights reserved
            </p>

            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.16em] uppercase text-dust">
                <span className="h-1.5 w-1.5 rounded-full bg-blood animate-glow" />
                Available for work
              </span>
              <a
                href="#top"
                className="font-mono text-[9.5px] tracking-[0.16em] uppercase text-dust transition-colors hover:text-blood"
                data-cursor-hover
              >
                <ScrambleText text="BACK TO TOP ↑" speed={26} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
