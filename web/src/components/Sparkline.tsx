import React from 'react';
import type { SparklinePoint } from '../types';

interface SparklineProps {
  data: SparklinePoint[];
  width?: number;
  height?: number;
  color?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  width = 110,
  height = 36,
  color = "#10b981"
}) => {
  if (!data || data.length < 2) return null;

  const pops = data.map((d) => d.pop);
  const minVal = Math.min(...pops);
  const maxVal = Math.max(...pops);
  const range = maxVal - minVal || 1;

  const padding = 3;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * innerW;
    const y = height - padding - ((d.pop - minVal) / range) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const pathStr = `M ${points.join(" L ")}`;

  // Area under curve
  const firstPoint = points[0].split(",");
  const lastPoint = points[points.length - 1].split(",");
  const areaStr = `${pathStr} L ${lastPoint[0]},${height - padding} L ${firstPoint[0]},${height - padding} Z`;

  return (
    <div className="flex flex-col items-center">
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaStr} fill={`url(#grad-${color.replace('#', '')})`} />
        <path d={pathStr} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Current Year dot (2022) */}
        {points[3] && (
          <circle
            cx={points[3].split(",")[0]}
            cy={points[3].split(",")[1]}
            r="3"
            fill={color}
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        )}
      </svg>
      <div className="flex justify-between w-full text-[10px] text-gray-600 dark:text-gray-400 px-0.5 mt-0.5">
        <span>'15</span>
        <span className="font-semibold text-gray-700 dark:text-gray-300">'22</span>
        <span>'30</span>
      </div>
    </div>
  );
};
