"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";

type Blob = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: [number, number, number];
};

const PALETTE: [number, number, number][] = [
  [255, 0, 51], // blood
  [255, 94, 43], // flare
  [209, 0, 41], // crimson
  [143, 0, 25], // rust
  [74, 0, 13], // scab
];

/**
 * Animated gradient mesh rendered on a 2D canvas.
 *
 * Chosen over WebGL deliberately: no shader compilation, no context-loss
 * handling, no extra dependency, and it degrades to a static paint under
 * reduced-motion. Renders at a capped DPR and pauses when off-screen.
 */
export default function GradientMesh({
  className = "",
  blobCount = 6,
  opacity = 0.85,
  speed = 0.12,
}: {
  className?: string;
  blobCount?: number;
  opacity?: number;
  speed?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;
    const blobs: Blob[] = [];

    const dpr = () => Math.min(window.devicePixelRatio || 1, 1.75);

    const seed = () => {
      blobs.length = 0;
      for (let i = 0; i < blobCount; i++) {
        blobs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          r: Math.min(width, height) * (0.34 + Math.random() * 0.42),
          color: PALETTE[i % PALETTE.length]!,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);

      const ratio = dpr();
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      if (blobs.length === 0) seed();
    };

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (const b of blobs) {
        const [r, g, bl] = b.color;
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, `rgba(${r},${g},${bl},0.55)`);
        grad.addColorStop(0.45, `rgba(${r},${g},${bl},0.16)`);
        grad.addColorStop(1, `rgba(${r},${g},${bl},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const step = () => {
      if (!running) return;

      for (const b of blobs) {
        b.x += b.vx;
        b.y += b.vy;

        // Soft bounce off the padded bounds so blobs never fully exit.
        const pad = b.r * 0.35;
        if (b.x < -pad || b.x > width + pad) b.vx *= -1;
        if (b.y < -pad || b.y > height + pad) b.vy *= -1;
      }

      paint();
      raf = requestAnimationFrame(step);
    };

    resize();

    if (reduced) {
      paint();
      const ro = new ResizeObserver(() => {
        resize();
        paint();
      });
      if (canvas.parentElement) ro.observe(canvas.parentElement);
      return () => ro.disconnect();
    }

    raf = requestAnimationFrame(step);

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    // Pause when scrolled out of view — saves battery on long pages.
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible && !running) {
          running = true;
          raf = requestAnimationFrame(step);
        } else if (!visible && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [blobCount, speed, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity, filter: "blur(46px) saturate(1.35)" }}
    />
  );
}
