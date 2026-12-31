import React from 'react';
import { Bug, Droplets, FlaskConical, Sprout, Users } from 'lucide-react';
import {
  COST_CATEGORIES,
  ComputedMetrics,
  formatCr,
} from '../data/portfolioData';
import { TooltipHandler } from '../types';
import {
  CostPerHectareStackedChart,
  CostWaterfallChart,
  FarmerProfitBoxPlot,
} from './CostCharts';

const CATEGORY_ICONS = {
  fertilizer: FlaskConical,
  labor: Users,
  seed: Sprout,
  pesticide: Bug,
  irrigation: Droplets,
};

interface CostsPanelProps {
  metrics: ComputedMetrics;
  pricePct: number;
  yieldPct: number;
  costPct: number;
  areaPct: number;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}

export const CostsPanel: React.FC<CostsPanelProps> = ({
  metrics,
  pricePct,
  yieldPct,
  costPct,
  areaPct,
  onTooltip,
  onLeave,
}) => {
  return (
    <div role="tabpanel" id="panel-costs" aria-labelledby="tab-costs" className="flex flex-col gap-6">
      {/* 5 Input Cost Heads */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header>
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Production Expense Breakdown
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Live input cost distribution across Fertilizer, Labor, Seed, Pesticide, and Irrigation
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {COST_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.iconKey];
            const amt = metrics.totalCost * cat.share;
            return (
              <div
                key={cat.name}
                className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {Math.round(cat.share * 100)}%
                  </span>
                </div>
                <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {cat.name}
                </span>
                <span className="font-headline text-lg font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {formatCr(amt)}
                </span>
              </div>
            );
          })}
        </div>
      </article>

      {/* Waterfall Chart */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header>
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Revenue to Net Profit Waterfall
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Bridge from gross revenue through each input cost head to net profit (₹ Cr)
          </p>
        </header>
        <CostWaterfallChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} />
      </article>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Stacked Bar */}
        <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Cost per Hectare by Crop
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Stacked input expense per hectare (₹/ha) across all 5 cost heads
            </p>
          </header>
          <CostPerHectareStackedChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} />
        </article>

        {/* Box Plot */}
        <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Profit Distribution by Farmer Type
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Min, Q1, Median, Q3, and Max net profit per farm (₹ Lakhs)
            </p>
          </header>
          <FarmerProfitBoxPlot
            metrics={metrics}
            pricePct={pricePct}
            yieldPct={yieldPct}
            costPct={costPct}
            areaPct={areaPct}
            onTooltip={onTooltip}
            onLeave={onLeave}
          />
        </article>
      </div>
    </div>
  );
};
