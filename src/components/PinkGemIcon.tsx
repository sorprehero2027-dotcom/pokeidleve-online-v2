import React, { useId } from 'react';

interface PinkGemIconProps {
  className?: string;
}

export const PinkGemIcon: React.FC<PinkGemIconProps> = ({
  className = 'w-4 h-4',
}) => {
  const uid = useId().replace(/:/g, '');
  const crownTopId = `pg-ct-${uid}`;
  const crownLeftId = `pg-cl-${uid}`;
  const crownRightId = `pg-cr-${uid}`;
  const bodyCenterId = `pg-bc-${uid}`;
  const bodySideId = `pg-bs-${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`${className} inline-block shrink-0 drop-shadow-[0_1px_4px_rgba(244,114,182,0.65)]`}
    >
      <defs>
        <linearGradient id={crownTopId} x1="8" y1="4" x2="24" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1f7" />
          <stop offset="55%" stopColor="#f9a8d4" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
        <linearGradient id={crownLeftId} x1="3" y1="6" x2="11" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id={crownRightId} x1="21" y1="5" x2="29" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
        <linearGradient id={bodyCenterId} x1="12" y1="12" x2="20" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f9a8d4" />
          <stop offset="48%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#9d174d" />
        </linearGradient>
        <linearGradient id={bodySideId} x1="3" y1="12" x2="16" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#831843" />
        </linearGradient>
      </defs>

      {/* Outer crisp bezel outline for contrast on any UI background */}
      <polygon
        points="8.5,4 23.5,4 29.5,12.2 16,28.5 2.5,12.2"
        fill="#500724"
        stroke="#500724"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Crown left shoulder */}
      <polygon points="8.5,4.8 11.4,12.2 3.4,12.2" fill={`url(#${crownLeftId})`} />
      {/* Crown center table */}
      <polygon points="8.5,4.8 23.5,4.8 20.6,12.2 11.4,12.2" fill={`url(#${crownTopId})`} />
      {/* Crown right shoulder */}
      <polygon points="23.5,4.8 28.6,12.2 20.6,12.2" fill={`url(#${crownRightId})`} />

      {/* Pavilion left wing */}
      <polygon points="3.4,12.2 11.4,12.2 16,27.5" fill={`url(#${bodySideId})`} />
      {/* Pavilion center main facet */}
      <polygon points="11.4,12.2 20.6,12.2 16,27.5" fill={`url(#${bodyCenterId})`} />
      {/* Pavilion right wing */}
      <polygon points="20.6,12.2 28.6,12.2 16,27.5" fill="#9d174d" />

      {/* Facet bevel lines & luminous rim */}
      <polyline
        points="3.6,12.2 28.4,12.2"
        stroke="#fdf2f8"
        strokeWidth="1.05"
        strokeOpacity="0.85"
      />
      <polyline
        points="8.7,5 11.4,12.2 16,27.2 20.6,12.2 23.3,5"
        fill="none"
        stroke="#fbcfe8"
        strokeWidth="0.9"
        strokeOpacity="0.72"
      />
      <polygon
        points="8.5,4.8 23.5,4.8 28.6,12.2 16,27.5 3.4,12.2"
        fill="none"
        stroke="#fbcfe8"
        strokeWidth="0.95"
        strokeOpacity="0.9"
        strokeLinejoin="round"
      />

      {/* Specular jewel glint */}
      <polygon points="10.2,6.2 14.5,6.2 12.6,10.3 10.9,10.3" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="24.5" cy="7.2" r="1.2" fill="#fff1f7" fillOpacity="0.9" />
    </svg>
  );
};
