import React from "react";
import { LandingNavProvider } from "@/components/landing/LandingScrollNav";
import { NodHeroCarousel } from "@/components/landing/NodHeroCarousel";
import { LandingDiscoverSection } from "@/components/landing/LandingDiscoverSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { EvidenceSection } from "@/components/landing/EvidenceSection";
import { LandingProgressSection } from "@/components/landing/LandingProgressSection";

export default function LandingPage() {
  return (
    <LandingNavProvider>
      <main data-transition-content="true" className="min-h-screen bg-[#FDFAF5]">
        <NodHeroCarousel />
        <LandingDiscoverSection />
        <HowItWorksSection />
        <EvidenceSection />
        <LandingProgressSection />
      </main>
    </LandingNavProvider>
  );
}
