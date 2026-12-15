import { motion } from 'framer-motion';
import { EASE_AUTOMOTIVE } from '../../utils/motion';

const VARIANT_CLASSES = {
  primary:
    'bg-gradient-to-b from-[#FF651A] to-[#FF5500] text-white border border-[#FF8547]/50 shadow-[0_0_28px_rgba(255,85,0,0.32),inset_0_1px_0_rgba(255,255,255,0.28)] hover:from-[#FF7430] hover:to-[#FF5B0A] hover:shadow-[0_0_38px_rgba(255,85,0,0.48),inset_0_1px_0_rgba(255,255,255,0.35)]',
  secondary:
    'bg-[#171A21]/90 text-[#F4F6F8] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-[#1E232D] hover:border-white/30',
  ghost:
    'bg-transparent text-[#C5CCD6] border border-transparent hover:text-white hover:bg-white/[0.06]',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-4 text-xs gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-7 text-sm sm:text-base gap-2.5 rounded-xl',
  xl: 'h-14 px-8 text-base gap-3 rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  href,
  type = 'button',
  className = '',
  leftIcon,
  rightIcon,
  children,
  ...props
}) {
  const baseClasses =
    'group relative inline-flex items-center justify-center font-display font-semibold tracking-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0C] cursor-pointer select-none whitespace-nowrap';

  const combined = `${baseClasses} ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${
    SIZE_CLASSES[size] ?? SIZE_CLASSES.md
  } ${className}`;

  const motionProps = {
    whileHover: { y: -1.5 },
    whileTap: { scale: 0.985, y: 0 },
    transition: { duration: 0.18, ease: EASE_AUTOMOTIVE },
  };

  const content = (
    <>
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && (
        <span className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <motion.a href={href} className={combined} {...motionProps} {...props}>
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button type={type} className={combined} {...motionProps} {...props}>
      {content}
    </motion.button>
  );
}
