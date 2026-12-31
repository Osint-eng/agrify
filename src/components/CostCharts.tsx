import React from 'react';
import {
  ALL_CROPS,
  ALL_FARMERS,
  COST_CATEGORIES,
  ComputedMetrics,
  formatCr,
  haToAcres,
} from '../data/portfolioData';
import { TooltipHandler } from '../types';

interface CostChartProps {
  metrics: ComputedMetrics;
  pricePct: number;
  yieldPct: number;
  costPct: number;
  areaPct: number;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}

export const CostWaterfallChart: React.FC<{
  metrics: ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}> = ({ metrics, onTooltip, onLeave }) => {
  const revCr = metrics.totalRevenue / 1e7;
  const maxWf = Math.max(revCr, 1);

  const steps: Array<{
    label: string;
    val: number;
    start: number;
    end: number;
    colorClass: string;
    hex: string;
  }> = [
    {
      label: 'Gross Revenue',
      val: revCr,
      start: 0,
      end: revCr,
      colorClass: 'bg-brand-green',
      hex: '#1B5E20',
    },
  ];

  let running = revCr;
  for (const cat of COST_CATEGORIES) {
    const cCr = (metrics.totalCost * cat.share) / 1e7;
    steps.push({
      label: `− ${cat.name}`,
      val: -cCr,
      start: Math.max(0, running - cCr),
      end: running,
      colorClass: 'bg-delta-negative',
      hex: '#C62828',
    });
    running -= cCr;
  }

  steps.push({
    label: 'Net Profit',
    val: metrics.totalProfit / 1e7,
    start: 0,
    end: Math.max(0, metrics.totalProfit / 1e7),
    colorClass: 'bg-accent-lime',
    hex: '#7CB342',
  });

  return (
    <div className="overflow-x-auto">
      <div className="grid grid-cols-7 gap-3 items-end min-w-[620px] pt-4">
        {steps.map((s) => {
          const botPx = Math.round((s.start / maxWf) * 145);
          const hPx = Math.max(6, Math.round(((s.end - s.start) / maxWf) * 145));
          return (
            <div key={s.label} className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-medium font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                {s.val >= 0 ? '' : '−'}₹{Math.abs(s.val).toFixed(1)}
              </span>
              <div className="h-[155px] w-full flex items-end justify-center relative border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div
                  className={`w-11 rounded ${s.colorClass} transition-all duration-200 hover:brightness-110 cursor-pointer`}
                  style={{ marginBottom: `${botPx}px`, height: `${hPx}px` }}
                  onMouseMove={(e) =>
                    onTooltip(
                      s.label,
                      `${s.val < 0 ? '−' : ''}${formatCr(Math.abs(s.val) * 1e7)}`,
                      s.hex,
                      e,
                    )
                  }
                  onMouseLeave={onLeave}
                />
              </div>
              <span className="text-xs text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CostPerHectareStackedChart: React.FC<{
  metrics: ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}> = ({ metrics, onTooltip, onLeave }) => {
  const cropList = ALL_CROPS.map((k) => metrics.byCrop[k]).filter((c) => c.farms > 0);
  const maxCostAc = Math.max(
    1,
    ...cropList.map((c) => {
      const acres = haToAcres(c.area);
      return acres > 0 ? c.cost / acres : 0;
    }),
  );

  if (cropList.length === 0) {
    return (
      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-6">
        No crops match active filters.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {cropList.map((c) => {
        const acres = haToAcres(c.area);
        const costAc = acres > 0 ? c.cost / acres : 0;
        const totalW = Math.max(10, Math.round((costAc / maxCostAc) * 100));
        return (
          <div key={c.crop} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                {c.crop}
              </span>
              <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ₹{Math.round(costAc).toLocaleString('en-IN')}/ac
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden flex">
              {COST_CATEGORIES.map((cat) => {
                const segW = totalW * cat.share;
                const segCostAc = costAc * cat.share;
                return (
                  <div
                    key={cat.name}
                    className="h-full transition-all duration-200 hover:brightness-110 cursor-pointer"
                    style={{ width: `${segW.toFixed(1)}%`, backgroundColor: cat.color }}
                    onMouseMove={(e) =>
                      onTooltip(
                        `${c.crop} · ${cat.name}`,
                        `₹${Math.round(segCostAc).toLocaleString('en-IN')}/ac (${Math.round(cat.share * 100)}%)`,
                        cat.color,
                        e,
                      )
                    }
                    onMouseLeave={onLeave}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-3 pt-2 mt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
        {COST_CATEGORIES.map((cat) => (
          <span
            key={cat.name}
            className="inline-flex items-center gap-1.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
            {cat.name}
          </span>
        ))}
      </div>
    </div>
  );
};

export const FarmerProfitBoxPlot: React.FC<CostChartProps> = ({
  metrics,
  pricePct,
  yieldPct,
  costPct,
  areaPct,
  onTooltip,
  onLeave,
}) => {
  const aM = 1 + areaPct / 100;
  const yM = 1 + yieldPct / 100;
  const pM = 1 + pricePct / 100;
  const cM = 1 + costPct / 100;

  const farmerStats = ALL_FARMERS.map((ft) => {
    const rows = metrics.filtered.filter((c) => c.farmer === ft);
    const vals = rows
      .map((c) => {
        const prof = c.revenue * aM * yM * pM - c.cost * aM * cM;
        return c.farms > 0 ? prof / c.farms / 1e5 : 0; // ₹ Lakhs per farm
      })
      .sort((a, b) => a - b);

    if (vals.length === 0) {
      return { type: ft, min: 0, q1: 0, med: 0, q3: 0, max: 0, empty: true };
    }
    return {
      type: ft,
      min: vals[0],
      q1: vals[Math.floor(vals.length * 0.25)],
      med: vals[Math.floor(vals.length * 0.5)],
      q3: vals[Math.floor(vals.length * 0.75)],
      max: vals[vals.length - 1],
      empty: false,
    };
  });

  const maxBox = Math.max(1, ...farmerStats.map((s) => s.max));

  return (
    <div className="flex-1 flex flex-col justify-center gap-6">
      {farmerStats.map((s) => {
        const minP = Math.max(0, (s.min / maxBox) * 100);
        const q1P = Math.max(0, (s.q1 / maxBox) * 100);
        const medP = Math.max(0, (s.med / maxBox) * 100);
        const q3P = Math.min(100, Math.max(q1P + 4, (s.q3 / maxBox) * 100));
        const maxP = Math.min(100, Math.max(q3P, (s.max / maxBox) * 100));

        return (
          <div
            key={s.type}
            className="flex flex-col gap-1.5 cursor-default"
            onMouseMove={(e) => {
              if (!s.empty) {
                onTooltip(
                  `${s.type} Farms Distribution`,
                  `Median ₹${s.med.toFixed(1)}L · Q1–Q3 ₹${s.q1.toFixed(1)}–₹${s.q3.toFixed(1)}L`,
                  '#1B5E20',
                  e,
                );
              }
            }}
            onMouseLeave={onLeave}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                {s.type} Farms
              </span>
              <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {s.empty
                  ? 'No active cohorts'
                  : `Median ₹${s.med.toFixed(1)}L · Range ₹${s.min.toFixed(1)}L–₹${s.max.toFixed(1)}L`}
              </span>
            </div>
            <div className="relative h-7 bg-light-surface-container dark:bg-dark-surface-container rounded flex items-center">
              {!s.empty && (
                <>
                  <div
                    className="absolute h-0.5 bg-light-on-surface-variant dark:bg-dark-on-surface-variant"
                    style={{ left: `${minP.toFixed(1)}%`, width: `${(maxP - minP).toFixed(1)}%` }}
                  />
                  <div
                    className="absolute h-4 rounded bg-light-primary-container dark:bg-dark-primary-container border border-brand-green dark:border-dark-primary transition-all duration-200"
                    style={{ left: `${q1P.toFixed(1)}%`, width: `${(q3P - q1P).toFixed(1)}%` }}
                  />
                  <div
                    className="absolute h-5 w-1 bg-brand-green dark:bg-dark-primary rounded transition-all duration-200"
                    style={{ left: `${medP.toFixed(1)}%` }}
                  />
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
