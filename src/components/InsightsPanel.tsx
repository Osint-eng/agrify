import React, { useState } from 'react';
import {
  AlertTriangle,
  Lightbulb,
  PiggyBank,
  Scale,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import {
  ALL_CROPS,
  COST_CATEGORIES,
  ComputedMetrics,
  formatCr,
  haToAcres,
} from '../data/portfolioData';
import { InsightType } from '../types';

const FILTER_TYPES: InsightType[] = ['All', 'Profit', 'Cost', 'Risk', 'Opportunity'];

interface InsightsPanelProps {
  metrics: ComputedMetrics;
  baseMetrics: ComputedMetrics;
  scenarioAMetrics: ComputedMetrics;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  metrics,
  baseMetrics,
  scenarioAMetrics,
}) => {
  const [filterType, setFilterType] = useState<InsightType>('All');

  const cropList = ALL_CROPS.map((k) => metrics.byCrop[k]).filter((c) => c.farms > 0);
  const sortedByRoi = [...cropList].sort((a, b) => {
    const ra = a.cost > 0 ? a.profit / a.cost : 0;
    const rb = b.cost > 0 ? b.profit / b.cost : 0;
    return rb - ra;
  });

  const topCrop = sortedByRoi[0];
  const lowCrop = sortedByRoi[sortedByRoi.length - 1];
  const wheatCrop = metrics.byCrop.Wheat;
  const sugarCrop = metrics.byCrop.Sugarcane;
  const wheatRoi = wheatCrop && wheatCrop.cost > 0 ? Math.round((wheatCrop.profit / wheatCrop.cost) * 100) : 190;
  const sugarRoi = sugarCrop && sugarCrop.cost > 0 ? Math.round((sugarCrop.profit / sugarCrop.cost) * 100) : 800;
  const largestCost = COST_CATEGORIES[0];
  const tenPctSave = metrics.totalCost * largestCost.share * 0.1;
  const shiftGain =
    wheatCrop && sugarCrop && wheatCrop.area > 0 && sugarCrop.area > 0
      ? wheatCrop.area * 0.1 * (sugarCrop.profit / sugarCrop.area - wheatCrop.profit / wheatCrop.area)
      : 142000000;

  const cards: Array<{
    id: string;
    type: Exclude<InsightType, 'All'>;
    tone: 'positive' | 'warning';
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    body: string;
    extra?: React.ReactNode;
  }> = [
    {
      id: 'best-crop',
      type: 'Profit',
      tone: 'positive',
      icon: Trophy,
      title: `Best performer: ${topCrop ? topCrop.crop : 'Sugarcane'} leads ROI (${topCrop && topCrop.cost > 0 ? Math.round((topCrop.profit / topCrop.cost) * 100) : sugarRoi}%)`,
      body: `Delivers the highest return on input spend across active cohorts, generating ${formatCr(topCrop ? topCrop.profit : 0)} net profit.`,
    },
    {
      id: 'low-roi',
      type: 'Risk',
      tone: 'warning',
      icon: AlertTriangle,
      title: `Warning: ${lowCrop ? lowCrop.crop : 'Wheat'} has the lowest ROI (${lowCrop && lowCrop.cost > 0 ? Math.round((lowCrop.profit / lowCrop.cost) * 100) : wheatRoi}%)`,
      body: 'Lower margin cushion makes this crop more vulnerable to input inflation or mandi price dips.',
    },
    {
      id: 'cost-saving',
      type: 'Cost',
      tone: 'positive',
      icon: PiggyBank,
      title: `Cost saving: ${largestCost.name} is the largest cost head`,
      body: `Accounts for ${Math.round(largestCost.share * 100)}% of total spend. A 10% efficiency cut saves ${formatCr(tenPctSave)} directly.`,
    },
    {
      id: 'scenario-risk',
      type: 'Risk',
      tone: 'warning',
      icon: ShieldAlert,
      title: `Risk: ${scenarioAMetrics.lossFarms.toLocaleString('en-IN')} farms loss-making under Scenario A`,
      body: `Current baseline has ${baseMetrics.lossFarms.toLocaleString('en-IN')} loss-making farms; stress-testing Scenario A highlights downside exposure.`,
    },
    {
      id: 'shift-opp',
      type: 'Opportunity',
      tone: 'positive',
      icon: Lightbulb,
      title: 'Recommendation: Shift 10% Wheat area to Sugarcane',
      body: `Reallocating 10% of Wheat acreage adds ${formatCr(Math.max(0, shiftGain))} net profit.`,
      extra: (
        <div className="mt-2 flex flex-col gap-1.5">
          <div className="flex justify-between text-xs font-mono tabular-nums">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Before: {formatCr(metrics.totalProfit)}
            </span>
            <span className="text-light-positive dark:text-dark-positive font-medium">
              After: {formatCr(metrics.totalProfit + Math.max(0, shiftGain))}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden flex">
            <div className="h-full bg-light-on-surface-variant/40 dark:bg-dark-on-surface-variant/40" style={{ width: '82%' }} />
            <div className="h-full bg-brand-green dark:bg-dark-primary" style={{ width: '18%' }} />
          </div>
        </div>
      ),
    },
    {
      id: 'breakeven',
      type: 'Profit',
      tone: 'positive',
      icon: Scale,
      title: 'Break-even price & yield safety margin',
      body: 'Per-crop break-even thresholds vs current market realization:',
      extra: (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-1.5 px-2 text-xs font-medium">Crop</th>
                <th className="py-1.5 px-2 text-xs font-medium text-right">BE Price</th>
                <th className="py-1.5 px-2 text-xs font-medium text-right">BE Yield</th>
                <th className="py-1.5 px-2 text-xs font-medium">Safety</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {cropList.map((c) => {
                const bePrice = c.tonnes > 0 ? c.cost / c.tonnes : 0;
                const actPrice = c.tonnes > 0 ? c.revenue / c.tonnes : 1;
                const acres = haToAcres(c.area);
                const beYield = acres > 0 && actPrice > 0 ? c.cost / acres / actPrice : 0;
                const safety = c.revenue > 0 ? ((c.revenue - c.cost) / c.revenue) * 100 : 0;
                return (
                  <tr key={c.crop}>
                    <td className="py-1.5 px-2 text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                      {c.crop}
                    </td>
                    <td className="py-1.5 px-2 text-xs font-mono tabular-nums text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      ₹{Math.round(bePrice).toLocaleString('en-IN')}/t
                    </td>
                    <td className="py-1.5 px-2 text-xs font-mono tabular-nums text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {beYield.toFixed(1)} t/ac
                    </td>
                    <td className="py-1.5 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                          <div
                            className="h-full bg-brand-green dark:bg-dark-primary rounded-full"
                            style={{ width: `${Math.max(0, Math.min(100, safety)).toFixed(0)}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {safety.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ),
    },
  ];

  const visibleCards = cards.filter((c) => filterType === 'All' || c.type === filterType);

  return (
    <div role="tabpanel" id="panel-insights" aria-labelledby="tab-insights" className="flex flex-col gap-6">
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Analyst Insights &amp; Recommendations
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Prioritized profit, cost, risk, and crop-shift opportunities across active farms
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter insight type">
            {FILTER_TYPES.map((type) => {
              const active = filterType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleCards.map((ins) => {
            const Icon = ins.icon;
            const badgeClass =
              ins.tone === 'positive'
                ? 'bg-light-positive-container dark:bg-dark-positive-container text-light-on-positive-container dark:text-dark-on-positive-container'
                : 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';

            return (
              <article
                key={ins.id}
                className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3"
              >
                <span className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${badgeClass}`}>
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {ins.title}
                    </span>
                    <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      {ins.type}
                    </span>
                  </div>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {ins.body}
                  </p>
                  {ins.extra}
                </div>
              </article>
            );
          })}
        </div>
      </article>
    </div>
  );
};
