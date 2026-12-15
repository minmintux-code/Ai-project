import { motion } from 'framer-motion';
import { VIEWPORT_ONCE, fadeUp } from '../../utils/motion';
import { Badge } from './Badge';

export function SectionHeader({
  eyebrow,
  eyebrowVariant = 'orange',
  title,
  description,
  align = 'left',
  className = '',
}) {
  const alignment =
    align === 'center' ? 'mx-auto text-center items-center' : 'text-left items-start';

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={`flex max-w-2xl flex-col gap-4 ${alignment} ${className}`}
    >
      {eyebrow && <Badge variant={eyebrowVariant}>{eyebrow}</Badge>}
      <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F4F6F8] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="text-base leading-relaxed text-[#9BA4B2] sm:text-lg">
          {description}
        </p>
      )}
    </motion.div>
  );
}
