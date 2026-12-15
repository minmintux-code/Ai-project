import { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Orbit, ScanLine, SunMedium } from 'lucide-react';
import captureVehicleImage from '../../assets/capture-vehicle.jpg';
import { CAPTURE_ANGLES, CAPTURE_HIGHLIGHTS } from '../../data/landingData';
import { VIEWPORT_ONCE, fadeUp, staggerItem, staggerParent } from '../../utils/motion';
import { Card } from '../ui/Card';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

const CAPTURE_ICONS = [ScanLine, SunMedium, Compass];

export function CaptureSection() {
  const [activeAngleIdx, setActiveAngleIdx] = useState(1);
  const activeAngle = CAPTURE_ANGLES[activeAngleIdx];

  return (
    <section id="capture" className="relative overflow-hidden bg-[#090A0C] py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-0 h-[420px] w-[420px] rounded-full bg-[#FF5500]/[0.05] blur-[140px]"
      />

      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left visual: Studio 360 Turntable Frame */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="lg:col-span-6"
          >
            <Card animated={false} className="p-3 sm:p-4">
              <div className="relative overflow-hidden rounded-xl border border-white/[0.07] bg-[#0B0D11]">
                <img
                  src={captureVehicleImage}
                  alt="Dark graphite widebody coupe positioned on a studio 360-degree capture turntable"
                  className="aspect-[16/10] w-full object-cover object-center"
                />

                {/* Architectural frame gradient & orbital ring indicator */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0C]/90 via-transparent to-[#090A0C]/35" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#090A0C]/80 px-3 py-1 font-mono text-[11px] tracking-wider text-[#E5E9F0] backdrop-blur-md">
                    <Orbit className="h-3.5 w-3.5 text-[#FF5500]" />
                    360° CAPTURE PROTOCOL
                  </span>
                  <span className="rounded-full border border-[#FF5500]/35 bg-[#FF5500]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-[#FF8547] backdrop-blur-md">
                    {activeAngle.angle} AZIMUTH
                  </span>
                </div>

                {/* Selected capture checkpoint readout */}
                <div className="absolute inset-x-3.5 bottom-3.5 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0D0F14]/85 p-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#848E9C] uppercase">
                      Target Inspection Zone
                    </p>
                    <p className="mt-0.5 font-display text-sm font-semibold text-[#F4F6F8] sm:text-base">
                      {activeAngle.angle} — {activeAngle.zone}
                    </p>
                  </div>
                  <span className="w-fit rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#C5CCD6] uppercase">
                    Angle Reference
                  </span>
                </div>
              </div>

              {/* Azimuth reference selector */}
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {CAPTURE_ANGLES.map((item, index) => {
                  const isActive = index === activeAngleIdx;
                  return (
                    <button
                      key={item.angle}
                      type="button"
                      onClick={() => setActiveAngleIdx(index)}
                      className={`rounded-lg border px-2 py-2 font-mono text-xs transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'border-[#FF5500]/60 bg-[#FF5500]/15 text-[#FF7833] shadow-[0_0_16px_rgba(255,85,0,0.16)]'
                          : 'border-white/[0.07] bg-[#13161C] text-[#8E97A4] hover:border-white/20 hover:text-[#E5E9F0]'
                      }`}
                    >
                      {item.angle}
                    </button>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Right column: Copy & structured capture engineering highlights */}
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow="Module 01 · 360° Vehicle Capture"
              title="Every panel, arch, and reflection locked in full orbit."
              description="Reliable modification previews start with disciplined spatial intake. MODIFYX AI establishes consistent camera geometry and surface calibration around the entire vehicle before styling begins."
            />

            <motion.div
              variants={staggerParent}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-8 flex flex-col gap-4"
            >
              {CAPTURE_HIGHLIGHTS.map((item, idx) => {
                const Icon = CAPTURE_ICONS[idx % CAPTURE_ICONS.length];
                return (
                  <motion.div key={item.code} variants={staggerItem}>
                    <Card animated={false} accentHover className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FF5500]/25 bg-[#FF5500]/10 text-[#FF6B24]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-[11px] font-medium tracking-wider text-[#848E9C]">
                              {item.code}
                            </span>
                            <span className="h-1 w-1 rounded-full bg-[#3A424E]" />
                            <h3 className="font-display text-base font-semibold text-[#F4F6F8] sm:text-lg">
                              {item.title}
                            </h3>
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#9BA4B2]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
}
