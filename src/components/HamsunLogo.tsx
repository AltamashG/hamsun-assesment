/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface HamsunLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  light?: boolean;
}

export default function HamsunLogo({
  className = '',
  size = 'md',
  showText = true,
  light = false
}: HamsunLogoProps) {
  const dimensions = {
    sm: { icon: 'w-8 h-8', text: 'text-sm tracking-[0.2em] mt-1' },
    md: { icon: 'w-14 h-14', text: 'text-base tracking-[0.25em] mt-2' },
    lg: { icon: 'w-24 h-24', text: 'text-2xl tracking-[0.3em] mt-3' },
    xl: { icon: 'w-36 h-36', text: 'text-3xl tracking-[0.35em] mt-4' },
  }[size];

  const color = light ? '#ffffff' : '#a27c54';
  const textColor = light ? 'text-white' : 'text-slate-800';

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      {/* Precision styled golden Hamsun circle SVG */}
      <svg 
        viewBox="0 0 100 100" 
        className={`${dimensions.icon} transition-all duration-300`}
        aria-label="Hamsun Logo"
      >
        <defs>
          <clipPath id="hamsun-circle-clip">
            <circle cx="50" cy="50" r="45" />
          </clipPath>
        </defs>
        <g clipPath="url(#hamsun-circle-clip)" fill={color}>
          {/* Left-most curved stripe */}
          <rect x="10" y="0" width="12" height="100" />
          {/* Left bar of H */}
          <rect x="32" y="0" width="12" height="100" />
          {/* Right bar of H */}
          <rect x="56" y="0" width="12" height="100" />
          {/* Right-most curved stripe */}
          <rect x="78" y="0" width="12" height="100" />
          {/* H crossbar */}
          <rect x="44" y="44" width="12" height="12" />
        </g>
      </svg>

      {showText && (
        <span className={`font-display font-light uppercase select-none ${dimensions.text} ${textColor}`}>
          Hamsun
        </span>
      )}
    </div>
  );
}
