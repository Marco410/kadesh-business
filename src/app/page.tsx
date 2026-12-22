import dynamic from "next/dynamic";
import { BrandScope } from "kadesh/components/brand";
import { HeroSection, HomeJsonLd } from "kadesh/components/home";
import PainSection from "kadesh/components/home/PainSection";
import { BrandNavigation, Footer } from "kadesh/components/layout";
import { FloatingWhatsAppButton } from "kadesh/components/shared";

const InteractiveDemoSection = dynamic(() => import("kadesh/components/home/InteractiveDemoSection"));
const LeadCostComparisonSection = dynamic(() => import("kadesh/components/home/LeadCostComparisonSection"));
const PlatformShowcaseSection = dynamic(() => import("kadesh/components/home/PlatformShowcaseSection"));
const KadeshAiSection = dynamic(() => import("kadesh/components/home/KadeshAiSection"));
const DataSection = dynamic(() => import("kadesh/components/home/DataSection"));
const PersonaBenefitsSection = dynamic(() => import("kadesh/components/home/PersonaBenefitsSection"));
const ProofSection = dynamic(() => import("kadesh/components/home/ProofSection"));
const LandingPricingSection = dynamic(() => import("kadesh/components/home/LandingPricingSection"));
const ScheduleDemoSection = dynamic(() => import("kadesh/components/home/ScheduleDemoSection"));
const FAQSection = dynamic(() => import("kadesh/components/home/FAQSection"));
const ReferralTeaserBand = dynamic(() => import("kadesh/components/home/ReferralTeaserBand"));

/**
 * Home on brand v2 (DESIGN.md). Eleven blocks instead of the old twenty: each merged block keeps
 * the facts and CTAs of the sections it replaced (see src/components/home/README.md).
 */
export default function HomePage() {
  return (
    <BrandScope product="negocios">
      <HomeJsonLd />
      <FloatingWhatsAppButton />
      <BrandNavigation />
      <main className="min-h-screen">
        <HeroSection />
        {/* Pain before product: name what the seller already lives. */}
        <PainSection />
        <InteractiveDemoSection />
        <LeadCostComparisonSection />
        <PlatformShowcaseSection />
        <KadeshAiSection />
        <DataSection />
        <PersonaBenefitsSection />
        <ProofSection />
        <LandingPricingSection />
        <ScheduleDemoSection />
        <FAQSection />
        {/* Referrals leave the main flow: a strip here, allies in the footer. */}
        <ReferralTeaserBand />
      </main>
      <Footer />
    </BrandScope>
  );
}
