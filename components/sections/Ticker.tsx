"use client";

import Marquee from "@/components/ui/Marquee";

/**
 * Two counter-rotating diagonal marquee bands that cross each other.
 */
export default function Ticker() {
  const words = [
    "STRATEGY",
    "IDENTITY",
    "MOTION",
    "WEB",
    "CAMPAIGN",
    "CONTENT",
    "GROWTH",
    "FILM",
  ];

  return (
    <section className="relative z-10 my-[8vh] overflow-hidden py-[6vh]">
      {/* Band 1 — tilted left */}
      <div className="relative -rotate-[2.4deg] border-y border-blood/30 bg-gradient-to-r from-scab via-blood to-rust py-4 sm:py-5">
        <Marquee duration={22} gap="3rem">
          {words.map((w) => (
            <span
              key={w}
              className="flex items-center gap-8 font-display text-[clamp(1.6rem,4.2vw,3.4rem)] whitespace-nowrap text-void"
            >
              {w}
              <span className="text-void/50">/</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* Band 2 — tilted right, outlined, overlapping */}
      <div className="relative -mt-3 rotate-[1.8deg] border-y border-bone/10 bg-carbon/85 py-4 backdrop-blur-sm sm:py-5">
        <Marquee duration={30} direction="right" gap="3rem">
          {words.map((w) => (
            <span
              key={w}
              className="flex items-center gap-8 font-display text-[clamp(1.6rem,4.2vw,3.4rem)] whitespace-nowrap text-outline"
            >
              {w}
              <span className="text-blood not-italic">✳</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
