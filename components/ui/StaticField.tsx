"use client";

import { useEffect, useRef } from "react";
import { useHasPointer, usePrefersReducedMotion } from "@/lib/hooks";

/* --------------------------------------------------------------------------
   STATIC FIELD
   A full-bleed field of monospace noise. The pointer is a signal source: in
   its radius the random glyphs lock to MESSAGE and brighten, so pointing at
   the field pulls readable text out of the static. Every descendant of
   contentRef marked [data-static-hole] is punched out with a dithered edge,
   which makes the copy read as if it were carved out of the noise rather than
   laid on top of it — and keeps bright glyphs from ever landing behind text.

   Deliberately gradient-free — flat colour tiers and glyphs, nothing else.
   -------------------------------------------------------------------------- */

/* Flat tiers, dimmest first. No interpolation, no gradients. */
const TIERS = [
  "rgba(255,0,51,0.22)",
  "rgba(255,0,51,0.52)",
  "rgba(255,53,85,0.82)",
  "rgba(246,244,241,0.94)",
];

const MESSAGE = "MEMBLIX · LET'S MAKE SOME NOISE · ";

/* Every glyph the field can draw. MESSAGE is folded in so the resolved text
   never hits a character the atlas doesn't have. */
const CHARS = Array.from(
  new Set(
    ("MEMBLIXLETSMAKESOMENOISE0123456789#*+/\\|<>=:." + MESSAGE)
      .replace(/ /g, "")
      .split(""),
  ),
);
const CHAR_INDEX = new Map(CHARS.map((c, i) => [c, i]));

const CELL = 20; // css px per glyph cell
const CHURN_MS = 90; // ~11fps scramble; a smooth churn reads as video, not static
const FEATHER = 46; // px band where the headline hole dithers out
const DENSITY = 0.62; // fraction of cells lit outside the halo

/* Stable pseudo-random in [0,1). Deterministic per cell so the field doesn't
   shimmer between frames unless `seed` actually changes. */
