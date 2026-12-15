const BADGE_VARIANTS = {
  orange:
    'border-[#FF5500]/30 bg-[#FF5500]/10 text-[#FF8547]',
  silver:
    'border-white/15 bg-white/[0.04] text-[#D0D6E0]',
  graphite:
    'border-[#2A303B] bg-[#161920] text-[#9AA3B0]',
};

export function Badge({
  variant = 'silver',
  pulse = false,
  className = '',
  children,
}) {
  const style = BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.silver;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase ${style} ${className}`}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF5500] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF5500]" />
        </span>
      )}
      {children}
    </span>
  );
}
