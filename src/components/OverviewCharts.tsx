import React from 'react';
import {
  ALL_CROPS,
  ALL_REGIONS,
  ALL_SEASONS,
  COST_CATEGORIES,
  CROPS,
  ComputedMetrics,
  formatCr,
} from '../data/portfolioData';
import { TooltipHandler } from '../types';

interface ChartProps {
  metrics: ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
  expanded?: boolean;
}

export const RevenueCostProfitChart: React.FC<ChartProps> = ({
  metrics,
  onTooltip,
  onLeave,
  expanded = false,
}) => {
  const cropList = ALL_CROPS.map((k) => metrics.byCrop[k]).filter((c) => c.farms > 0);
  const maxMetric = Math.max(
    1,
    ...cropList.map((c) => Math.max(c.revenue, c.cost, Math.abs(c.profit))),
  );
  const maxHeight = expanded ? 220 : 124;

  if (cropList.length === 0) {
    return (
      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-8 text-center">
        No crops match active filters.
      </p>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-end">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 items-end pt-4">
        {cropList.map((c) => {
          const revH = Math.max(6, Math.round((c.revenue / maxMetric) * maxHeight));
          const costH = Math.max(6, Math.round((c.cost / maxMetric) * maxHeight));
          const profH = Math.max(6, Math.round((Math.max(0, c.profit) / maxMetric) * maxHeight));
          const cropMeta = CROPS[c.crop];
          const barWidth = expanded ? 'w-5' : 'w-3.5';

          return (
            <div key={c.crop} className="flex flex-col items-center gap-1.5 group">
              <span className="text-xs font-medium font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {(c.revenue / 1e7).toFixed(0)} Cr
              </span>
              <div
                className="flex items-end gap-1"
                style={{ height: `${maxHeight + 6}px` }}
              >
                <div
                  className={`${barWidth} rounded-t bg-brand-green transition-all duration-200 hover:brightness-110 cursor-pointer`}
                  style={{ height: `${revH}px` }}
                  onMouseMove={(e) => onTooltip(`${c.crop} Revenue`, formatCr(c.revenue), '#1B5E20', e)}
                  onMouseLeave={onLeave}
                />
                <div
                  className={`${barWidth} rounded-t bg-delta-negative transition-all duration-200 hover:brightness-110 cursor-pointer`}
                  style={{ height: `${costH}px` }}
                  onMouseMove={(e) => onTooltip(`${c.crop} Cost`, formatCr(c.cost), '#C62828', e)}
                  onMouseLeave={onLeave}
                />
                <div
                  className={`${barWidth} rounded-t bg-accent-lime transition-all duration-200 hover:brightness-110 cursor-pointer`}
                  style={{ height: `${profH}px` }}
                  onMouseMove={(e) => onTooltip(`${c.crop} Net Profit`, formatCr(c.profit), '#7CB342', e)}
                  onMouseLeave={onLeave}
                />
              </div>
              <div className="flex items-center gap-1.5 pt-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 w-full justify-center">
                <span className={`w-2 h-2 rounded-full shrink-0 ${cropMeta.bgClass}`} />
                <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                  {c.crop}
                </span>
              </div>
            </div>
          );
        })}
      </div>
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
    return {
      season: s,
      profitCr: d.profit / 1e7,
      yieldTHa: d.area > 0 ? d.tonnes / d.area : 0,
    };
  });

  const maxProfCr = Math.max(10, ...seasonData.map((d) => Math.max(0, d.profitCr)));
  const maxYield = Math.max(5, ...seasonData.map((d) => d.yieldTHa));
  const xs = [72, 200, 328];
  const topY = 26;
  const botY = 136;

  const profPts = seasonData.map((d, i) => ({
    x: xs[i],
    y: botY - (Math.max(0, d.profitCr) / maxProfCr) * (botY - topY),
    val: `${d.profitCr.toFixed(0)} Cr`,
    rawVal: formatCr(d.profitCr * 1e7),
    label: d.season,
  }));

  const yldPts = seasonData.map((d, i) => ({
    x: xs[i],
    y: botY - (d.yieldTHa / maxYield) * (botY - topY),
    val: `${d.yieldTHa.toFixed(1)} t/ha`,
    label: d.season,
  }));

  const profPoly = profPts.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');
  const yldPoly = yldPts.map((p) => `${p.x},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex-1 flex items-center">
      <svg
        viewBox="0 0 400 175"
        className={`w-full ${expanded ? 'h-72' : 'h-48'}`}
        role="img"
        aria-label="Profit and productivity by season"
      >
        <line
          x1="44"
          y1={botY}
          x2="356"
          y2={botY}
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
        <line
          x1="44"
          y1={(topY + botY) / 2}
          x2="356"
          y2={(topY + botY) / 2}
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <line
          x1="44"
          y1={topY}
          x2="356"
          y2={topY}
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text
          x="36"
          y={topY + 4}
          textAnchor="end"
          className="fill-brand-green dark:fill-dark-primary font-mono text-[10px] tabular-nums"
        >
          ₹{Math.round(maxProfCr)}
        </text>
        <text
          x="36"
          y={botY + 3}
          textAnchor="end"
          className="fill-brand-green dark:fill-dark-primary font-mono text-[10px] tabular-nums"
        >
          ₹0
        </text>
        <text
          x="364"
          y={topY + 4}
          textAnchor="start"
          className="fill-crop-wheat font-mono text-[10px] tabular-nums"
        >
          {maxYield.toFixed(0)}
        </text>
        <text
          x="364"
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
            y="164"
            textAnchor="middle"
            className="fill-light-on-surface dark:fill-dark-on-surface font-medium text-[11px]"
          >
            {p.label}
          </text>
        ))}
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