function hash(a: number, b: number, c: number) {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

export default function StaticField({
  contentRef,
  radius = 190,
}: {
  contentRef?: React.RefObject<HTMLElement | null>;
  radius?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const hasPointer = useHasPointer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = 1;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let cellPx = 0;

    /* ---- glyph atlas ---------------------------------------------------
       One drawImage per cell is far cheaper than one fillText per cell, and
       a full-bleed field is a few thousand cells on every frame. */
    const atlas = document.createElement("canvas");
    const actx = atlas.getContext("2d");
    if (!actx) return;

    const monoFamily = () => {
      const probe = document.createElement("span");
      probe.className = "font-mono";
      probe.style.cssText = "position:absolute;visibility:hidden";
      document.body.appendChild(probe);
      const family = getComputedStyle(probe).fontFamily || "monospace";
      probe.remove();
      return family;
    };

    const buildAtlas = () => {
      cellPx = Math.round(CELL * dpr);
      atlas.width = CHARS.length * cellPx;
      atlas.height = TIERS.length * cellPx;
      actx.setTransform(1, 0, 0, 1, 0, 0);
      actx.clearRect(0, 0, atlas.width, atlas.height);
      actx.font = `${Math.round(13 * dpr)}px ${monoFamily()}`;
      actx.textAlign = "center";
      actx.textBaseline = "middle";
      for (let t = 0; t < TIERS.length; t++) {
        actx.fillStyle = TIERS[t];
        for (let i = 0; i < CHARS.length; i++) {
          actx.fillText(
            CHARS[i],
            i * cellPx + cellPx / 2,
            t * cellPx + cellPx / 2,
          );
        }
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      buildAtlas();
    };

    /* Tracked on window, not the canvas, so the halo keeps following while the
       pointer is over the headline sitting on top of it. Coordinates outside
       the canvas simply put the halo out of frame, which is the right result. */
    const pointer = { x: -9999, y: -9999, seen: false };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.seen = true;
    };

    let seed = 0;
    let lastChurn = -Infinity;
    /* Last timestamp handed to paint(), so a repaint forced from outside the
       rAF loop (see the ResizeObserver below) can resume the drift where it
       left off instead of snapping back to t=0. */
    let lastT = 0;

    const paint = (t: number) => {
      lastT = t;
      // Resolve centre: the pointer, or a slow drift where there isn't one.
      let cx: number;
      let cy: number;
      if (hasPointer && pointer.seen) {
        cx = pointer.x;
        cy = pointer.y;
      } else {
        cx = w * (0.5 + 0.3 * Math.sin(t / 4200));
        cy = h * (0.5 + 0.24 * Math.sin(t / 3100 + 1.1));
      }

      // One dithered hole per marked copy block, in canvas space. Cheap enough
      // to re-measure every frame, which keeps it correct while the reveal
      // animations and the magnetic button are still moving things around.
      const holes: { x0: number; y0: number; x1: number; y1: number }[] = [];
      const host = contentRef?.current;
      if (host) {
        const cr = canvas.getBoundingClientRect();
        const marked = host.querySelectorAll<HTMLElement>("[data-static-hole]");
        for (const el of marked) {
          const hr = el.getBoundingClientRect();
          if (!hr.width || !hr.height) continue;
          holes.push({
            x0: hr.left - cr.left - 22,
            y0: hr.top - cr.top - 16,
            x1: hr.right - cr.left + 22,
            y1: hr.bottom - cr.top + 16,
          });
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const r2 = radius * radius;

      for (let row = 0; row < rows; row++) {
        const y = row * CELL;
        for (let col = 0; col < cols; col++) {
          const x = col * CELL;

          // Chebyshev-style signed distance to each hole rect: negative inside.
          let masked = false;
          for (let i = 0; i < holes.length; i++) {
            const H = holes[i];
            const sd = Math.max(H.x0 - x, x - H.x1, H.y0 - y, y - H.y1);
            if (sd < 0) {
              masked = true;
              break;
            }
            if (sd < FEATHER && hash(col, row, 7 + i) > sd / FEATHER) {
              masked = true;
              break;
            }
          }
          if (masked) continue;

          const dx = x + CELL / 2 - cx;
          const dy = y + CELL / 2 - cy;
          const d2 = dx * dx + dy * dy;

          let tier: number;
          let ci: number;

          if (d2 < r2) {
            // Inside the signal halo: lock to MESSAGE, brighten toward centre.
            const f = 1 - Math.sqrt(d2) / radius;
            tier = f > 0.6 ? 3 : 2;
            const mi =
              (((col + row * 5) % MESSAGE.length) + MESSAGE.length) %
              MESSAGE.length;
            const ch = MESSAGE[mi];
            if (ch === " ") continue;
            ci = CHAR_INDEX.get(ch) ?? 0;
          } else {
            const rnd = hash(col, row, seed);
            if (rnd < 1 - DENSITY) continue; // sparse field reads as static
            tier = rnd > 0.965 ? 1 : 0;
            ci =
              Math.floor(hash(col, row, seed + 31) * CHARS.length) %
              CHARS.length;
          }

          ctx.drawImage(
            atlas,
            ci * cellPx,
            tier * cellPx,
            cellPx,
            cellPx,
            x,
            y,
            CELL,
            CELL,
          );
        }
      }
    };

    // Reduced motion: one frame, no loop, no pointer tracking.
    if (reduced) {
      resize();
      paint(0);
      const ro = new ResizeObserver(() => {
        resize();
        paint(0);
      });
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    let raf = 0;
    let visible = true;

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      /* If the canvas had no layout box when the effect ran, resize() bailed
         and left the field unsized. ResizeObserver normally recovers, but it is
         driven by the same rendering pipeline as rAF, so a canvas that is first
         laid out while the page isn't compositing can miss both. Retry here. */
      if (!w || !h) resize();
      if (t - lastChurn >= CHURN_MS) {
        seed = (seed + 1) % 4096;
        lastChurn = t;
      }
      paint(t);
    };

    resize();
    /* Paint once synchronously. requestAnimationFrame is paused whenever the
       page isn't compositing (backgrounded tab, hidden devtools pane), so
       without this the field can sit empty until the first frame is granted. */
    paint(0);
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
      },
      { rootMargin: "120px" },
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      /* resize() reassigns canvas.width, which wipes the bitmap, so it must
         always be followed by a paint. The rAF loop normally supplies that on
         the very next frame — but rAF is throttled on background tabs and
         paused outright when the page isn't compositing, and then the field
         stays blank until focus returns. Repaint here instead of relying on it. */
      resize();
      paint(lastT);
    });
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [contentRef, radius, reduced, hasPointer]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
