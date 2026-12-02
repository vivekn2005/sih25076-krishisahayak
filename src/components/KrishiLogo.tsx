import React from 'react';

interface KrishiLogoProps {
  size?: number;
  className?: string;
}

export const KrishiLogo: React.FC<KrishiLogoProps> = ({ size = 28, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#15803D" />
      <path
        d="M16 24V13"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 14C16 10.2 19.2 8 23 8C23 11.8 19.8 14 16 14Z"
        fill="#FFFFFF"
      />
      <path
        d="M16 17.5C16 13.9 12.8 11.5 9 11.5C9 15.1 12.2 17.5 16 17.5Z"
        fill="#BBF7D0"
      />
    </svg>
  );
};
