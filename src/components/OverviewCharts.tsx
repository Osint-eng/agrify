import React from 'react';
import {
  ALL_CROPS,
  ALL_REGIONS,
  ALL_SEASONS,
  COST_CATEGORIES,
  CROPS,
  ComputedMetrics,
  formatCr,
  haToAcres,
} from '../data/portfolioData';
import { TooltipHandler } from '../types';

interface ChartProps {
  metrics: ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
  expanded?: boolean;
}

function computeNiceScale(minVal: number, maxVal: number, targetIntervals = 4) {
  const safeMin = Math.min(0, minVal);
  const safeMax = Math.max(1, maxVal);
  const range = Math.max(1, safeMax - safeMin);
  const roughStep = range / targetIntervals;
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  const niceNorm =
    norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : norm <= 7.5 ? 7.5 : 10;
  const step = niceNorm * mag;
  const niceMin = Math.floor(safeMin / step) * step;
  const niceMax = Math.ceil(safeMax / step) * step;
  const ticks: number[] = [];
  for (let v = niceMin; v <= niceMax + step * 0.001; v += step) {
    ticks.push(Math.round(v * 100) / 100);
  }
  return { niceMin, niceMax, ticks };
}

function formatAxisCr(val: number): string {
  const rounded = Math.abs(val) < 1 && val !== 0 ? val.toFixed(1) : Math.round(val).toString();
  return val < 0 ? `-₹${Math.abs(Number(rounded))}` : `₹${rounded}`;
}

