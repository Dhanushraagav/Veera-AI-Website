import React, { useCallback, useEffect, useState } from 'react';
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
import { SupportSection } from './sections/SupportSection';
import { FAQ } from './sections/FAQ';
import { FinalDownloadSection } from './sections/FinalDownloadSection';
import { Footer } from './sections/Footer';
import { DownloadPage } from './pages/DownloadPage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { ToastProvider } from './context/ToastContext';
import { useToast } from './context/toastContextDef';
import { DownloadModalProvider } from './context/DownloadModalContext';
import { ToastContainer } from './components/ToastContainer';
import { SupportDownloadModal } from './components/SupportDownloadModal';
import type { WebsiteRoute } from './types/contribution';

const ROUTE_TO_PATH: Record<WebsiteRoute, string> = {
  home: '/',
  download: '/download',
  support: '/support',
  login: '/login',
  signup: '/signup',
  'forgot-password': '/forgot-password',
  'reset-password': '/reset-password',
  account: '/account',
};

function resolveRouteFromLocation(): WebsiteRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const search = window.location.search.toLowerCase();

  if (hash.includes('type=recovery') || search.includes('type=recovery') || path === '/reset-password') {
    return 'reset-password';
  }
  if (path === '/download' || hash === '#download-page') return 'download';
  if (path === '/support') return 'support';
  if (path === '/login') return 'login';
  if (path === '/signup') return 'signup';
  if (path === '/forgot-password') return 'forgot-password';
  if (path === '/account') return 'account';
  return 'home';
}

const AppShell: React.FC = () => {
  const { isRecoveryMode, setPendingContributionAmount } = useAuth();
  const { showToast } = useToast();
  const [activeRoute, setActiveRoute] = useState<WebsiteRoute>(() => resolveRouteFromLocation());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const oauthError = searchParams.get('error') ?? hashParams.get('error');
    const oauthErrorDesc =
      searchParams.get('error_description') ?? hashParams.get('error_description');

    if (oauthError) {
      const isCancelled = oauthError === 'access_denied';
      showToast({
        id: 'oauth-callback-error',
        type: isCancelled ? 'warning' : 'error',
        title: isCancelled ? 'Google sign-in was cancelled.' : 'Google sign-in failed',
        message: isCancelled
          ? undefined
          : oauthErrorDesc || 'Unable to complete Google authentication. Please try again.',
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [showToast]);

  useEffect(() => {
    const handlePopState = () => {
      setActiveRoute(resolveRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const handleRouteChange = useCallback(
    (route: WebsiteRoute, options?: { contributionAmount?: number }) => {
      if (options?.contributionAmount) {
        setPendingContributionAmount(options.contributionAmount);
      }
      setActiveRoute(route);
      const targetPath = ROUTE_TO_PATH[route] ?? '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    },
    [setPendingContributionAmount]
  );

  const effectiveRoute: WebsiteRoute = isRecoveryMode ? 'reset-password' : activeRoute;

  return (
    <DownloadModalProvider onNavigateSupport={() => handleRouteChange('support')}>
      <div className="min-h-screen w-full overflow-x-hidden bg-[#0C0C0C] text-[#FAFAFA] selection:bg-[#E5E5E5]/20 selection:text-[#FAFAFA] flex flex-col font-sans">
        <ScrollProgressBar />
        <CustomCursor />

        <Navbar activeRoute={effectiveRoute} onRouteChange={handleRouteChange} />

        <main className="flex-grow w-full">
          {effectiveRoute === 'download' ? (
            <DownloadPage onBackToHome={() => handleRouteChange('home')} />
          ) : effectiveRoute === 'support' ? (
            <SupportSection standalone onRouteChange={handleRouteChange} />
          ) : effectiveRoute === 'account' ? (
            <AccountPage onRouteChange={handleRouteChange} />
          ) : effectiveRoute === 'login' ||
            effectiveRoute === 'signup' ||
            effectiveRoute === 'forgot-password' ||
            effectiveRoute === 'reset-password' ? (
            <AuthPage mode={effectiveRoute} onRouteChange={handleRouteChange} />
          ) : (
            <>
              <Hero />
              <Features />
              <StealthMode />
              <HowItWorks />
              <AIProviders />
              <DesktopFirst />
              <PrivacySection />
              <SupportSection onRouteChange={handleRouteChange} />
              <FAQ />
              <FinalDownloadSection onRouteChange={handleRouteChange} />
            </>
          )}
        </main>

        <Footer onRouteChange={handleRouteChange} />
        <SupportDownloadModal />
        <ToastContainer />
      </div>
    </DownloadModalProvider>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
