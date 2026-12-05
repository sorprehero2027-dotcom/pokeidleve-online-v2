import React from 'react';
import { VipTierId } from '../data/gameTypes';
import { LoadedGameAssets } from '../engine/spriteLoader';

interface VipBadgeProps {
  tier: VipTierId;
  assets?: LoadedGameAssets | null;
  compact?: boolean;
  showLabel?: boolean;
}

const VIP_TIER_TITLES: Record<VipTierId, string> = {
  bronze: 'Membresía VIP Bronce',
  gold: 'Membresía VIP Oro',
  diamond: 'Membresía VIP Diamante Real',
};

export const VipBadge: React.FC<VipBadgeProps> = ({
  tier,
  compact = false,
  showLabel = true,
}) => {
  return (
    <span
      title={VIP_TIER_TITLES[tier]}
      className="inline-flex items-center gap-0.5 shrink-0 select-none align-middle"
    >
      <svg
        viewBox="0 0 22 18"
        aria-hidden="true"
        className={`${
          compact ? 'w-3.5 h-3' : 'w-4 h-3.5'
        } shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]`}
      >
        <defs>
          <linearGradient id="vipCrownGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <path
          d="M2.5 14L1 5.5L6.5 9.2L11 2.2L15.5 9.2L21 5.5L19.5 14H2.5Z"
          fill="url(#vipCrownGold)"
          stroke="#78350f"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <rect
          x="2.6"
          y="14"
          width="16.8"
          height="2.6"
          rx="1"
          fill="#f59e0b"
          stroke="#78350f"
          strokeWidth="1.1"
        />
        <circle cx="11" cy="10.2" r="1.45" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.6" />
        <circle cx="11" cy="2" r="1.15" fill="#fef08a" />
        <circle cx="1.4" cy="5.2" r="1" fill="#fef08a" />
        <circle cx="20.6" cy="5.2" r="1" fill="#fef08a" />
      </svg>
      {showLabel && (
        <span
          className={`font-display font-black tracking-tight leading-none whitespace-nowrap text-[#ff2b45] ${
            compact ? 'text-[11px]' : 'text-[12.5px]'
          }`}
          style={{
            textShadow:
              '0 1px 0 #450a0a, -0.7px -0.7px 0 #450a0a, 0.7px -0.7px 0 #450a0a, -0.7px 0.7px 0 #450a0a, 0.7px 0.7px 0 #450a0a, 0 0 8px rgba(255,43,69,0.42)',
          }}
        >
          Vip
        </span>
      )}
    </span>
  );
};
