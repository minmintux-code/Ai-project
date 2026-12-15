import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../../data/landingData';
import { EASE_AUTOMOTIVE } from '../../utils/motion';
import { BrandMark } from '../ui/BrandMark';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export function Navbar({ onStartCustomizing }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#090A0C]/85 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-[#090A0C]/90 via-[#090A0C]/45 to-transparent backdrop-blur-[2px]'
        }`}
      >
        <Container className="flex h-18 items-center justify-between gap-4 sm:h-20">
          <a
            href="#hero"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500]"
            aria-label="MODIFYX AI Home"
          >
            <BrandMark />
          </a>

          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative rounded-lg px-3.5 py-2 text-sm font-medium text-[#B8C0CC] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500]"
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-[#FF5500] transition-transform duration-200 group-hover:scale-x-100"
                />
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#14171D]/80 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#9AA3B0] uppercase lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
              Studio Foundation
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={onStartCustomizing}
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Start Customizing
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#14171D]/90 text-[#F4F6F8] transition-colors hover:border-white/25 hover:bg-[#1B1F27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </Container>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: EASE_AUTOMOTIVE }}
            className="border-b border-white/10 bg-[#0D0F13]/95 backdrop-blur-2xl md:hidden"
          >
            <Container className="flex flex-col gap-2 py-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleNavClick}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#14171D]/70 px-4 py-3 text-sm font-medium text-[#E5E9F0] transition-colors hover:border-[#FF5500]/40 hover:text-white"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-4 w-4 text-[#FF5500]" />
                </a>
              ))}

              <div className="pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    onStartCustomizing();
                  }}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Start Customizing
                </Button>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
