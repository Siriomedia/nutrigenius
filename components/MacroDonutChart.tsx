
import React from 'react';

interface MacroDonutChartProps {
  carbs: number;
  protein: number;
  fat: number;
  totalCalories: number;
  size?: number;
}

export const MacroDonutChart: React.FC<MacroDonutChartProps> = ({ 
  carbs, 
  protein, 
  fat, 
  totalCalories,
  size = 180 
}) => {
  const strokeWidth = 25;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Colors matching standard diet apps (Red/Rose for Carbs, Blue for Prot, Yellow for Fat)
  const colors = {
    carbs: '#f43f5e', // Rose-500
    protein: '#3b82f6', // Blue-500
    fat: '#f59e0b', // Amber-500
  };

  const segments = [
    { label: 'carbs', value: carbs, color: colors.carbs },
    { label: 'protein', value: protein, color: colors.protein },
    { label: 'fat', value: fat, color: colors.fat },
  ];

  // Calculate offsets based on percentages
  let accumulatedPercent = 0;
  
  return (
    <div className="relative flex flex-col items-center justify-center">
        <svg width={size} height={size} className="transform -rotate-90">
            {/* Background Circle */}
            <circle
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth={strokeWidth}
            />
            
            {segments.map((segment, idx) => {
                const percent = Math.max(0, Math.min(100, segment.value));
                const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
                accumulatedPercent += percent;

                return (
                    <circle
                        key={idx}
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke={segment.color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="butt" // "round" gaps can be tricky with exact sums, using butt for precision
                        className="transition-all duration-500 ease-out"
                    />
                );
            })}
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {/* White circle background for text readability if needed, but transparent is cleaner */}
            <div className="bg-white rounded-full w-24 h-24 flex flex-col items-center justify-center shadow-sm">
                <span className="text-xs font-bold text-slate-400">TOTALE</span>
                <span className="text-xl font-black text-slate-800 leading-none mt-1">
                    {Math.round(totalCalories)}
                </span>
                <span className="text-[10px] font-bold text-slate-400">kcal</span>
            </div>
        </div>
    </div>
  );
};
