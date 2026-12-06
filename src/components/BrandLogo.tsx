import React from "react";

export function BrandLogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="120" height="120" rx="28" fill="#0E0E10" className="dark:fill-[#1A1A1E]" />
      <path
        d="M60 90L31.5 61.5C23.5 53.5 23.5 40.5 31.5 32.5C39.5 24.5 52.5 24.5 60.5 32.5L65 37"
        stroke="#FAF9F6"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M60 90L88.5 61.5C96.5 53.5 96.5 40.5 88.5 32.5C80.5 24.5 67.5 24.5 59.5 32.5L51 41"
        stroke="#E11D48"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="56" r="5" fill="#E11D48" />
    </svg>
  );
}
