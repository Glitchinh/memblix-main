"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { PROJECTS, type Project } from "@/lib/data";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";
import ScrambleText from "@/components/ui/ScrambleText";

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const hasPointer = useHasPointer();

  return (
    <article
      className="group relative h-full w-[80vw] shrink-0 overflow-hidden rounded-[22px] border border-bone/12 bg-carbon sm:w-[62vw] lg:w-[42vw]"
      data-cursor-hover
      data-cursor-label="View"
    >
      {/* Generated art — no external image assets, so nothing to 404 on deploy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
        style={{
          background: `
            radial-gradient(80% 60% at 20% 15%, hsla(${project.hue},100%,50%,.55), transparent 60%),
            radial-gradient(70% 70% at 85% 80%, hsla(${Number(project.hue) + 18},100%,45%,.42), transparent 62%),
            linear-gradient(160deg,#0a0a0c,#18181d)
          `,
        }}
      />
      <div aria-hidden="true" className="absolute inset-0 grid-lines opacity-25" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg,rgba(4,4,5,.15),rgba(4,4,5,.55) 55%,rgba(4,4,5,.94))",
        }}
      />

      {/* Sheen sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 translate-x-[-120%] transition-transform duration-[1.1s] ease-out group-hover:translate-x-[120%]"
        style={{
          background:
            "linear-gradient(105deg,transparent 35%,rgba(255,255,255,.16) 50%,transparent 65%)",
        }}
      />

      <div className="relative flex h-full flex-col justify-between p-7 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <span className="font-mono text-[10px] tracking-[0.22em] text-bone/70">
            {String(index + 1).padStart(2, "0")} / {project.year}
          </span>
          <span className="rounded-full border border-bone/25 px-3 py-1 font-mono text-[9px] tracking-[0.18em] uppercase backdrop-blur-sm">
            {project.category}
          </span>
        </div>

        <div>
          <p className="eyebrow mb-2 text-blood">{project.client}</p>
          <h3 className="font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[0.92]">
            {hasPointer ? (
              <ScrambleText text={project.title} speed={28} />
            ) : (
              project.title
            )}
          </h3>

          <div className="mt-6 flex items-end justify-between gap-6 border-t border-bone/15 pt-5">
            <div>
              <p className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none text-grad-blood">
                {project.metric}
              </p>
              <p className="mt-1 font-mono text-[9.5px] tracking-[0.16em] uppercase text-bone/60">
                {project.metricLabel}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-bone/25 text-sm transition-all duration-500 group-hover:border-transparent group-hover:bg-blood group-hover:text-void"
            >
              ↗
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Horizontally scrolling gallery pinned to the viewport.
 *
 * The outer section is tall; the inner viewport is sticky and full-height.
 * Vertical scroll progress is mapped to a negative X translation on the track,
 * so the page "turns sideways" without hijacking the scrollbar.
 *
 * On touch devices the same markup falls back to a native horizontal
 * swipe area, which is far better UX than a pinned scroll-jack.
 */
export default function HorizontalWork() {
  const ref = useRef<HTMLDivElement | null>(null);
  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const pinned = hasPointer && !reduced;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // Leaves the last card fully visible at the end of travel.
  const x = useTransform(scrollYProgress, [0, 1], ["2vw", "-78%"]);
  const headingX = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);

  if (!pinned) {
    return (
      <section id="work" ref={ref} className="relative z-10 py-[10vh]">
        <div className="mb-8 px-[5vw]">
          <span className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-blood" />
            05 / Selected Work
          </span>
          <h2 className="mt-4 font-display display-lg">
            PROOF,
            <br />
            <span className="text-grad">NOT PROMISES.</span>
          </h2>
          <p className="mt-4 font-mono text-[10px] tracking-[0.2em] uppercase text-dust">
            Swipe →
          </p>
        </div>
        {/* Native horizontal scroll — the right pattern on touch */}
        <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[5vw] pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PROJECTS.map((p, i) => (
            <div key={p.id} className="h-[62vh] snap-center">
              <ProjectCard project={p} index={i} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="work"
      ref={ref}
      className="relative z-10"
      style={{ height: `${PROJECTS.length * 62}vh` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        {/* Drifting heading */}
        <motion.div style={{ x: headingX }} className="mb-8 px-[5vw]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="eyebrow flex items-center gap-3">
                <span className="h-px w-8 bg-blood" />
                05 / Selected Work
              </span>
              <h2 className="mt-4 font-display display-md">
                PROOF, <span className="text-grad">NOT PROMISES.</span>
              </h2>
            </div>
            <p className="max-w-[26ch] font-body text-sm text-dust">
              Five engagements, five very different problems. Keep scrolling —
              the page moves sideways.
            </p>
          </div>
        </motion.div>

        {/* The track */}
        <motion.div style={{ x }} className="flex h-[58vh] gap-6 will-change-transform">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}

          {/* End cap */}
          <div className="grad-border flex h-full w-[46vw] shrink-0 flex-col items-center justify-center gap-5 rounded-[22px] p-10 text-center lg:w-[32vw]">
            <span className="eyebrow">End of reel</span>
            <p className="font-display text-[clamp(1.8rem,3.6vw,3rem)] leading-[0.95]">
              YOURS
              <br />
              <span className="text-grad-blood">NEXT?</span>
            </p>
            <a
              href="#contact"
              className="btn-fill rounded-full border border-bone/25 px-6 py-3 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors duration-500 hover:border-transparent hover:text-void"
              data-cursor-hover
            >
              Start a project
            </a>
          </div>
        </motion.div>

        {/* Progress rail */}
        <div className="mt-8 px-[5vw]">
          <div className="h-px w-full bg-bone/12">
            <motion.div
              className="h-px origin-left bg-gradient-to-r from-blood to-flare"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
