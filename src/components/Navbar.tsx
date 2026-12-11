import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Download, LogIn, Menu, User as UserIcon, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../context/useAuth';
import { useDownloadModal } from '../context/downloadModalContextDef';
import type { WebsiteRoute } from '../types/contribution';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeRoute: WebsiteRoute;
  onRouteChange: (route: WebsiteRoute) => void;
}

const NAV_LINKS = [
  { label: 'Product', href: '#product-preview' },
  { label: 'Capabilities', href: '#features' },
  { label: 'Support', href: '#support' },
  { label: 'Providers', href: '#providers' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'FAQ', href: '#faq' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeRoute, onRouteChange }) => {
  const { user } = useAuth();
  const { openDownloadModal } = useDownloadModal();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (activeRoute !== 'home') {
      onRouteChange('home');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }, 90);
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0C0C0C]/88 backdrop-blur-xl border-b border-[#262626] py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-[5%] flex items-center justify-between gap-4">
        {/* Brand Monogram & Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onRouteChange('home');
          }}
          className="group text-left rounded-lg focus:outline-none cursor-pointer"
          aria-label="Veera Home"
        >
          <BrandMark size="md" showWordmark showBadge version={SITE_CONFIG.VERSION} />
        </button>

        {/* Minimal Centered Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className="px-3.5 py-1.5 rounded-lg text-[13px] font-medium text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#141414] transition-colors cursor-pointer"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onRouteChange('download');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
              activeRoute === 'download'
                ? 'text-[#FAFAFA] bg-[#1C1C1C]'
                : 'text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#141414]'
            }`}
          >
            Release Notes
          </button>
        </nav>

        {/* Desktop Auth + Primary Download Action */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <button
              type="button"
              onClick={() => onRouteChange('account')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                activeRoute === 'account'
                  ? 'bg-[#1C1C1C] border-[#525252] text-[#FAFAFA]'
                  : 'bg-[#141414] border-[#333333] text-[#D4D4D4] hover:text-[#FAFAFA] hover:border-[#525252]'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Account</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onRouteChange('login')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  activeRoute === 'login'
                    ? 'bg-[#1C1C1C] text-[#FAFAFA]'
                    : 'text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#141414]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => onRouteChange('signup')}
                className={`inline-flex items-center px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  activeRoute === 'signup'
                    ? 'bg-[#1C1C1C] border-[#525252] text-[#FAFAFA]'
                    : 'bg-[#141414] border-[#333333] text-[#E5E5E5] hover:border-[#525252]'
                }`}
              >
                Sign Up
              </button>
            </>
          )}

          <a
            href={SITE_CONFIG.DOWNLOAD_URL}
            download={SITE_CONFIG.INSTALLER_FILENAME}
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              openDownloadModal({
                url: SITE_CONFIG.DOWNLOAD_URL,
                filename: SITE_CONFIG.INSTALLER_FILENAME,
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl silver-btn-primary text-xs tracking-tight cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#0C0C0C]" />
            <span>Download v{SITE_CONFIG.VERSION}</span>
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <a
            href={SITE_CONFIG.DOWNLOAD_URL}
            download={SITE_CONFIG.INSTALLER_FILENAME}
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              openDownloadModal({
                url: SITE_CONFIG.DOWNLOAD_URL,
                filename: SITE_CONFIG.INSTALLER_FILENAME,
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg silver-btn-primary text-xs cursor-pointer"
            aria-label="Download Veera for Windows"
          >
            <Download className="w-3.5 h-3.5 text-[#0C0C0C]" />
            <span>Get App</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 rounded-lg bg-[#141414] border border-[#333333] text-[#E5E5E5] hover:border-[#525252] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-[#0C0C0C]/98 backdrop-blur-2xl border-b border-[#2A2A2A] overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-5 py-4 space-y-2">
              <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => handleNavClick(link.href)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#141414] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#737373]" />
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onRouteChange('download');
                  }}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#A3A3A3] hover:text-[#FAFAFA] hover:bg-[#141414] transition-colors text-left cursor-pointer"
                >
                  <span>Download &amp; System Specs</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#737373]" />
                </button>
              </nav>

              <div className="pt-2 border-t border-[#262626] space-y-2">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onRouteChange('account');
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl silver-btn-secondary text-xs cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>Account Dashboard</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onRouteChange('login');
                      }}
                      className="px-4 py-2.5 rounded-xl silver-btn-secondary text-xs cursor-pointer"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onRouteChange('signup');
                      }}
                      className="px-4 py-2.5 rounded-xl silver-btn-secondary text-xs cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </div>
                )}

                <a
                  href={SITE_CONFIG.DOWNLOAD_URL}
                  download={SITE_CONFIG.INSTALLER_FILENAME}
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    openDownloadModal({
                      url: SITE_CONFIG.DOWNLOAD_URL,
                      filename: SITE_CONFIG.INSTALLER_FILENAME,
                    });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl silver-btn-primary text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#0C0C0C]" />
                  <span>Download Veera AI v{SITE_CONFIG.VERSION} ({SITE_CONFIG.INSTALLER_SIZE})</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
