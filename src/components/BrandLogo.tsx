interface BrandLogoProps {
  size?: 'sm' | 'md';
}

/**
 * Refined pure typography-based wordmark for "Career based diseases".
 * Pairs tight geometric bold sans with editorial italic serif and a cobalt accent period.
 */
export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const isSm = size === 'sm';

  return (
    <span className="inline-flex flex-col items-start leading-none shrink-0 select-none group">
      <span
        className={`inline-flex items-baseline whitespace-nowrap tracking-[-0.04em] text-[#0B1221] ${
          isSm ? 'text-[16px]' : 'text-[17px] sm:text-[22px]'
        }`}
      >
        <span className="font-display font-extrabold">Career</span>
        <span
          className={`font-serif-editorial italic font-normal text-[#0F62FE] mx-[3px] sm:mx-[4px] ${
            isSm ? 'text-[19px]' : 'text-[20px] sm:text-[26px]'
          }`}
        >
          based
        </span>
        <span className="font-display font-extrabold">diseases</span>
        <span className="text-[#0F62FE] font-display font-extrabold ms-[1px]">.</span>
      </span>
      {!isSm && (
        <span className="mt-1 flex items-center gap-1.5 w-full">
          <span className="h-[1.5px] w-4 bg-[#0F62FE] rounded-full transition-all duration-300 group-hover:w-6" aria-hidden="true" />
          <span className="text-[9px] font-mono font-semibold uppercase tracking-[0.18em] text-[#334155]">
            Prevention Atlas
          </span>
        </span>
      )}
    </span>
  );
}
