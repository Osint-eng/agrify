import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ComputedMetrics } from '../data/portfolioData';
import { TooltipHandler } from '../types';
import { ExpandableChartId } from './OverviewPanel';
import {
  CostBreakdownDonut,
  RevenueCostProfitChart,
  RoiHeatmapChart,
  SeasonDualLineChart,
} from './OverviewCharts';

const CHART_META: Record<ExpandableChartId, { title: string; subtitle: string }> = {
  grouped: {
    title: 'Revenue vs Cost vs Profit by Crop',
    subtitle: 'Financial performance across active crops (₹ Cr)',
  },
  donut: {
    title: 'Cost Breakdown',
    subtitle: 'Seed, Fertilizer, Pesticide, Labor & Irrigation share',
  },
  season: {
    title: 'Profit & Productivity by Season',
    subtitle: 'Dual axis: Net Profit (₹ Cr) vs Avg Productivity (t/ac)',
  },
  heatmap: {
    title: 'ROI Heatmap by Crop & Region',
    subtitle: 'Return on investment (%) across 6 crops and 5 agro-climatic zones',
  },
};

export const ChartExpandModal: React.FC<{
  chartId: ExpandableChartId | null;
  metrics: ComputedMetrics;
  onClose: () => void;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}> = ({ chartId, metrics, onClose, onTooltip, onLeave }) => {
  useEffect(() => {
    if (!chartId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chartId, onClose]);

  if (!chartId) return null;
  const meta = CHART_META[chartId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      <div
        className="w-full max-w-4xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
              {meta.title}
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {meta.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expanded chart"
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="min-h-[300px] flex flex-col justify-center gap-4">
          {chartId === 'grouped' && (
            <>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#1B5E20] dark:bg-[#4CAF50]" />
                  Rev · Revenue (₹ Cr)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#C62828] dark:bg-[#EF5350]" />
                  Cost · Total Cost (₹ Cr)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#7CB342] dark:bg-[#9CCC65]" />
                  Prof · Net Profit (₹ Cr)
                </span>
              </div>
              <RevenueCostProfitChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} expanded />
            </>
          )}
          {chartId === 'donut' && (
            <CostBreakdownDonut metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} expanded />
          )}
          {chartId === 'season' && (
            <>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 bg-brand-green dark:bg-dark-primary inline-block" />
                  Net Profit (₹ Cr, left axis)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 bg-crop-wheat inline-block" />
                  Productivity (t/ac, right axis)
                </span>
              </div>
              <SeasonDualLineChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} expanded />
            </>
          )}
          {chartId === 'heatmap' && (
            <RoiHeatmapChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} expanded />
          )}
        </div>
      </div>
    </div>
  );
};
