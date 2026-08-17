"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks whether the visitor has a precise pointer (mouse/trackpad).
 * Used to gate cursor-driven effects that make no sense on touch.
 */
export function useHasPointer() {
  const [hasPointer, setHasPointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setHasPointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return hasPointer;
}

/**
 * True once the viewport is at least `px` wide. Starts `false` on the server
 * and on the first client render, so anything gated on it must be safe to skip
 * — treat it as "the wide layout has been confirmed", not as "this is mobile".
 */
export function useMinWidth(px: number) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [px]);

  return matches;
}

/** Respects the OS "reduce motion" setting. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

/**
 * Pointer-driven 3D tilt + holographic sheen.
 * Writes CSS custom properties directly to the node so the browser can
 * composite it without a React re-render on every mousemove.
 */
export function useHoloTilt(maxTilt = 14) {
  const ref = useRef<HTMLDivElement | null>(null);
  const frame = useRef<number | null>(null);
  const reduced = usePrefersReducedMotion();

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const node = ref.current;
      if (!node || reduced) return;

      const rect = node.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const rotateY = (px - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - py) * maxTilt * 2;

        // No transition while tracking — the pointer IS the animation.
        // A transition here would make the card lag behind the cursor.
        node.style.transition = "none";
        node.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03,1.03,1.03)`;

        node.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        node.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
        node.style.setProperty("--holo-x", `${(px * 100).toFixed(1)}%`);
        node.style.setProperty("--holo-y", `${(py * 100).toFixed(1)}%`);
        node.style.setProperty(
          "--holo-angle",
          `${(95 + (px - 0.5) * 90).toFixed(1)}deg`,
        );
      });
    },
    [maxTilt, reduced],
  );

  const onEnter = useCallback(() => {
    const node = ref.current;
    if (!node || reduced) return;
    node.style.setProperty("--holo-opacity", "1");
  }, [reduced]);

  const onLeave = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    node.style.setProperty("--holo-opacity", "0");
    // Transition only on exit, so the card springs back smoothly.
    node.style.transition = "transform .7s cubic-bezier(.16,1,.3,1)";
    node.style.transform =
      "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";
  }, []);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  return { ref, onMove, onEnter, onLeave };
}

/**
 * Animates a number from 0 → target once the element enters the viewport.
 * Uses IntersectionObserver so it never fires off-screen.
 */
export function useCountUp(target: number, duration = 1800, decimals = 0) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);
  const rafRef = useRef<number | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (reduced) {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || started.current) return;
        started.current = true;
        observer.disconnect();

        const start = performance.now();

        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          // easeOutExpo
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          setValue(Number((target * eased).toFixed(decimals)));
          if (t < 1) rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, decimals, reduced]);

  return { ref, value };
}

/** Live clock string, hydration-safe (renders empty until mounted). */
export function useClock(timeZone = "America/New_York") {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone,
      }).format(new Date());

    setTime(format());
    const id = setInterval(() => setTime(format()), 1000);
    return () => clearInterval(id);
  }, [timeZone]);

  return time;
}
