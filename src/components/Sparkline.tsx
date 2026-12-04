
import { useState } from 'react';
import { formatPrice } from '@/utils/format';

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
}

export default function Sparkline({ data, width = 1200, height = 300 }: SparklineProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!data || data.length < 2) {
    return (
      <div className="flex items-center justify-center h-[300px] text-slate-500 text-sm">
        Chart data unavailable
      </div>
    );
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const padding = 20;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = data.map((value, i) => {
    const x = padding + (i / (data.length - 1)) * chartWidth;
    const y = padding + chartHeight - ((value - min) / range) * chartHeight;
    return { x, y };
  });

  const pathData = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

  const areaData = `${pathData} L ${points[points.length - 1].x.toFixed(2)} ${height - padding} L ${padding} ${height - padding} Z`;

  const isPositive = data[data.length - 1] >= data[0];
  const strokeColor = isPositive ? '#38bdf8' : '#f87171';
  const gradientId = isPositive ? 'sparkGradientUp' : 'sparkGradientDown';

  const activePoint = activeIndex !== null ? points[activeIndex] : null;
  const activePrice = activeIndex !== null ? data[activeIndex] : null;

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;

    const relativeX = (event.clientX - rect.left) / rect.width;
    const chartPosition = Math.max(0, Math.min(1, relativeX));
    const index = Math.round(chartPosition * (data.length - 1));

    setActiveIndex(index);
  };

  return (
    <div className="relative w-full h-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full touch-pan-y"
        preserveAspectRatio="none"
        role="img"
        aria-label="$SWIFT 7-day price chart"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={() => setActiveIndex(null)}
      >
        <defs>
          <linearGradient id="sparkGradientUp" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sparkGradientDown" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f87171" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#f87171" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path d={areaData} fill={`url(#${gradientId})`} />

        <path
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {activePoint && (
          <>
            <line
              x1={activePoint.x}
              y1={padding}
              x2={activePoint.x}
              y2={height - padding}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.6"
            />

            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="8"
              fill={strokeColor}
              opacity="0.2"
            />

            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="4"
              fill={strokeColor}
              stroke="#ffffff"
              strokeWidth="2"
            />
          </>
        )}

        {!activePoint && (
          <circle
            cx={points[points.length - 1].x}
            cy={points[points.length - 1].y}
            r="4"
            fill={strokeColor}
            className="animate-pulse"
          />
        )}
      </svg>

      {activePoint && activePrice !== null && (
        <div
          className="absolute pointer-events-none z-10"
          style={{
            left: `${(activePoint.x / width) * 100}%`,
            top: `${(activePoint.y / height) * 100}%`,
            transform: activePoint.y < 65
              ? 'translate(-50%, 12px)'
              : 'translate(-50%, calc(-100% - 12px))',
          }}
        >
          <div className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 shadow-xl whitespace-nowrap">
            <div className="text-xs text-slate-400 mb-0.5">Price</div>
            <div className="text-sm font-bold text-white tabular-nums">
              {formatPrice(activePrice)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
