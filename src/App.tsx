import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Hero } from './sections/Hero';
import { Features } from './sections/Features';
import { StealthMode } from './sections/StealthMode';
import { HowItWorks } from './sections/HowItWorks';
import { AIProviders } from './sections/AIProviders';
import { DesktopFirst } from './sections/DesktopFirst';
import { PrivacySection } from './sections/PrivacySection';
import { FAQ } from './sections/FAQ';
import { FinalDownloadSection } from './sections/FinalDownloadSection';
import { Footer } from './sections/Footer';
import { DownloadPage } from './pages/DownloadPage';

export const App: React.FC = () => {
  const [activeRoute, setActiveRoute] = useState<'home' | 'download'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path === '/download' || hash === '#download-page') {
        return 'download';
      }
    }
    return 'home';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path === '/download' || hash === '#download-page') {
        setActiveRoute('download');
      } else {
        setActiveRoute('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const handleRouteChange = (route: 'home' | 'download') => {
    setActiveRoute(route);
    if (route === 'download') {
      window.history.pushState({}, '', '/download');
    } else {
      window.history.pushState({}, '', '/');
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-[#FAFAFA] selection:bg-[#E5E5E5]/20 selection:text-[#FAFAFA] flex flex-col font-sans">
      <ScrollProgressBar />
      <CustomCursor />

      <Navbar activeRoute={activeRoute} onRouteChange={handleRouteChange} />

      <main className="flex-grow">
        {activeRoute === 'download' ? (
          <DownloadPage onBackToHome={() => handleRouteChange('home')} />
        ) : (
          <>
            <Hero />
            <Features />
            <StealthMode />
            <HowItWorks />
            <AIProviders />
            <DesktopFirst />
            <PrivacySection />
            <FAQ />
            <FinalDownloadSection onRouteChange={handleRouteChange} />
          </>
        )}
      </main>

      <Footer onRouteChange={handleRouteChange} />
    </div>
  );
};

export default App;
