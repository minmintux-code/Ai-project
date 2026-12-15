import { motion } from 'framer-motion';
import { CheckCircle2, FileCheck2, Scale, ShieldCheck } from 'lucide-react';
import { COMPLIANCE_CHECKS } from '../../data/landingData';
import { VIEWPORT_ONCE, staggerItem, staggerParent } from '../../utils/motion';
import { Card } from '../ui/Card';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

export function ComplianceSection() {
  return (
    <section
      id="compliance"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#090A0C] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-[420px] w-[500px] rounded-full bg-[#FF5500]/[0.05] blur-[150px]"
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left intro & spec gate card */}
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Module 03 · Legal Compliance"
              eyebrowVariant="silver"
              title="Street-legal confidence built into every spec."
              description="Aftermarket builds fail inspection when clearance, track width, glazing VLT, or lighting tolerances cross local limits. MODIFYX AI structures compliance checks directly alongside visual customization."
            />

            <Card delay={0.12} className="mt-8 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#1C212A] text-[#F4F6F8]">
                  <ShieldCheck className="h-5 w-5 text-[#FF5500]" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F4F6F8]">
                    Pre-Fabrication Spec Gate
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9BA4B2]">
                    Planned compliance rulesets evaluate dimensional modifications against regional
                    road-use standards before you order parts or commit to workshop installation.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-5">
                <div className="flex items-center gap-2 text-xs text-[#C5CCD6]">
                  <Scale className="h-4 w-4 shrink-0 text-[#FF5500]" />
                  <span>Regional Rulesets</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#C5CCD6]">
                  <FileCheck2 className="h-4 w-4 shrink-0 text-[#FF5500]" />
                  <span>Traceable Spec Sheet</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right compliance matrix */}
          <motion.div
            variants={staggerParent}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="flex flex-col gap-4 lg:col-span-7"
          >
            {COMPLIANCE_CHECKS.map((check) => (
              <motion.div key={check.code} variants={staggerItem}>
                <Card animated={false} accentHover className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider text-[#FF7833] border border-white/10">
                          {check.code}
                        </span>
                        <h3 className="font-display text-base font-semibold text-[#F4F6F8] sm:text-lg">
                          {check.category}
                        </h3>
                      </div>

                      <p className="mt-2 text-sm text-[#B8C0CC]">
                        {check.standard}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[#7E8796]">
                        Scope: {check.scope}
                      </p>
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/12 bg-[#161920] px-3 py-1.5 font-mono text-[11px] tracking-wider text-[#D0D6E0] uppercase sm:self-center">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF5500]" />
                      <span>Rule Parameter</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
