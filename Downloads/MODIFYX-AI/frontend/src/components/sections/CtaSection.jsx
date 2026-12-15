import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { VIEWPORT_ONCE, fadeUp } from '../../utils/motion';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export function CtaSection({ onStartCustomizing }) {
  return (
    <section className="relative border-t border-white/[0.06] bg-[#0B0D11] py-20 sm:py-24">
      <Container>
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#181B22] via-[#12151B] to-[#0B0C0F] px-6 py-12 text-center sm:px-12 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-48 w-[540px] -translate-x-1/2 rounded-full bg-[#FF5500]/[0.14] blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF5500]/60 to-transparent"
          />

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
            <Badge variant="orange">Modular Architecture Ready</Badge>

            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#F4F6F8] sm:text-4xl lg:text-5xl">
              Ready to build the next module of MODIFYX AI?
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9BA4B2] sm:text-lg">
              This frontend foundation establishes the visual system, responsive navigation, and
              reusable component primitives for independent 360° Capture, AI Studio, and Compliance modules.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="xl"
                onClick={onStartCustomizing}
                rightIcon={<ArrowRight className="h-5 w-5" />}
              >
                Start Customizing
              </Button>

              <Button
                variant="secondary"
                size="xl"
                href="#architecture"
                leftIcon={<Layers className="h-4.5 w-4.5 text-[#C5CCD6]" />}
              >
                Review Modules
              </Button>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
