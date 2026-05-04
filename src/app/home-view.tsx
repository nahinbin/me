"use client";

import { NeuralNoise } from "@/components/ui/neural-noise";
import { LiquidGlassNavbar } from "@/components/ui/liquid-glass-navbar";

export function HomeView() {
  return (
    <div className="relative min-h-dvh w-full overflow-hidden">
      <NeuralNoise />
      <LiquidGlassNavbar />
    </div>
  );
}
