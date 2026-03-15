import { CtaSection } from "@/components/cta-section";
import { FeaturesSection } from "@/components/features-section";
import { GamesSection } from "@/components/games-section";
import { HeroSection } from "@/components/hero-section";
import { ModesSection } from "@/components/modes-section";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <ModesSection />
      <GamesSection />
      <CtaSection />
    </main>
  );
}
