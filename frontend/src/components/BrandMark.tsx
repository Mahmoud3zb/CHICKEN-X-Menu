import React from 'react';

export const BrandLogoMark: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <div
    className={`${className} rounded-xl bg-[#D31126] flex items-center justify-center shadow-sm relative overflow-hidden shrink-0`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
      {/* Stylized comb & rooster silhouette */}
      <path
        d="M14 13C14 10.5 16.2 9 18 10.5C19 8.5 22 8.5 23 10.8C24.8 10 26.8 11.5 26 13.8C27.8 15 28.5 17.5 27.5 20.5C26.5 23.5 24 27 20 29C16 27 13.5 23.5 12.8 20.5C12.2 17.8 12.6 15 14 13Z"
        fill="#FFFFFF"
      />
      {/* Cool sunglasses visor */}
      <path d="M14.5 17.5H25.5L24.2 21H15.8L14.5 17.5Z" fill="#1A1A1A" />
      <path d="M16 18.4H19.3L18.8 20H16.5L16 18.4Z" fill="#FFB703" />
      <path d="M20.7 18.4H24L23.5 20H21.2L20.7 18.4Z" fill="#FFB703" />
      {/* Bold X accent */}
      <path
        d="M16.5 24L23.5 31M23.5 24L16.5 31"
        stroke="#FFB703"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  </div>
);

export const SideItemVisual: React.FC<{ type?: 'garlic' | 'drink'; size?: 'sm' | 'md' }> = ({
  type = 'garlic',
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-12 h-12' : 'w-20 h-20';

  if (type === 'drink') {
    return (
      <div
        className={`${dim} rounded-2xl bg-gradient-to-br from-[#FFF5F5] to-[#FFE4E6] flex items-center justify-center shrink-0 border border-[#D31126]/10`}
      >
        <svg viewBox="0 0 64 64" className="w-3/4 h-3/4" fill="none">
          <path d="M20 18H44L40 54H24L20 18Z" fill="#2A1215" />
          <path d="M21 24H43L40 54H24L21 24Z" fill="#4A1D1F" />
          <rect x="26" y="25" width="6" height="6" rx="1.5" fill="#FFFFFF" fillOpacity="0.45" transform="rotate(-12 26 25)" />
          <rect x="34" y="27" width="5" height="5" rx="1.5" fill="#FFFFFF" fillOpacity="0.4" transform="rotate(14 34 27)" />
          <rect x="29" y="34" width="6" height="6" rx="1.5" fill="#FFFFFF" fillOpacity="0.3" transform="rotate(8 29 34)" />
          <path d="M18 16H46V20H18V16Z" fill="#D31126" rx="2" />
          <path d="M35 8L33 18" stroke="#FFB703" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`${dim} rounded-2xl bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] flex items-center justify-center shrink-0 border border-[#FFB703]/25`}
    >
      <svg viewBox="0 0 64 64" className="w-3/4 h-3/4" fill="none">
        <path d="M14 30H50L45 50C44.5 52 42.8 53 40.8 53H23.2C21.2 53 19.5 52 19 50L14 30Z" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
        <path
          d="M17 30C18 24 23 22 28 21C30 17 32 13 33 13C34 13 35.5 17.5 37 21C42 22 46 24.5 47 30H17Z"
          fill="#FFF8E1"
          stroke="#F3E5AB"
          strokeWidth="1.5"
        />
        <ellipse cx="32" cy="30" rx="18" ry="3.5" fill="#FDE68A" fillOpacity="0.35" />
      </svg>
    </div>
  );
};

