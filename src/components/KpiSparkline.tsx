import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MonthlyTrendPoint } from '../data/monthlyTrends';

export type SparklinePolarity = 'positive' | 'negative' | 'neutral';

interface KpiSparklineProps {
  points: MonthlyTrendPoint[];
  polarity: SparklinePolarity;
  height?: number;
  darkMode?: boolean;
  hero?: boolean;
  loading?: boolean;
  ariaLabel: string;
}

interface Coord {
  x: number;
  y: number;
  point: MonthlyTrendPoint;
}

/**
 * Generates a smooth monotone cubic bezier SVG path (Fritsch-Carlson) so the
 * sparkline curves organically without overshooting local extrema.
 */
function buildSmoothPath(coords: Coord[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;

  const n = coords.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const dxi = coords[i + 1].x - coords[i].x;
    const dyi = coords[i + 1].y - coords[i].y;
    dx.push(dxi);
    dy.push(dyi);
    m.push(dxi === 0 ? 0 : dyi / dxi);
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (m[i - 1] + m[i]) / 2;
    }
  }

  // Clamp tangents to preserve monotonicity
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-9) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m[i];
      const b = tangents[i + 1] / m[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
      }
    }
  }

  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i];
    const cp1x = coords[i].x + h / 3;
    const cp1y = coords[i].y + (tangents[i] * h) / 3;
    const cp2x = coords[i + 1].x - h / 3;
    const cp2y = coords[i + 1].y - (tangents[i + 1] * h) / 3;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${coords[i + 1].x.toFixed(2)} ${coords[i + 1].y.toFixed(2)}`;
  }

  return d;
}

export function resolveSparklineColor(
  direction: 'up' | 'down' | 'flat',
  polarity: SparklinePolarity,
  darkMode: boolean,
  hero: boolean,
): string {
  if (hero) {
    if (polarity === 'neutral' || direction === 'flat') return 'rgba(255, 255, 255, 0.72)';
    const favorable = polarity === 'positive' ? direction === 'up' : direction === 'down';
    return favorable ? '#A5F3A0' : '#FF9E96';
  }

  if (polarity === 'neutral' || direction === 'flat') {
    return darkMode ? '#9CA697' : '#717A6D';
  }

  const favorable = polarity === 'positive' ? direction === 'up' : direction === 'down';
  if (favorable) {
    return darkMode ? '#66BB6A' : '#2E7D32';
  }
  return darkMode ? '#EF5350' : '#C62828';
}

export const KpiSparkline: React.FC<KpiSparklineProps> = ({
  points,
  polarity,
  height = 30,
  darkMode = false,
  hero = false,
  loading = false,
  ariaLabel,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(180);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const rawId = useId();
  const gradId = `spark-grad-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [loading, points.length]);

  const direction = useMemo<'up' | 'down' | 'flat'>(() => {
    if (points.length < 2) return 'flat';
    const prev = points[points.length - 2].value;
    const curr = points[points.length - 1].value;
    const pct = Math.abs(prev) > 1e-9 ? ((curr - prev) / Math.abs(prev)) * 100 : curr - prev;
    if (Math.abs(pct) < 0.05) return 'flat';
    return curr > prev ? 'up' : 'down';
  }, [points]);

  const strokeColor = resolveSparklineColor(direction, polarity, darkMode, hero);

  const { coords, linePath, areaPath } = useMemo(() => {
    if (points.length < 3) {
      return { coords: [] as Coord[], linePath: '', areaPath: '' };
    }

    const padX = 2;
    const padY = hero ? 4 : 3;
    const innerW = Math.max(10, width - padX * 2);
    const innerH = Math.max(8, height - padY * 2);

    const vals = points.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min;

    const mapped: Coord[] = points.map((point, idx) => {
      const x = padX + (points.length > 1 ? (idx / (points.length - 1)) * innerW : innerW / 2);
      const y = span === 0 ? padY + innerH / 2 : padY + innerH - ((point.value - min) / span) * innerH;
      return { x, y, point };
    });

    const line = buildSmoothPath(mapped);
    const bottom = height;
    const area = `${line} L ${mapped[mapped.length - 1].x.toFixed(2)} ${bottom} L ${mapped[0].x.toFixed(2)} ${bottom} Z`;

    return { coords: mapped, linePath: line, areaPath: area };
  }, [points, width, height, hero]);

  // Loading skeleton shimmer
  if (loading) {
    return (
      <div
        className="w-full px-3 pb-3"
        aria-label={`${ariaLabel} loading`}
        aria-busy="true"
      >
        <div
          className={`w-full rounded-md ${hero ? 'spark-shimmer-hero' : 'spark-shimmer'}`}
          style={{ height: `${height}px` }}
        />
      </div>
    );
  }

  // Fewer than 3 months of history -> dashed placeholder line
  if (points.length < 3) {
    return (
      <div
        className="w-full px-3 pb-3 flex items-center justify-center"
        aria-label={`${ariaLabel}: Not enough history`}
      >
        <div
          ref={innerRef}
          className="relative w-full flex items-center justify-center"
          style={{ height: `${height}px` }}
        >
          <svg
            width="100%"
            height={height}
            className="block overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1={height / 2}
              x2="100%"
              y2={height / 2}
              stroke={hero ? 'rgba(255,255,255,0.38)' : darkMode ? 'rgba(192,201,187,0.32)' : 'rgba(113,122,109,0.35)'}
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
          </svg>
          <span
            className={`absolute px-1.5 text-[10px] font-medium whitespace-nowrap ${
              hero
                ? 'bg-brand-green text-white/75'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant/75 dark:text-dark-on-surface-variant/75'
            }`}
          >
            Not enough history
          </span>
        </div>
      </div>
    );
  }

  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const dist = Math.abs(coords[i].x - relX);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHoverIdx(best);
  };

  const latest = coords[coords.length - 1];
  const hovered = hoverIdx !== null ? coords[hoverIdx] : null;
  const dotBg = hero ? '#1B5E20' : darkMode ? '#191C1B' : '#FFFFFF';

  // Clamp tooltip horizontally inside the sparkline wrapper so it stays neatly on-card
  const tooltipLeft = hovered ? Math.max(44, Math.min(Math.max(44, width - 44), hovered.x)) : width / 2;

  return (
    <div className="w-full px-3 pb-3 mt-auto min-w-0 select-none">
      <div ref={innerRef} className="relative w-full min-w-0">
        {hovered && (
          <div
            role="tooltip"
            className={`pointer-events-none absolute -top-7 z-30 -translate-x-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-medium font-mono tabular-nums shadow-md border ${
              hero
                ? 'bg-[#103814] text-white border-white/20'
                : 'bg-light-on-surface text-white border-light-on-surface/10 dark:bg-dark-surface-container-high dark:text-dark-on-surface dark:border-dark-outline-variant'
            }`}
            style={{ left: `${tooltipLeft}px` }}
          >
            {hovered.point.month} · {hovered.point.formatted}
          </div>
        )}

        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={ariaLabel}
          className="block w-full overflow-visible cursor-crosshair"
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity={hero ? 0.16 : 0.11} />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Gradient fill underneath */}
          <path d={areaPath} fill={`url(#${gradId})`} />

          {/* Quiet hairline vertical guide only on hover */}
          {hovered && (
            <line
              x1={hovered.x}
              y1={1}
              x2={hovered.x}
              y2={height}
              stroke={strokeColor}
              strokeOpacity={0.3}
              strokeWidth={1}
              strokeDasharray="2 2"
            />
          )}

          {/* Smooth 1.5px sparkline stroke */}
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Default state: small 4px dot (r=2) on the latest data point only */}
          {latest && (!hovered || hoverIdx === coords.length - 1) && (
            <circle
              cx={latest.x}
              cy={latest.y}
              r={hovered ? 3 : 2}
              fill={strokeColor}
              stroke={hovered ? dotBg : 'none'}
              strokeWidth={hovered ? 1.5 : 0}
            />
          )}

          {/* Hover highlight dot on any other point */}
          {hovered && hoverIdx !== coords.length - 1 && (
            <g>
              <circle cx={hovered.x} cy={hovered.y} r={5} fill={strokeColor} fillOpacity={0.22} />
              <circle cx={hovered.x} cy={hovered.y} r={3} fill={strokeColor} stroke={dotBg} strokeWidth={1.5} />
            </g>
          )}

          {/* Subtle halo when hovering the latest point itself */}
          {hovered && hoverIdx === coords.length - 1 && (
            <circle cx={latest.x} cy={latest.y} r={5} fill={strokeColor} fillOpacity={0.22} />
          )}
        </svg>
      </div>
    </div>
  );
};
