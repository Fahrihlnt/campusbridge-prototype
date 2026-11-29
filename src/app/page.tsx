import React from "react";
import { NodHeroCarousel } from "@/components/landing/NodHeroCarousel";
import { EvidenceSection } from "@/components/landing/EvidenceSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#FDFAF5]">
      <NodHeroCarousel />
      <EvidenceSection />
      <HowItWorksSection />
    </main>
  );
}
