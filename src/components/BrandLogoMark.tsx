import React from 'react';

interface BrandLogoMarkProps {
  className?: string;
}

/**
 * Clean minimal lightning bolt logo mark for Nihongoflash.
 */
export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({
  className = 'w-8 h-8 rounded-xl',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center bg-[#FFD21E] text-zinc-950 border-2 border-zinc-950 shadow-xs shrink-0 ${className}`}
  >
    <svg
      viewBox="0 0 24 24"
      className="w-[62%] h-[62%]"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M13.5 2L4.5 13.5H11L10 22L19.5 10.2H12.8L13.5 2Z" />
    </svg>
  </span>
);
