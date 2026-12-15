import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Layers3, Orbit } from 'lucide-react';
import heroCarImage from '../../assets/hero-sports-car.jpg';
import { HERO_SPECS } from '../../data/landingData';
import { EASE_AUTOMOTIVE, fadeIn, fadeUp } from '../../utils/motion';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

export function HeroSection({ onStartCustomizing }) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#090A0C] pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Subtle architectural coordinate grid */}
      <div
        aria-hidden="true"
        className="bg-grid-precision pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black,transparent)]"
      />

      {/* Ambient studio lighting & racing orange edge accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] h-[420px] w-[620px] rounded-full bg-[#FF5500]/[0.08] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 h-[280px] w-[500px] rounded-full bg-[#C5CCD6]/[0.04] blur-[120px]"
      />

      {/* Cinematic studio vehicle backdrop */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        custom={0.15}
        className="pointer-events-none absolute inset-0"
      >
        <img
          src={heroCarImage}
          alt="Widebody modified dark graphite sports coupe with carbon aero splitter and racing orange brake calipers"
          className="h-full w-full object-cover object-[74%_62%] opacity-85 sm:object-[72%_58%] lg:object-right lg:opacity-95"
        />

        {/* Directional dark charcoal vignettes for crisp typography legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0C] via-[#090A0C]/82 to-[#090A0C]/10 lg:via-[#090A0C]/68 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090A0C] via-transparent to-[#090A0C]/65" />
      </motion.div>

      <Container className="relative z-10">
        <div className="max-w-2xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.05}
          >
            <Badge variant="orange" pulse>
              360° AI Vehicle Customization
            </Badge>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.14}
            className="mt-6 font-display text-4xl leading-[1.04] font-bold tracking-[-0.03em] text-[#F4F6F8] sm:text-5xl md:text-6xl lg:text-[4.25rem]"
          >
            <span className="block">Sculpt Every Angle.</span>
            <span className="mt-1 block text-metallic-silver">Customize with</span>
            <span className="mt-1 block text-[#FF5500]">Studio Precision.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.24}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#B6BFCB] sm:text-lg"
          >
            MODIFYX AI unites 360-degree vehicle capture, intelligent exterior styling layers, and
            pre-build legal compliance verification into one cohesive automotive studio platform.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.34}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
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
              href="#capture"
              leftIcon={<Orbit className="h-4.5 w-4.5 text-[#C5CCD6]" />}
            >
              Explore 360° Pipeline
            </Button>
          </motion.div>

          {/* Architectural telemetry strip */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.44}
            className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-7 sm:grid-cols-3 sm:gap-6"
          >
            {HERO_SPECS.map((spec) => (
              <div key={spec.label} className="flex flex-col gap-1">
                <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-[#848E9C] uppercase">
                  {spec.label}
                </span>
                <span className="font-display text-base font-semibold text-[#E8ECF2] sm:text-lg">
                  {spec.value}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Subtle telemetry badge anchored bottom-right on desktop */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.6, ease: EASE_AUTOMOTIVE }}
          className="mt-10 hidden items-center justify-between border-t border-white/[0.06] pt-5 lg:mt-16 lg:flex"
        >
          <div className="flex items-center gap-2.5 font-mono text-xs text-[#8E97A4]">
            <Layers3 className="h-4 w-4 text-[#FF5500]" />
            <span>MODULAR PLATFORM · CAPTURE · AI STYLING · STREET-LEGAL CHECK</span>
          </div>

          <a
            href="#architecture"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-[#9BA4B2] uppercase transition-colors hover:text-white"
          >
            <span>Scroll to explore</span>
            <ChevronDown className="h-4 w-4 animate-bounce text-[#FF5500]" />
          </a>
        </motion.div>
      </Container>
    </section>
  );
}
