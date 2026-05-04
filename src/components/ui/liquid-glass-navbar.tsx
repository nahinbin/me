"use client";

import { GlassFilter } from "@/components/ui/liquid-glass";

export function LiquidGlassNavbar() {
  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-5"
    >
      <div className="pointer-events-auto relative h-12 w-[min(92vw,34rem)] overflow-hidden rounded-full">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            backdropFilter: "blur(22px) saturate(220%) contrast(115%)",
            WebkitBackdropFilter: "blur(22px) saturate(220%) contrast(115%)",
            background:
              "linear-gradient(145deg, rgba(9,9,14,0.52), rgba(16,16,24,0.42))",
            boxShadow:
              "0 12px 30px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.16)",
          }}
        />
        <div
          className="absolute inset-0 rounded-full opacity-90"
          style={{
            filter: "url(#glass-distortion)",
            background:
              "radial-gradient(120% 180% at 15% 0%, rgba(255,255,255,0.16), rgba(255,255,255,0.04) 35%, rgba(255,255,255,0) 58%)",
          }}
        />
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 22%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.03) 100%)",
          }}
        />
        <div
          className="absolute inset-[1px] rounded-full"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        />
        <div className="relative z-10 flex h-full w-full items-center justify-center gap-8 text-sm font-medium tracking-wide text-zinc-100 sm:text-base">
          <a href="#" className="transition-colors hover:text-white">
            Home
          </a>
          <a href="#about" className="transition-colors hover:text-white">
            About
          </a>
          <a href="#contact" className="transition-colors hover:text-white">
            Contact
          </a>
        </div>
      </div>
      <GlassFilter />
    </nav>
  );
}
