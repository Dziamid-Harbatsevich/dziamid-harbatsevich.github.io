import { CaseStudyModal } from '@/components/CaseStudyModal';
import { DigitalRainStage } from '@/components/DigitalRainStage';
import { EngineeringNotesSection } from '@/components/EngineeringNotesSection';
import { FooterBar } from '@/components/FooterBar';
import { HeaderNav } from '@/components/HeaderNav';
import { HeroSection } from '@/components/HeroSection';
import { HiringInquiryModal } from '@/components/HiringInquiryModal';
import { ProjectShowcaseSection } from '@/components/ProjectShowcaseSection';
import { StoreProvider } from '@/stores/StoreContext';

export function App() {
  return (
    <StoreProvider>
      <div className="relative min-h-screen overflow-x-clip bg-slate-950 text-slate-100">
        <DigitalRainStage />
        <div className="relative z-10 flex min-h-screen flex-col">
          <HeaderNav />
          <main className="flex-1">
            <HeroSection />
            <ProjectShowcaseSection />
            <EngineeringNotesSection />
          </main>
          <FooterBar />
        </div>
        <CaseStudyModal />
        <HiringInquiryModal />
      </div>
    </StoreProvider>
  );
}

export default App;
