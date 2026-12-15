import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { AiCustomizationSection } from './components/sections/AiCustomizationSection';
import { CaptureSection } from './components/sections/CaptureSection';
import { ComplianceSection } from './components/sections/ComplianceSection';
import { CtaSection } from './components/sections/CtaSection';
import { HeroSection } from './components/sections/HeroSection';
import { PipelineStrip } from './components/sections/PipelineStrip';
import { StudioReadinessModal } from './components/sections/StudioReadinessModal';

export function App() {
  const [studioModalOpen, setStudioModalOpen] = useState(false);

  const handleStartCustomizing = () => {
    setStudioModalOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090A0C] text-[#F4F6F8]">
        <Navbar onStartCustomizing={handleStartCustomizing} />

        <main>
          <HeroSection onStartCustomizing={handleStartCustomizing} />
          <PipelineStrip />
          <CaptureSection />
          <AiCustomizationSection />
          <ComplianceSection />
          <CtaSection onStartCustomizing={handleStartCustomizing} />
        </main>

        <Footer />

        <StudioReadinessModal
          isOpen={studioModalOpen}
          onClose={() => setStudioModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
