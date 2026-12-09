import React, { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke geometric emblem for SAT Workshop Studio.
 * Encodes the Participatory Diamond (Divergent amber -> Analytic crucible -> Convergent teal)
 * inside an architectural deep-slate frame.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 34, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sat-logo-bg-${uid}`;
  const amberId = `sat-logo-amber-${uid}`;
  const indigoId = `sat-logo-indigo-${uid}`;
  const tealId = `sat-logo-teal-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="55%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id={amberId} x1="6" y1="12" x2="17" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={indigoId} x1="17" y1="9" x2="23" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#A5B4FC" />
        </linearGradient>
        <linearGradient id={tealId} x1="23" y1="12" x2="34" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      {/* Architectural frame */}
      <rect width="40" height="40" rx="10" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="9.25"
        stroke="white"
        strokeOpacity="0.14"
        strokeWidth="1.5"
      />

      {/* Subtle calibration axis */}
      <line x1="6" y1="20" x2="34" y2="20" stroke="white" strokeOpacity="0.14" strokeWidth="1" />

      {/* Left Divergent Facet (Amber) */}
      <path d="M7.5 20L15.6 10.5V29.5L7.5 20Z" fill={`url(#${amberId})`} />

      {/* Center Groan / Analytic Crucible Prism (White-Indigo) */}
      <rect x="17.2" y="9.4" width="5.6" height="21.2" rx="1.2" fill={`url(#${indigoId})`} />

      {/* Focal Question Precision Node */}
      <circle cx="20" cy="20" r="2.1" fill="#1E1B4B" />

      {/* Right Convergent & Closure Facet (Teal-Emerald) */}
      <path d="M24.4 10.5L32.5 20L24.4 29.5V10.5Z" fill={`url(#${tealId})`} />
    </svg>
  );
};
