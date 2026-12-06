import React from 'react';

interface BrandLockupProps {
  className?: string;
  compact?: boolean;
  onClick?: () => void;
}

/**
 * Brand / GEM lockup from `03 — Shared Components` (node 3:30).
 */
export const BrandLockup: React.FC<BrandLockupProps> = ({
  className = '',
  compact = false,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-[10px] select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg bg-white border border-[#d6e7e6] ${
          compact ? 'h-[36px] w-[38px]' : 'h-[42px] w-[44px]'
        }`}
      >
        <img
          src="/images/gem-mark.png"
          alt="GEM Driving School"
          className="absolute max-w-none pointer-events-none h-[256.41%] left-[-61.11%] top-[-52.56%] w-[222.22%]"
        />
      </div>
      <div className="flex flex-col items-start whitespace-nowrap">
        <span
          className={`font-bold leading-[1.05] text-[#11656b] dark:text-teal-300 ${
            compact ? 'text-[19px]' : 'text-[22px]'
          }`}
        >
          GEM
        </span>
        <span className="font-bold leading-[1.4] text-[9px] text-[#14383b] dark:text-slate-300 tracking-[1.1px] uppercase">
          DRIVING SCHOOL
        </span>
      </div>
    </div>
  );
};
