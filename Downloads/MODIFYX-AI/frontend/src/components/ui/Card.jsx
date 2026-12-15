import { motion } from 'framer-motion';
import { VIEWPORT_ONCE, fadeUp } from '../../utils/motion';

export function Card({
  className = '',
  accentHover = false,
  animated = true,
  delay = 0,
  children,
  ...props
}) {
  const hoverBorder = accentHover
    ? 'hover:border-[#FF5500]/45 hover:shadow-[0_18px_50px_-15px_rgba(255,85,0,0.16)]'
    : 'hover:border-white/[0.18] hover:shadow-[0_18px_50px_-15px_rgba(0,0,0,0.65)]';

  const baseClass = `relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#171A21]/95 to-[#111318]/95 backdrop-blur-md transition-all duration-300 ${hoverBorder} ${className}`;

  const highlight = (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
    />
  );

  if (!animated) {
    return (
      <div className={baseClass} {...props}>
        {highlight}
        {children}
      </div>
    );
  }

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      custom={delay}
      className={baseClass}
      {...props}
    >
      {highlight}
      {children}
    </motion.div>
  );
}
