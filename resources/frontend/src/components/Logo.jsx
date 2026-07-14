import React from 'react';

export default function Logo({ variant = 'type', size = 32, className = '' }) {
  const logomark = (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 32 32" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      <path 
        d="M8 6V26H24" 
        stroke="url(#lf-accent-gradient)" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <path 
        d="M16 6H28" 
        stroke="url(#lf-accent-gradient)" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <path 
        d="M16 14H24" 
        stroke="url(#lf-accent-gradient)" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <path 
        d="M16 6V20" 
        stroke="url(#lf-accent-gradient)" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="lf-accent-gradient" x1="8" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="0.5" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
    </svg>
  );

  if (variant === 'mark') {
    return logomark;
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className={className}>
      {logomark}
      <span style={{ 
        fontSize: '20px', 
        fontWeight: '800', 
        letterSpacing: '-0.5px',
        background: 'linear-gradient(135deg, #fff 40%, #cbd5e1 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        fontFamily: 'Inter, sans-serif'
      }}>
        El Flow
      </span>
    </div>
  );
}
