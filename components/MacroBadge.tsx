import React from 'react';

interface MacroBadgeProps {
  label: string;
  value: number;
  unit?: string;
  color: 'red' | 'yellow' | 'green' | 'blue';
}

export const MacroBadge: React.FC<MacroBadgeProps> = ({ label, value, unit = 'g', color }) => {
  const colorClasses = {
    red: 'bg-red-100 text-red-700 border-red-200',
    yellow: 'bg-amber-100 text-amber-700 border-amber-200',
    green: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
  };

  return (
    <div className={`flex flex-col items-center justify-center p-2 rounded-lg border ${colorClasses[color]} min-w-[70px]`}>
      <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      <span className="text-lg font-bold">{value}{unit}</span>
    </div>
  );
};