import React from 'react';

interface MatchRingProps {
  score: number;
  label?: string;
  size?: number;
}

export const MatchRing: React.FC<MatchRingProps> = ({ score, label = 'Match', size = 62 }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    clamped >= 80
      ? '#10B981'
      : clamped >= 60
      ? '#7C3AED'
      : '#3B82F6';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.2)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span className="text-xs font-extrabold text-navy-900">{clamped}%</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">{label}</span>
      </div>
    </div>
  );
};
