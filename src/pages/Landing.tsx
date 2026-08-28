import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { OpportunitiesTeaser } from "@/components/landing/OpportunitiesTeaser";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <Hero />
        <HowItWorks />
        <OpportunitiesTeaser />
        <FinalCta />
      </PageContainer>
      <Footer />
    </div>
  );
}
