import React from 'react';

/**
 * Simple line drawing of a motorcycle with a sidecar, used as the app logo.
 * Draws in the current text color, like the lucide icons used elsewhere.
 */
export const SidecarLogo: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => (
  <svg
    viewBox="0 0 36 22"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Motorcycle: wheels, frame, seat, fork and handlebar */}
    <circle cx="5" cy="16" r="3.5" />
    <circle cx="17" cy="16" r="3.5" />
    <path d="M5 16 L9 10 H14 L17 16" />
    <path d="M7.5 8 H11.5" />
    <rect x="9.6" y="11.6" width="3.4" height="2.6" rx="0.8" />
    <path d="M14 10 L15.5 5 H18.5" />
    {/* Bar joining the sidecar to the bike */}
    <path d="M20.5 13 H22" />
    {/* Sidecar: rounded tub on its own wheel */}
    <path d="M22 14 H32.5 a1.5 1.5 0 0 0 1.5 -1.5 C34 10 31.5 8 28.5 8 H25 C23.2 8 22 9.8 22 11.5 Z" />
    <circle cx="28.5" cy="17.5" r="2.5" />
  </svg>
);
