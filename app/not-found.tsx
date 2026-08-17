import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-[5vw] text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid-lines opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[60vw] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full animate-glow"
        style={{
          background: "radial-gradient(circle,rgba(255,0,51,.22),transparent 62%)",
          filter: "blur(80px)",
        }}
      />

      <div className="relative">
        <p className="eyebrow mb-6">Error 404</p>
        <h1 className="font-display text-[clamp(5rem,24vw,20rem)] leading-[0.8] text-grad">
          LOST
        </h1>
        <p className="mx-auto mt-6 max-w-[38ch] font-body text-base leading-relaxed text-bone/70">
          This page doesn&apos;t exist — or it got cut in the edit. Either way,
          there&apos;s better work back on the main reel.
        </p>
        <Link
          href="/"
          className="glow-red mt-10 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-blood to-flare px-8 py-4 font-mono text-[11px] tracking-[0.2em] text-void uppercase"
        >
          Back to Memblix
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
