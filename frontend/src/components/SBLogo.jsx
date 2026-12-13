import React from 'react';

export default function SBLogo({ size = 'md', showText = true, darkText = false }) {
  const sizes = {
    sm: 'w-7 h-7 text-xs rounded-lg',
    md: 'w-9 h-9 text-sm rounded-xl',
    lg: 'w-12 h-12 text-lg rounded-2xl',
  };

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${sizes[size] || sizes.md} bg-brand-navy border-2 border-brand-yellow text-white font-black tracking-tighter flex items-center justify-center shadow-sm relative shrink-0`}
      >
        SB
        <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow absolute bottom-1 right-1" />
      </span>
      {showText && (
        <span
          className={`font-extrabold tracking-tight ${
            size === 'lg' ? 'text-2xl' : 'text-xl'
          } ${darkText ? 'text-brand-navy' : 'text-white'}`}
        >
          Stay<span className="text-brand-yellow">Book</span>
        </span>
      )}
    </span>
  );
}
