
import { useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { RatePoint } from '@/hooks/useRateHistory';

interface RateHistoryChartProps {
  points: RatePoint[];
}

const WIDTH = 1200;
const HEIGHT = 300;
const PADDING_LEFT = 100;
const PADDING_RIGHT = 30;
const PADDING_TOP = 20;
const PADDING_BOTTOM = 34;

const TRACKER_COLOR = '#38bdf8';

export default function RateHistoryChart({ points }: RateHistoryChartProps) {
  const [activeX, setActiveX] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);

  if (points.length < 2) {
    return (
      <div className="flex items-center justify-center h-[200px] md:h-[300px] text-slate-500 text-sm">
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

  const chartWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const chartHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  const firstTime = points[0].time;
  const lastTime = points[points.length - 1].time;
  const timeRange = lastTime - firstTime;

  // Reserve a proportional section at the end for the flat continuation.
  const historyWidthRatio = (points.length - 1) / points.length;
  const historyWidth = chartWidth * historyWidthRatio;

  const historicalPoints = points.map((p, i) => {
    const progress =
      timeRange > 0
        ? (p.time - firstTime) / timeRange
        : i / (points.length - 1);

    const x = PADDING_LEFT + progress * historyWidth;

    const y =
      PADDING_TOP +
      chartHeight -
      ((p.rate - yMin) / yRange) * chartHeight;

    return { x, y };
  });

  // Extend the final rate horizontally to the right edge.
  const lastHistoricalPoint = historicalPoints[historicalPoints.length - 1];

  const points2d = [
    ...historicalPoints,
    {
      x: WIDTH - PADDING_RIGHT,
      y: lastHistoricalPoint.y,
    },
  ];

  // Original diagonal line, followed by a flat continuation.
  const pathData = points2d
    .map((p, i) =>
      i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`
    )
    .join(' ');

  const areaData =
    `${pathData} L ${points2d[points2d.length - 1].x} ${HEIGHT - PADDING_BOTTOM}` +
    ` H ${PADDING_LEFT} Z`;

  const isPositive =
    points[points.length - 1].rate >= points[0].rate;

  const strokeColor = isPositive ? '#38bdf8' : '#f87171';

  const fmtDate = (t: number) =>
    new Date(t * 1000).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const yTicks = [yMax, (yMax + yMin) / 2, yMin];

  const getSelectedPoint = (x: number) => {
    const clampedX = Math.max(
      PADDING_LEFT,
      Math.min(WIDTH - PADDING_RIGHT, x)
    );

    // Find the historical segment under the cursor.
    let index = 0;

    for (let i = 1; i < historicalPoints.length; i++) {
      if (historicalPoints[i].x <= clampedX) {
        index = i;
      } else {
        break;
      }
    }

    const current = historicalPoints[index];
    const next = historicalPoints[Math.min(index + 1, historicalPoints.length - 1)];

    const segmentWidth = next.x - current.x;

    const segmentProgress =
      segmentWidth > 0
        ? Math.max(0, Math.min(1, (clampedX - current.x) / segmentWidth))
        : 0;

    // Circle follows the diagonal line.
    const y = clampedX >= lastHistoricalPoint.x
      ? lastHistoricalPoint.y
      : current.y + (next.y - current.y) * segmentProgress;

    // Tooltip date follows the original historical timeline.
    const chartProgress = Math.max(
      0,
      Math.min(1, (clampedX - PADDING_LEFT) / historyWidth)
    );

    const time = firstTime + chartProgress * timeRange;

    // The rate remains unchanged after the latest event.
    const rate = points[index].rate;

    return {
      x: clampedX,
      y,
      rate,
      time,
    };
  };

  const getPointerX = (
    event: ReactPointerEvent<SVGSVGElement>
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * WIDTH;
  };

  const handlePointerMove = (
    event: ReactPointerEvent<SVGSVGElement>
  ) => {
    if (pinned) return;
    setActiveX(getPointerX(event));
  };

  const handleClick = (
    event: ReactPointerEvent<SVGSVGElement>
  ) => {
    if (pinned) {
      setPinned(false);
      setActiveX(null);
    } else {
      setActiveX(getPointerX(event));
      setPinned(true);
    }
  };

  const selected =
    activeX !== null ? getSelectedPoint(activeX) : null;

  const tooltipTop = selected
    ? (selected.y / HEIGHT) * 100
    : 0;

  const tooltipLeft = selected
    ? (selected.x / WIDTH) * 100
    : 0;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="block w-full h-[200px] md:h-[300px] touch-pan-y"
        preserveAspectRatio="none"
        role="img"
        aria-label="Interactive interest rate history chart"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          if (!pinned) setActiveX(null);
        }}
        onClick={handleClick}
      >
        <defs>
          <linearGradient
            id="rateHistoryGradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, i) => {
          const y =
            PADDING_TOP +
            chartHeight -
            ((tick - yMin) / yRange) * chartHeight;

          return (
            <line
              key={i}
              x1={PADDING_LEFT}
              x2={WIDTH - PADDING_RIGHT}
              y1={y}
              y2={y}
              stroke="#1e293b"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}

        <path
          d={areaData}
          fill="url(#rateHistoryGradient)"
          pointerEvents="none"
        />

        <path
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pointerEvents="none"
        />

        <circle
          cx={lastHistoricalPoint.x}
          cy={lastHistoricalPoint.y}
          r="4"
          fill={strokeColor}
          className="animate-pulse"
          pointerEvents="none"
        />

        {selected && (
          <g pointerEvents="none">
            <line
              x1={selected.x}
              x2={selected.x}
              y1={PADDING_TOP}
              y2={HEIGHT - PADDING_BOTTOM}
              stroke={TRACKER_COLOR}
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.9"
            />

            <circle
              cx={selected.x}
              cy={selected.y}
              r="10"
              fill={TRACKER_COLOR}
              opacity="0.2"
            />

            <circle
              cx={selected.x}
              cy={selected.y}
              r="5"
              fill={TRACKER_COLOR}
              stroke="#0f172a"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {/* Responsive Y-axis labels */}
      <div
        className="absolute left-0 pointer-events-none"
        style={{
          top: `${(PADDING_TOP / HEIGHT) * 100}%`,
          height: `${(chartHeight / HEIGHT) * 100}%`,
          width: `${(PADDING_LEFT / WIDTH) * 100}%`,
        }}
      >
        {yTicks.map((tick, i) => (
          <div
            key={i}
            className="absolute right-3 -translate-y-1/2 text-[10px] md:text-[13px] text-slate-500 whitespace-nowrap"
            style={{ top: `${(i / 2) * 100}%` }}
          >
            {tick.toFixed(2)}%
          </div>
        ))}
      </div>

      {selected && (
        <div
          className={`absolute z-10 pointer-events-none -translate-x-1/2 ${
            tooltipTop < 25
              ? 'translate-y-3'
              : '-translate-y-[calc(100%+12px)]'
          }`}
          style={{
            left: `${Math.max(8, Math.min(92, tooltipLeft))}%`,
            top: `${tooltipTop}%`,
          }}
        >
          <div className="rounded-lg border border-slate-700 bg-slate-900 shadow-xl px-2.5 py-2 min-w-0 text-center">
            <div className="text-xs md:text-[11px] text-slate-400 whitespace-nowrap">
              {fmtDate(selected.time)}
            </div>
            <div className="text-base md:text-sm font-semibold text-white whitespace-nowrap mt-1">
              {selected.rate.toFixed(4)}%
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between text-xs text-slate-500 mt-1">
        <span>{fmtDate(firstTime)}</span>
        <span>{fmtDate(lastTime)}</span>
      </div>

      {pinned && (
        <div className="text-center text-xs text-slate-500 mt-2">
          Point selected · Click again to unlock
        </div>
      )}
    </div>
  );
}
