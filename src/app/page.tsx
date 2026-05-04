import { NeuralNoise } from "@/components/ui/neural-noise";
import { PillNavbar } from "@/components/ui/pill-navbar";

export default function Home() {
  return (
    <div className="relative min-h-dvh w-full overflow-hidden">
      <NeuralNoise />
      <PillNavbar />
    </div>
  );
}
