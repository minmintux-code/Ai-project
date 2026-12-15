export function BrandMark({ size = 'md', showTag = true }) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#13161C" />
        <rect
          x="1.5"
          y="1.5"
          width="61"
          height="61"
          rx="12.5"
          stroke="#2A303B"
          strokeWidth="2"
        />
        <path d="M14 44L24.5 20H32L21.5 44H14Z" fill="#F4F6F8" />
        <path d="M27.5 44L38 20H45.5L35 44H27.5Z" fill="#C5CCD6" />
        <path d="M40.5 20H50L43 36L50 44H41.5L34.5 35.5L40.5 20Z" fill="#FF5500" />
      </svg>

      <span className="flex items-center gap-1.5">
        <span
          className={`font-display font-bold tracking-[0.06em] text-[#F4F6F8] ${textSize}`}
        >
          MODIFYX
        </span>
        {showTag && (
          <span className="rounded bg-[#FF5500]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#FF6B24] border border-[#FF5500]/30">
            AI
          </span>
        )}
      </span>
    </span>
  );
}
