import React from 'react';

export function SoniqLogo({ size = 34, variant = 'dark' }) {
  const bg = variant === 'light' ? '#F5F2EB' : '#131D29';
  const stroke = variant === 'light' ? '#131D29' : '#F5F2EB';
  const accent = '#C96A32';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="9" fill={bg} />
      <path
        d="M20 7L31 11.5V19.6C31 26.2 26.2 31.1 20 33C13.8 31.1 9 26.2 9 19.6V11.5L20 7Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M14.5 20H16.5L18.2 15.2L20.5 24.8L22.5 18L23.8 20H25.5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EchoMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#C96A32" fillOpacity="0.18" />
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.25" stroke="#C96A32" strokeOpacity="0.55" strokeWidth="1.5" />
      <line x1="9" y1="13" x2="9" y2="19" stroke="#F5F2EB" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="13.5" y1="9.5" x2="13.5" y2="22.5" stroke="#E08B55" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="18" y1="11.5" x2="18" y2="20.5" stroke="#F5F2EB" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="22.5" y1="14" x2="22.5" y2="18" stroke="#E08B55" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
