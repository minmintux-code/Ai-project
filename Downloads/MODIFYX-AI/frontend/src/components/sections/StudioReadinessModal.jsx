import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Clock3, X } from 'lucide-react';
import { MODULE_ROADMAP } from '../../data/landingData';
import { EASE_AUTOMOTIVE } from '../../utils/motion';
import { BrandMark } from '../ui/BrandMark';
import { Button } from '../ui/Button';

export function StudioReadinessModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleJump = (targetSection) => {
    onClose();
    const el = document.querySelector(targetSection);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-readiness-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Dialog surface */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: EASE_AUTOMOTIVE }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#12151B] shadow-[0_28px_90px_rgba(0,0,0,0.8)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF5500]/70 to-transparent"
            />

            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <BrandMark size="sm" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close studio roadmap dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#181C24] text-[#9BA4B2] transition-colors hover:border-white/25 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <span className="font-mono text-[11px] font-medium tracking-[0.15em] text-[#FF6B24] uppercase">
                Workspace Entry · Modular Build Sequence
              </span>
              <h3
                id="studio-readiness-title"
                className="mt-2 font-display text-2xl font-bold text-[#F4F6F8]"
              >
                Frontend Foundation Active
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9BA4B2]">
                MODIFYX AI is architected for independent module delivery. Interactive capture,
                AI customization, and compliance engines will connect here as dedicated modules.
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                {MODULE_ROADMAP.map((item) => {
                  const isActive = item.status === 'Active';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(item.targetSection)}
                      className="group flex w-full items-start justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#171A21]/90 p-3.5 text-left transition-all duration-200 hover:border-[#FF5500]/40 hover:bg-[#1C2029] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] tracking-wider text-[#8E97A4]">
                            {item.phase}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                              isActive
                                ? 'border border-[#FF5500]/40 bg-[#FF5500]/15 text-[#FF7833]'
                                : 'border border-white/10 bg-white/[0.04] text-[#9AA3B0]'
                            }`}
                          >
                            {isActive ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock3 className="h-3 w-3" />
                            )}
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-1 font-display text-sm font-semibold text-[#F4F6F8]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#8E97A4]">
                          {item.description}
                        </p>
                      </div>

                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#6F7887] transition-colors group-hover:text-[#FF5500]" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex justify-end">
                <Button variant="secondary" size="md" onClick={onClose}>
                  Continue Exploring
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
