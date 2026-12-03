
import type { RatePoint } from '@/hooks/useRateHistory';

interface RateHistoryChartProps {
  points: RatePoint[];
}

const WIDTH = 1200;
const HEIGHT = 300;
const MOBILE_HEIGHT = 220;
const PADDING_X = 40;
const PADDING_TOP = 20;
const PADDING_BOTTOM = 34;

export default function RateHistoryChart({ points }: RateHistoryChartProps) {
  if (points.length < 2) {
    return (
      <div className="flex items-center justify-center h-[220px] md:h-[300px] text-slate-500 text-sm">
        Not enough rate history to chart yet
      </div>
    );
  }

  const rates = points.map((p) => p.rate);
  const min = Math.min(...rates);
  const max = Math.max(...rates);
  const range = max - min || 1;

  const yMin = min - range * 0.1;
  const yMax = max + range * 0.1;
  const yRange = yMax - yMin;

  const chartWidth = WIDTH - PADDING_X * 2;
  const chartHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  const points2d = points.map((p, i) => {
    const x = PADDING_X + (i / (points.length - 1)) * chartWidth;
    const y = PADDING_TOP + chartHeight - ((p.rate - yMin) / yRange) * chartHeight;
    return { x, y };
  });

  const pathData = points2d
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');

  const areaData = `${pathData} L ${points2d[points2d.length - 1].x.toFixed(2)} ${HEIGHT - PADDING_BOTTOM} L ${PADDING_X} ${HEIGHT - PADDING_BOTTOM} Z`;

  const last = points2d[points2d.length - 1];
  const isPositive = points[points.length - 1].rate >= points[0].rate;
  const strokeColor = isPositive ? '#38bdf8' : '#f87171';

  const gradientId = 'rateHistoryGradient';

  const firstTime = points[0].time;
  const lastTime = points[points.length - 1].time;

  const fmtDate = (t: number) =>
    new Date(t * 1000).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const yTicks = [yMax, (yMax + yMin) / 2, yMin];

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="block w-full h-[220px] md:h-auto"
        preserveAspectRatio="none"
        role="img"
        aria-label="Interest rate history chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, i) => {
          const y = PADDING_TOP + chartHeight - ((tick - yMin) / yRange) * chartHeight;

          return (
            <g key={i}>
              <line
                x1={PADDING_X}
                x2={WIDTH - PADDING_X}
                y1={y}
                y2={y}
                stroke="#1e293b"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={PADDING_X - 8}
                y={y + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="13"
              >
                {tick.toFixed(2)}%
              </text>
            </g>
          );
        })}

        <path d={areaData} fill={`url(#${gradientId})`} />

        <path
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle
          cx={last.x}
          cy={last.y}
          r="4"
          fill={strokeColor}
          className="animate-pulse"
        />
      </svg>

      <div className="flex justify-between text-xs text-slate-500 mt-1">
        <span>{fmtDate(firstTime)}</span>
        <span>{fmtDate(lastTime)}</span>
      </div>
    </div>
  );
}
