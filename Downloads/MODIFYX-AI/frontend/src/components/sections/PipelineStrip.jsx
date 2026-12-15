import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PIPELINE_STEPS } from '../../data/landingData';
import { VIEWPORT_ONCE, staggerItem, staggerParent } from '../../utils/motion';
import { Container } from '../ui/Container';

export function PipelineStrip() {
  return (
    <section
      id="architecture"
      className="relative border-y border-white/[0.08] bg-[#0D0F13] py-10 sm:py-12"
    >
      <Container>
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5"
        >
          {PIPELINE_STEPS.map((item) => (
            <motion.a
              key={item.step}
              variants={staggerItem}
              href={item.href}
              className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#14171D]/85 p-5 transition-all duration-300 hover:border-[#FF5500]/40 hover:bg-[#181C24] sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tracking-[0.16em] text-[#FF6B24]">
                  STAGE {item.step}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0E1014] text-[#9BA4B2] transition-all duration-200 group-hover:border-[#FF5500]/40 group-hover:text-[#FF5500]">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-[#F4F6F8] transition-colors group-hover:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#8E97A4]">
                  {item.summary}
                </p>
              </div>
            </motion.a>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
