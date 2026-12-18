import React from 'react';

interface MatchRingProps {
  score: number;
  label?: string;
  size?: number;
}

export const MatchRing: React.FC<MatchRingProps> = ({ score, label = 'Match', size = 60 }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const color = clamped >= 80 ? '#114B3B' : clamped >= 60 ? '#A67B28' : '#334155';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#DDD6C7"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span className="font-mono text-xs font-semibold text-obsidian-950">{clamped}%</span>
        <span className="text-[10px] text-slate-600 mt-0.5">{label}</span>
      </div>
    </div>
  );
};
