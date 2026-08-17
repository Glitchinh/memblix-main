"use client";

import VelocityMarquee from "@/components/ui/VelocityMarquee";

const ROW_A = [
  "BRAND SYSTEMS",
  "MOTION",
  "CAMPAIGNS",
  "WEB",
  "FILM",
  "SOUND",
] as const;

const ROW_B = [
  "NO BRIEF TOO WEIRD",
  "AWARDS ARE A BYPRODUCT",
  "SHIP IT SIDEWAYS",
  "MAKE IT LOUD",
] as const;

/**
 * Two counter-running bands whose speed and lean track scroll velocity.
 * Negative `baseVelocity` on the second row makes them scissor past each
 * other, and both flip direction together when you scroll back up.
 */
export default function VelocityBand() {
  return (
    <section
      aria-hidden="true"
      className="relative z-10 overflow-hidden py-[6vh]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg,transparent,rgba(255,0,51,.07),transparent)",
        }}
      />

      {/* Tilted and slightly overscaled so the rotation never exposes a
          triangle of background at the edges. */}
      <div className="relative -rotate-[1.8deg] scale-[1.08]">
        <VelocityMarquee
          baseVelocity={2.6}
          className="border-y border-bone/10 py-3"
        >
          {ROW_A.map((w) => (
            <span
              key={w}
              className="mx-5 flex items-center gap-5 font-display text-[clamp(1.9rem,5.5vw,4.6rem)] leading-none whitespace-nowrap text-bone/85"
            >
              {w}
              <span className="text-[0.4em] text-blood">✳</span>
            </span>
          ))}
        </VelocityMarquee>

        <VelocityMarquee
          baseVelocity={-2.6}
          className="border-b border-bone/10 py-3"
        >
          {ROW_B.map((w) => (
            <span
              key={w}
              className="mx-5 flex items-center gap-5 font-display text-[clamp(1.9rem,5.5vw,4.6rem)] leading-none whitespace-nowrap text-outline-red"
            >
              {w}
              <span className="text-[0.4em] text-flare">✳</span>
            </span>
          ))}
        </VelocityMarquee>
      </div>
    </section>
  );
}
