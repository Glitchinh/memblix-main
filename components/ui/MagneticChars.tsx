"use client";

import { useCallback, useEffect, useRef } from "react";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";

type Vec = { x: number; y: number; s: number };

/**
 * Letters bend toward the pointer with a distance falloff, then ease home.
 *
 * Two deliberate choices:
 *
 * 1. One rAF loop drives every glyph and writes `transform` straight to the
 *    DOM. Per-glyph springs would mean three MotionValues and three
 *    subscriptions per character; a 12-letter word would carry 36 of them.
 *
 * 2. Glyph centres are measured once at rest (and re-measured on resize)
 *    relative to the host box. Reading transformed children every pointermove
 *    would feed the transform we just wrote back into the geometry we read.
 */
export default function MagneticChars({
  text,
  className = "",
  radius = 190,
  pull = 30,
  lift = 0.3,
}: {
  text: string;
  className?: string;
  /** Influence radius in px. */
  radius?: number;
  /** Peak displacement toward the pointer, in px. */
  pull?: number;
  /** Peak extra scale at the pointer (0.3 → 130%). */
  lift?: number;
}) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const glyphs = useRef<(HTMLSpanElement | null)[]>([]);
  const centres = useRef<{ x: number; y: number }[]>([]);
  const target = useRef<Vec[]>([]);
  const current = useRef<Vec[]>([]);
  const hostRect = useRef<DOMRect | null>(null);
  const rectDirty = useRef(true);
  const engaged = useRef(false);
  const raf = useRef<number | null>(null);
  const running = useRef(false);

  const hasPointer = useHasPointer();
  const reduced = usePrefersReducedMotion();
  const active = hasPointer && !reduced;

  const chars = Array.from(text);

  // Reset the per-glyph state whenever the string changes length.
  if (target.current.length !== chars.length) {
    target.current = chars.map(() => ({ x: 0, y: 0, s: 1 }));
    current.current = chars.map(() => ({ x: 0, y: 0, s: 1 }));
  }

  const measure = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;

    // Measure at identity — a live transform would skew the centres.
    for (const el of glyphs.current) if (el) el.style.transform = "";

    const hr = host.getBoundingClientRect();
    hostRect.current = hr;
    rectDirty.current = false;
    centres.current = glyphs.current.map((el) => {
      if (!el) return { x: 0, y: 0 };
      const r = el.getBoundingClientRect();
      return {
        x: r.left - hr.left + r.width / 2,
        y: r.top - hr.top + r.height / 2,
      };
    });
  }, []);

  const frame = useCallback(() => {
    let moving = false;

    for (let i = 0; i < glyphs.current.length; i += 1) {
      const el = glyphs.current[i];
      const tar = target.current[i];
      const cur = current.current[i];
      if (!el || !tar || !cur) continue;

      cur.x += (tar.x - cur.x) * 0.16;
      cur.y += (tar.y - cur.y) * 0.16;
      cur.s += (tar.s - cur.s) * 0.16;

      if (
        Math.abs(tar.x - cur.x) > 0.05 ||
        Math.abs(tar.y - cur.y) > 0.05 ||
        Math.abs(tar.s - cur.s) > 0.002
      ) {
        moving = true;
      }

      el.style.transform = `translate3d(${cur.x.toFixed(2)}px,${cur.y.toFixed(
        2,
      )}px,0) scale(${cur.s.toFixed(3)})`;
    }

    if (moving || engaged.current) {
      raf.current = requestAnimationFrame(frame);
      return;
    }

    // Land exactly on identity so no sub-pixel transform is left behind
    // (a stale fractional translate makes text render slightly soft).
    for (let i = 0; i < glyphs.current.length; i += 1) {
      const el = glyphs.current[i];
      const cur = current.current[i];
      if (el) el.style.transform = "";
      if (cur) {
        cur.x = 0;
        cur.y = 0;
        cur.s = 1;
      }
    }
    running.current = false;
    raf.current = null;
  }, []);

  const kick = useCallback(() => {
    if (running.current) return;
    running.current = true;
    raf.current = requestAnimationFrame(frame);
  }, [frame]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !active) return;

    measure();

    const onMove = (e: PointerEvent) => {
      if (rectDirty.current || !hostRect.current) {
        hostRect.current = host.getBoundingClientRect();
        rectDirty.current = false;
      }
      const hr = hostRect.current;
      const px = e.clientX - hr.left;
      const py = e.clientY - hr.top;

      let near = false;
      for (let i = 0; i < centres.current.length; i += 1) {
        const c = centres.current[i];
        const tar = target.current[i];
        if (!c || !tar) continue;

        const dx = px - c.x;
        const dy = py - c.y;
        const d = Math.hypot(dx, dy);

        if (d > radius) {
          tar.x = 0;
          tar.y = 0;
          tar.s = 1;
          continue;
        }

        near = true;
        // Quadratic falloff reads far more "magnetic" than linear.
        const f = (1 - d / radius) ** 2;
        const inv = d === 0 ? 0 : 1 / d;
        tar.x = dx * inv * f * pull;
        tar.y = dy * inv * f * pull;
        tar.s = 1 + f * lift;
      }

      engaged.current = near;
      kick();
    };

    // The host rect moves with scroll and layout; invalidate rather than
    // re-read it on every single pointer event.
    const invalidate = () => {
      rectDirty.current = true;
    };

    // Only listen while the word is anywhere near the viewport.
    let listening = false;
    const attach = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("pointermove", onMove, { passive: true });
    };
    const detach = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("pointermove", onMove);
      engaged.current = false;
      for (const tar of target.current) {
        tar.x = 0;
        tar.y = 0;
        tar.s = 1;
      }
      kick();
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) attach();
        else detach();
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(host);

    const ro = new ResizeObserver(() => measure());
    ro.observe(host);

    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate);

    return () => {
      io.disconnect();
      ro.disconnect();
      detach();
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      raf.current = null;
      running.current = false;
    };
  }, [active, measure, kick, radius, pull, lift]);

  return (
    <span
      ref={hostRef}
      className={`inline-block ${className}`}
      aria-label={text}
    >
      {chars.map((c, i) => (
        <span
          key={`${c}-${i}`}
          aria-hidden="true"
          ref={(el) => {
            glyphs.current[i] = el;
          }}
          className="inline-block will-change-transform"
        >
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}
