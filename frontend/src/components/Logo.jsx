import React, { useId } from "react";

const Logo = ({ className = "w-9 h-9", ariaLabel = "ConvertHub logo" }) => {
  const uid = useId();
  const bgId = `converthub-bg-${uid}`;
  const amberId = `converthub-amber-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="4"
          y1="4"
          x2="60"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient
          id={amberId}
          x1="22"
          y1="24"
          x2="50"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />

      <path
        d="M39.5 19.8C36.8 17.4 33.2 16 29.3 16C20.85 16 14 23.16 14 32C14 40.84 20.85 48 29.3 48C33.2 48 36.8 46.6 39.5 44.2"
        stroke="#FCFBF8"
        strokeWidth="5.8"
        strokeLinecap="round"
      />

      <circle cx="29" cy="32" r="4.6" fill={`url(#${amberId})`} />
      <path
        d="M31.5 32H49.5M49.5 32L43.5 26M49.5 32L43.5 38"
        stroke={`url(#${amberId})`}
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Logo;
