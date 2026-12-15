import { motion } from 'framer-motion';
import { Disc3, Layers, Palette, Sparkles } from 'lucide-react';
import { AI_CUSTOMIZATION_LAYERS } from '../../data/landingData';
import { VIEWPORT_ONCE, fadeUp, staggerItem, staggerParent } from '../../utils/motion';
import { Card } from '../ui/Card';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

const LAYER_ICONS = {
  paint: Palette,
  aero: Layers,
  wheels: Disc3,
  lighting: Sparkles,
};

const STACK_CHAIN = [
  'Base 360° Geometry',
  'Finish & Livery',
  'Carbon Aero Kit',
  'Wheels & Stance',
  'Studio Relight',
];

export function AiCustomizationSection() {
  return (
    <section
      id="ai-customization"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#0D0F13] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="bg-grid-precision pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,black,transparent)]"
      />

      <Container className="relative z-10">
        <SectionHeader
          align="center"
          eyebrow="Module 02 · AI Customization"
          title="Non-destructive styling across every body layer."
          description="Iterate finishes, forged wheel specs, and carbon aerodynamic hardware independently—preserving original factory proportions and metallic specular reflections from every angle."
        />

        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {AI_CUSTOMIZATION_LAYERS.map((layer) => {
            const Icon = LAYER_ICONS[layer.id] ?? Layers;
            return (
              <motion.div key={layer.id} variants={staggerItem}>
                <Card animated={false} accentHover className="flex h-full flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#FF6B24]">
                        {layer.tag}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#1B1F27] text-[#D0D6E0]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-[#F4F6F8]">
                      {layer.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#9BA4B2] sm:text-[15px]">
                      {layer.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.07] pt-5">
                    {layer.specs.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-lg border border-white/[0.08] bg-[#0B0D11] px-3 py-1.5 font-mono text-[11px] text-[#C5CCD6]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Modular layer stack flow bar */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="mt-8 rounded-2xl border border-white/[0.08] bg-[#12151B]/90 p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#FF5500]" />
              <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#D0D6E0] uppercase">
                Composable Layer Pipeline
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {STACK_CHAIN.map((node, index) => (
                <div key={node} className="flex items-center gap-2">
                  <span className="rounded-lg border border-white/10 bg-[#191D25] px-3 py-1.5 font-mono text-xs text-[#E5E9F0]">
                    {node}
                  </span>
                  {index < STACK_CHAIN.length - 1 && (
                    <span aria-hidden="true" className="font-mono text-xs text-[#FF5500]">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
