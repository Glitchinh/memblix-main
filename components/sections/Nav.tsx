"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { BRAND, NAV_LINKS } from "@/lib/data";
import ScrambleText from "@/components/ui/ScrambleText";
import MagneticButton from "@/components/ui/MagneticButton";

export default function Nav() {
  const { scrollY } = useScroll();
  const [condensed, setCondensed] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => setCondensed(v > 80));

  // Close the drawer on Escape, and lock body scroll while it's open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 1.9, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 z-[9990] w-full"
      >
        <div
          className={`mx-auto flex items-center justify-between gap-6 px-[5vw] transition-all duration-500 ${
            condensed
              ? "border-b border-bone/10 bg-void/70 py-4 backdrop-blur-xl"
              : "border-b border-transparent py-6"
          }`}
        >
          {/* Wordmark */}
          <a
            href="#top"
            className="group relative flex items-center gap-3"
            data-cursor-hover
            data-cursor-label="Top"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inset-0 rounded-full bg-blood animate-glow" />
              <span className="absolute inset-0 rounded-full bg-blood" />
            </span>
            <span className="font-display text-xl tracking-tight sm:text-2xl">
              <ScrambleText text={BRAND.name} speed={26} />
            </span>
          </a>

          {/* Desktop links */}
          <nav className="hidden items-center gap-9 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="link-swap font-mono text-[11px] tracking-[0.22em] uppercase"
                data-cursor-hover
              >
                <span>{l.label}</span>
                <span aria-hidden="true">{l.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <MagneticButton href="#contact" strength={12} cursorLabel="Talk">
              <span className="btn-fill hidden rounded-full border border-bone/20 px-6 py-2.5 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-500 hover:border-transparent sm:inline-block">
                Start a project
              </span>
            </MagneticButton>

            {/* Burger */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="relative z-[10002] flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-full border border-bone/15 lg:hidden"
              data-cursor-hover
            >
              <motion.span
                className="block h-[1.5px] w-4 bg-bone"
                animate={open ? { rotate: 45, y: 3.25 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.35 }}
              />
              <motion.span
                className="block h-[1.5px] w-4 bg-bone"
                animate={open ? { rotate: -45, y: -3.25 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.35 }}
              />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[10001] flex flex-col justify-between overflow-hidden bg-carbon px-[6vw] pt-28 pb-10 lg:hidden"
            initial={{ clipPath: "circle(0% at 92% 5%)" }}
            animate={{ clipPath: "circle(150% at 92% 5%)" }}
            exit={{ clipPath: "circle(0% at 92% 5%)" }}
            transition={{ duration: 0.75, ease: [0.87, 0, 0.13, 1] }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-50"
              style={{
                background:
                  "radial-gradient(120% 80% at 100% 0%, rgba(255,0,51,.28), transparent 60%)",
              }}
            />

            <nav className="relative flex flex-col gap-1">
              {NAV_LINKS.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.22 + i * 0.07,
                    duration: 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex items-baseline gap-4 border-b border-bone/10 py-4"
                >
                  <span className="font-mono text-[10px] text-blood">
                    0{i + 1}
                  </span>
                  <span className="font-display text-[13vw] leading-[0.9] transition-colors duration-300 group-hover:text-blood">
                    {l.label}
                  </span>
                </motion.a>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="relative flex flex-col gap-2"
            >
              <span className="eyebrow">Get in touch</span>
              <a
                href={`mailto:${BRAND.email}`}
                className="font-editorial text-2xl italic text-bone"
              >
                {BRAND.email}
              </a>
              <span className="eyebrow mt-3">{BRAND.location}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
