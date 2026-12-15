import { NAV_LINKS } from '../../data/landingData';
import { BrandMark } from '../ui/BrandMark';
import { Container } from '../ui/Container';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#07080A] py-12">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex max-w-md flex-col gap-3">
            <a href="#hero" className="w-fit">
              <BrandMark size="sm" />
            </a>
            <p className="text-sm leading-relaxed text-[#848E9C]">
              Modular 360-degree AI vehicle customization platform engineered around multi-angle
              capture, non-destructive styling layers, and pre-build legal compliance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#9BA4B2] transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-[#6F7887] sm:flex-row sm:items-center">
          <p className="font-mono tracking-wider uppercase">
            MODIFYX AI · Frontend Foundation
          </p>
          <p>Built modularly — Capture, AI Studio, and Compliance modules ship independently.</p>
        </div>
      </Container>
    </footer>
  );
}
