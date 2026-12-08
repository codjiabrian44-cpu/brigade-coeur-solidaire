import React from "react";

export function BrandLogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0E0E10" className="dark:fill-[#1A1A1E]" />
      <path
        d="M32 49.5L15.4 33.4C11.5 29.6 11.5 23.4 15.4 19.6C19.2 15.9 25.4 15.9 29.2 19.6L32 22.3L34.8 19.6C38.6 15.9 44.8 15.9 48.6 19.6C52.5 23.4 52.5 29.6 48.6 33.4L32 49.5Z"
        fill="#E11D48"
      />
      <path
        d="M21 31.5L28.5 24L32 27.5L35.5 24L43 31.5L39.5 35L35.5 31L32 34.5L28.5 31L24.5 35L21 31.5Z"
        fill="#FAF9F6"
      />
    </svg>
  );
}