export const RevenueCostProfitChart: React.FC<ChartProps> = ({
  metrics,
  onTooltip,
  onLeave,
  expanded = false,
}) => {
  const cropList = ALL_CROPS.map((k) => metrics.byCrop[k]).filter((c) => c.farms > 0);

  if (cropList.length === 0) {
    return (
      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-8 text-center">
        No crops match active filters.
      </p>
    );
  }

  const valuesCr = cropList.flatMap((c) => [c.revenue / 1e7, c.cost / 1e7, c.profit / 1e7]);
  const rawMin = Math.min(0, ...valuesCr);
  const rawMax = Math.max(1, ...valuesCr);
  const { niceMin, niceMax, ticks } = computeNiceScale(rawMin, rawMax, expanded ? 5 : 4);
  const span = Math.max(1, niceMax - niceMin);

  const vw = expanded ? 760 : 560;
  const vh = expanded ? 344 : 272;
  const plotLeft = expanded ? 74 : 64;
  const plotRight = vw - 16;
  const plotTop = expanded ? 28 : 24;
  const plotBottom = expanded ? 262 : 200;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const yOf = (valCr: number) => plotBottom - ((valCr - niceMin) / span) * plotH;
  const yZero = yOf(0);

  const groupSlot = plotW / cropList.length;
  const barW = Math.min(expanded ? 28 : 17, Math.max(10, Math.floor((groupSlot * 0.66) / 3)));
  const barGap = expanded ? 5 : 3;
  const clusterW = barW * 3 + barGap * 2;
  const midY = (plotTop + plotBottom) / 2;

  return (
    <div className="flex-1 flex flex-col justify-center w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${vw} ${vh}`}
        className={`w-full h-auto block ${expanded ? 'min-w-[540px]' : 'min-w-[440px]'}`}
        role="img"
        aria-label="Grouped bar chart comparing Revenue, Cost, and Net Profit in ₹ Cr by crop"
      >
        {/* Rotated Y-axis label */}
        <text
          x={14}
          y={midY}
          textAnchor="middle"
          transform={`rotate(-90 14 ${midY})`}
          className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-medium text-[10px]"
        >
          Amount (₹ Cr)
        </text>

        {/* Horizontal gridlines & Y-axis tick values */}
        {ticks.map((tick) => {
          const y = yOf(tick);
          const isZero = tick === 0;
          return (
            <g key={`tick-${tick}`}>
              <line
                x1={plotLeft}
                y1={y}
                x2={plotRight}
                y2={y}
                stroke="currentColor"
                strokeOpacity={isZero ? 0.28 : 0.12}
                strokeDasharray={isZero ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={plotLeft - 7}
                y={y + 3.5}
                textAnchor="end"
                className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
              >
                {formatAxisCr(tick)}
              </text>
            </g>
          );
        })}

        {/* Vertical Y-axis line */}
        <line
          x1={plotLeft}
          y1={plotTop}
          x2={plotLeft}
          y2={plotBottom}
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
        />

        {/* Crop clusters */}
        {cropList.map((c, idx) => {
          const cx = plotLeft + groupSlot * (idx + 0.5);
          const startX = cx - clusterW / 2;
          const cropMeta = CROPS[c.crop];

          const series = [
            {
              key: 'rev',
              short: expanded ? 'Rev' : 'R',
              label: `${c.crop} Revenue`,
              raw: c.revenue,
              valCr: c.revenue / 1e7,
              barClass: 'fill-[#1B5E20] dark:fill-[#4CAF50]',
              labelClass: 'fill-[#1B5E20] dark:fill-[#81C784]',
              tipColor: '#1B5E20',
            },
            {
              key: 'cost',
              short: expanded ? 'Cost' : 'C',
              label: `${c.crop} Cost`,
              raw: c.cost,
              valCr: c.cost / 1e7,
              barClass: 'fill-[#C62828] dark:fill-[#EF5350]',
              labelClass: 'fill-[#C62828] dark:fill-[#EF9A9A]',
              tipColor: '#C62828',
            },
            {
              key: 'prof',
              short: expanded ? 'Prof' : 'P',
              label: `${c.crop} Net Profit`,
              raw: c.profit,
              valCr: c.profit / 1e7,
              barClass: 'fill-[#7CB342] dark:fill-[#9CCC65]',
              labelClass: 'fill-[#558B2F] dark:fill-[#C5E1A5]',
              tipColor: '#7CB342',
            },
          ];

          return (
            <g key={c.crop}>
              {series.map((s, sIdx) => {
                const bx = startX + sIdx * (barW + barGap);
                const valY = yOf(s.valCr);
                const isNeg = s.valCr < 0;
                const barH = Math.max(2, Math.abs(yZero - valY));
                const by = isNeg ? yZero : valY;
                const disp =
                  Math.abs(s.valCr) < 1 && s.valCr !== 0
                    ? s.valCr.toFixed(1)
                    : Math.round(s.valCr).toString();
                const valueY = isNeg ? by + barH + 10 : Math.max(12, by - 5);

                return (
                  <g key={s.key}>
                    <rect
                      x={bx}
                      y={by}
                      width={barW}
                      height={barH}
                      rx={2}
                      className={`${s.barClass} transition-opacity duration-150 hover:opacity-85 cursor-pointer`}
                      onMouseMove={(e) => onTooltip(s.label, formatCr(s.raw), s.tipColor, e)}
                      onMouseLeave={onLeave}
                    />
                    <text
                      x={bx + barW / 2}
                      y={valueY}
                      textAnchor="middle"
                      className={`fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono tabular-nums pointer-events-none ${
                        expanded ? 'text-[9.5px]' : 'text-[8px]'
                      }`}
                    >
                      {disp}
                    </text>
                    <text
                      x={bx + barW / 2}
                      y={plotBottom + (expanded ? 14 : 13)}
                      textAnchor="middle"
                      className={`font-semibold pointer-events-none ${s.labelClass} ${
                        expanded ? 'text-[9.5px]' : 'text-[8.5px]'
                      }`}
                    >
                      {s.short}
                    </text>
                  </g>
                );
              })}

              {/* Subtle group underline separating bars from crop name */}
              <line
                x1={startX - 2}
                y1={plotBottom + (expanded ? 21 : 19)}
                x2={startX + clusterW + 2}
                y2={plotBottom + (expanded ? 21 : 19)}
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="1"
              />

              {/* Crop color dot & name */}
              <circle
                cx={cx - c.crop.length * (expanded ? 3.2 : 2.7) - (expanded ? 4 : 3)}
                cy={plotBottom + (expanded ? 35 : 32)}
                r={expanded ? 3.5 : 3}
                style={{ fill: cropMeta.color }}
              />
              <text
                x={cx + (expanded ? 4 : 3.5)}
                y={plotBottom + (expanded ? 39 : 35.5)}
                textAnchor="middle"
                className={`fill-light-on-surface dark:fill-dark-on-surface font-medium ${
                  expanded ? 'text-[12px]' : 'text-[10.5px]'
                }`}
              >
                {c.crop}
              </text>
            </g>
          );
        })}

        {/* Bottom X-axis title */}
        <text
          x={(plotLeft + plotRight) / 2}
          y={vh - (expanded ? 12 : 10)}
          textAnchor="middle"
          className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-medium text-[10px]"
        >
          {expanded
            ? 'Crop (Comparing Revenue, Cost & Net Profit in ₹ Cr)'
            : 'Crop · R = Revenue · C = Cost · P = Net Profit (₹ Cr)'}
        </text>
      </svg>
    </div>
  );
};

export const CostBreakdownDonut: React.FC<ChartProps> = ({
  metrics,
  onTooltip,
  onLeave,
  expanded = false,
}) => {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
      <div className="flex items-center justify-center">
        <svg
          viewBox="0 0 200 200"
          className={expanded ? 'w-64 h-64' : 'w-44 h-44'}
          role="img"
          aria-label="Cost breakdown donut chart"
        >
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="24"
            className="text-light-surface-container dark:text-dark-surface-container"
          />
          {metrics.totalCost > 0 &&
            COST_CATEGORIES.map((cat) => {
              const dash = cat.share * circumference;
              const offset = cumulativeOffset;
              cumulativeOffset += dash;
              const amt = metrics.totalCost * cat.share;
              return (
                <circle
                  key={cat.name}
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke={cat.color}
                  strokeWidth="24"
                  strokeDasharray={`${dash.toFixed(2)} ${circumference.toFixed(2)}`}
                  strokeDashoffset={`-${offset.toFixed(2)}`}
                  transform="rotate(-90 100 100)"
                  className="transition-all duration-200 hover:opacity-85 cursor-pointer"
                  onMouseMove={(e) =>
                    onTooltip(
                      `${cat.name} (${Math.round(cat.share * 100)}%)`,
                      formatCr(amt),
                      cat.color,
                      e,
                    )
                  }
                  onMouseLeave={onLeave}
                />
              );
            })}
          <text
            x="100"
            y="95"
            textAnchor="middle"
            className="fill-light-on-surface dark:fill-dark-on-surface font-headline text-lg font-bold tabular-nums"
          >
            {metrics.totalCost > 0 ? '100%' : '0%'}
          </text>
          <text
            x="100"
            y="115"
            textAnchor="middle"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[11px] tabular-nums"
          >
            {formatCr(metrics.totalCost)}
          </text>
        </svg>
      </div>

      <div className="flex flex-col gap-3">
        {COST_CATEGORIES.map((cat) => {
          const amt = metrics.totalCost * cat.share;
          return (
            <div
              key={cat.name}
              className="flex items-center justify-between gap-2 py-1 px-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors cursor-default"
              onMouseMove={(e) =>
                onTooltip(
                  `${cat.name} Share`,
                  `${Math.round(cat.share * 100)}% · ${formatCr(amt)}`,
                  cat.color,
                  e,
                )
              }
              onMouseLeave={onLeave}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-sm text-light-on-surface dark:text-dark-on-surface truncate">
                  {cat.name}
                </span>
              </div>
              <span className="text-xs font-medium font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                {Math.round(cat.share * 100)}% · {formatCr(amt)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SeasonDualLineChart: React.FC<ChartProps> = ({
  metrics,
  onTooltip,
  onLeave,
  expanded = false,
}) => {
  const seasonData = ALL_SEASONS.map((s) => {
    const d = metrics.bySeason[s];
    const acres = haToAcres(d.area);
    return {
      season: s,
      profitCr: d.profit / 1e7,
      yieldTAc: acres > 0 ? d.tonnes / acres : 0,
    };
  });

  const maxProfCr = Math.max(10, ...seasonData.map((d) => Math.max(0, d.profitCr)));
  const maxYield = Math.max(2, ...seasonData.map((d) => d.yieldTAc));
  const xs = [104, 224, 344];
  const topY = 26;
  const botY = 136;
  const midY = (topY + botY) / 2;

  const profPts = seasonData.map((d, i) => ({
    x: xs[i],
    y: botY - (Math.max(0, d.profitCr) / maxProfCr) * (botY - topY),
    val: `${d.profitCr.toFixed(0)} Cr`,
    rawVal: formatCr(d.profitCr * 1e7),
    label: d.season,
  }));

  const yldPts = seasonData.map((d, i) => ({
    x: xs[i],
    y: botY - (d.yieldTAc / maxYield) * (botY - topY),
    val: `${d.yieldTAc.toFixed(1)} t/ac`,
    label: d.season,
  }));

  const profPoly = profPts.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');
  const yldPoly = yldPts.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex-1 flex items-center">
      <svg
        viewBox="0 0 448 194"
        className={`w-full ${expanded ? 'h-72' : 'h-52'}`}
        role="img"
        aria-label="Profit and productivity by season"
      >
        {/* Left Y-axis title */}
        <text
          x="13"
          y={midY}
          textAnchor="middle"
          transform={`rotate(-90 13 ${midY})`}
          className="fill-brand-green dark:fill-dark-primary font-medium text-[9.5px]"
        >
          Net Profit (₹ Cr)
        </text>
        {/* Right Y-axis title */}
        <text
          x="435"
          y={midY}
          textAnchor="middle"
          transform={`rotate(90 435 ${midY})`}
          className="fill-crop-wheat font-medium text-[9.5px]"
        >
          Yield (t/ac)
        </text>

        <line
          x1="64"
          y1={botY}
          x2="384"
          y2={botY}
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <line
          x1="64"
          y1={midY}
          x2="384"
          y2={midY}
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <line
          x1="64"
          y1={topY}
          x2="384"
          y2={topY}
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text
          x="56"
          y={topY + 4}
          textAnchor="end"
          className="fill-brand-green dark:fill-dark-primary font-mono text-[10px] tabular-nums"
        >
          ₹{Math.round(maxProfCr)}
        </text>
        <text
          x="56"
          y={midY + 4}
          textAnchor="end"
          className="fill-brand-green/80 dark:fill-dark-primary/80 font-mono text-[10px] tabular-nums"
        >
          ₹{Math.round(maxProfCr / 2)}
        </text>
        <text
          x="56"
          y={botY + 3}
          textAnchor="end"
          className="fill-brand-green dark:fill-dark-primary font-mono text-[10px] tabular-nums"
        >
          ₹0
        </text>
        <text
          x="392"
          y={topY + 4}
          textAnchor="start"
          className="fill-crop-wheat font-mono text-[10px] tabular-nums"
        >
          {maxYield.toFixed(0)}
        </text>
        <text
          x="392"
          y={midY + 4}
          textAnchor="start"
          className="fill-crop-wheat/80 font-mono text-[10px] tabular-nums"
        >
          {(maxYield / 2).toFixed(1)}
        </text>
        <text
          x="392"
          y={botY + 3}
          textAnchor="start"
          className="fill-crop-wheat font-mono text-[10px] tabular-nums"
        >
          0
        </text>

        <polyline fill="none" stroke="#1B5E20" strokeWidth="2.5" points={profPoly} className="dark:stroke-[#91D78A]" />
        <polyline
          fill="none"
          stroke="#E0A526"
          strokeWidth="2.5"
          strokeDasharray="5 3"
          points={yldPoly}
        />

        {profPts.map((p) => (
          <g key={`prof-${p.label}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r="6"
              fill="#1B5E20"
              className="dark:fill-[#91D78A] cursor-pointer transition-transform hover:scale-125"
              style={{ transformOrigin: `${p.x}px ${p.y}px` }}
              onMouseMove={(e) => onTooltip(`${p.label} Net Profit`, p.rawVal, '#1B5E20', e)}
              onMouseLeave={onLeave}
            />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              className="fill-light-on-surface dark:fill-dark-on-surface font-mono text-[10px] font-medium tabular-nums"
            >
              ₹{p.val}
            </text>
          </g>
        ))}

        {yldPts.map((p) => (
          <g key={`yld-${p.label}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5.5"
              fill="#E0A526"
              className="cursor-pointer transition-transform hover:scale-125"
              style={{ transformOrigin: `${p.x}px ${p.y}px` }}
              onMouseMove={(e) => onTooltip(`${p.label} Productivity`, p.val, '#E0A526', e)}
              onMouseLeave={onLeave}
            />
            <text
              x={p.x}
              y={p.y + 16}
              textAnchor="middle"
              className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px] tabular-nums"
            >
              {p.val}
            </text>
          </g>
        ))}

        {profPts.map((p) => (
          <text
            key={`lbl-${p.label}`}
            x={p.x}
            y="162"
            textAnchor="middle"
            className="fill-light-on-surface dark:fill-dark-on-surface font-medium text-[11px]"
          >
            {p.label}
          </text>
        ))}

        {/* Bottom X-axis title */}
        <text
          x="224"
          y="182"
          textAnchor="middle"
          className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-medium text-[10px]"
        >
          Cropping Season
        </text>
      </svg>
    </div>
  );
};

export const RoiHeatmapChart: React.FC<ChartProps> = ({
  metrics,
  onTooltip,
  onLeave,
  expanded = false,
}) => {
  return (
    <div className="overflow-x-auto flex-1">
      <table className="w-full border-collapse text-center">
        <thead>
          <tr>
            <th className="py-2 px-2 text-left text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Crop
            </th>
            {ALL_REGIONS.map((r) => (
              <th
                key={r}
                className="py-2 px-2 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {r}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {ALL_CROPS.map((crop) => {
            const cropMeta = CROPS[crop];
            return (
              <tr key={crop}>
                <td className="py-1.5 px-2 text-left text-xs font-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${cropMeta.bgClass}`} />
                    {crop}
                  </span>
                </td>
                {ALL_REGIONS.map((region) => {
                  const cell = metrics.byCropRegion[crop][region];
                  if (!cell || cell.farms === 0 || cell.cost <= 0) {
                    return (
                      <td key={region} className="p-1">
                        <span className="block py-1.5 px-1 rounded text-xs font-mono tabular-nums bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/60">
                          —
                        </span>
                      </td>
                    );
                  }
                  const roi = (cell.profit / cell.cost) * 100;
                  const cellClass =
                    roi >= 450
                      ? 'bg-light-positive-container dark:bg-dark-positive-container text-light-on-positive-container dark:text-dark-on-positive-container'
                      : roi >= 350
                        ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';
                  const dotColor = roi >= 450 ? '#2E7D32' : roi >= 350 ? '#7CB342' : '#F9A825';

                  return (
                    <td key={region} className="p-1">
                      <span
                        className={`block ${expanded ? 'py-3 px-2 text-sm' : 'py-1.5 px-1 text-xs'} rounded font-medium font-mono tabular-nums cursor-pointer transition-transform hover:scale-[1.03] ${cellClass}`}
                        onMouseMove={(e) =>
                          onTooltip(
                            `${crop} · ${region}`,
                            `${Math.round(roi)}% ROI · ${formatCr(cell.profit)} profit`,
                            dotColor,
                            e,
                          )
                        }
                        onMouseLeave={onLeave}
                      >
                        {Math.round(roi)}%
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
