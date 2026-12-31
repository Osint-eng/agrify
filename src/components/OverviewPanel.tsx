import React from 'react';
import {
  AlertTriangle,
  Banknote,
  Gauge,
  Info,
  Lightbulb,
  Maximize2,
  Package,
  PieChart,
  Receipt,
  Scale,
  Square,
  Tractor,
  TrendingUp,
  Trophy,
  Activity,
} from 'lucide-react';
import {
  ALL_CROPS,
  ComputedMetrics,
  formatCr,
  formatPct,
} from '../data/portfolioData';
import { TooltipHandler } from '../types';
import {
  CostBreakdownDonut,
  RevenueCostProfitChart,
  RoiHeatmapChart,
  SeasonDualLineChart,
} from './OverviewCharts';

export type ExpandableChartId = 'grouped' | 'donut' | 'season' | 'heatmap';

interface OverviewPanelProps {
  baseMetrics: ComputedMetrics;
  metrics: ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
  onViewAllInsights: () => void;
  onExpandChart: (id: ExpandableChartId) => void;
}

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  baseMetrics,
  metrics,
  onTooltip,
  onLeave,
  onViewAllInsights,
  onExpandChart,
}) => {
  const areaStr = `${Math.round(metrics.totalArea).toLocaleString('en-IN')} ha`;
  const cropList = ALL_CROPS.map((k) => metrics.byCrop[k]).filter((c) => c.farms > 0);
  const sortedByRoi = [...cropList].sort((a, b) => {
    const ra = a.cost > 0 ? a.profit / a.cost : 0;
    const rb = b.cost > 0 ? b.profit / b.cost : 0;
    return rb - ra;
  });

  const topCrop = sortedByRoi[0];
  const lowCrop = sortedByRoi[sortedByRoi.length - 1];

  const farmsDelta = baseMetrics.totalFarms > 0 ? ((metrics.totalFarms - baseMetrics.totalFarms) / baseMetrics.totalFarms) * 100 : 0;
  const areaDelta = baseMetrics.totalArea > 0 ? ((metrics.totalArea - baseMetrics.totalArea) / baseMetrics.totalArea) * 100 : 0;
  const prodDelta = baseMetrics.totalTonnes > 0 ? ((metrics.totalTonnes - baseMetrics.totalTonnes) / baseMetrics.totalTonnes) * 100 : 0;
  const yieldDelta = baseMetrics.avgYield > 0 ? ((metrics.avgYield - baseMetrics.avgYield) / baseMetrics.avgYield) * 100 : 0;
  const costDelta = baseMetrics.totalCost > 0 ? ((metrics.totalCost - baseMetrics.totalCost) / baseMetrics.totalCost) * 100 : 0;
  const revDelta = baseMetrics.totalRevenue > 0 ? ((metrics.totalRevenue - baseMetrics.totalRevenue) / baseMetrics.totalRevenue) * 100 : 0;
  const profDelta = baseMetrics.totalProfit !== 0 ? ((metrics.totalProfit - baseMetrics.totalProfit) / Math.abs(baseMetrics.totalProfit)) * 100 : 0;
  const marginDiff = metrics.marginPct - baseMetrics.marginPct;
  const roiDiff = metrics.roiPct - baseMetrics.roiPct;
  const cptDelta = baseMetrics.costPerTon > 0 ? ((metrics.costPerTon - baseMetrics.costPerTon) / baseMetrics.costPerTon) * 100 : 0;

  return (
    <div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" className="flex flex-col gap-6">
      {/* KPI Row: 10 cards, 5 per row on desktop */}
      <section aria-label="Key performance indicators" className="grid grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
        <KpiCard
          label="Total Farms"
          value={metrics.totalFarms.toLocaleString('en-IN')}
          delta={farmsDelta}
          icon={Tractor}
          iconColor="text-light-primary dark:text-dark-primary"
        />
        <KpiCard
          label="Total Area"
          value={areaStr}
          delta={areaDelta}
          icon={Square}
          iconColor="text-light-primary dark:text-dark-primary"
        />
        <KpiCard
          label="Total Production"
          value={`${(metrics.totalTonnes / 1e5).toFixed(1)} lakh t`}
          delta={prodDelta}
          icon={Package}
          iconColor="text-accent-lime"
        />
        <KpiCard
          label="Avg Productivity"
          value={`${metrics.avgYield.toFixed(1)} t/ha`}
          delta={yieldDelta}
          icon={Gauge}
          iconColor="text-accent-lime"
        />
        <KpiCard
          label="Total Cost"
          value={formatCr(metrics.totalCost)}
          delta={costDelta}
          inversePositive
          icon={Receipt}
          iconColor="text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />
        <KpiCard
          label="Total Revenue"
          value={formatCr(metrics.totalRevenue)}
          delta={revDelta}
          icon={Banknote}
          iconColor="text-light-primary dark:text-dark-primary"
        />

        {/* Hero Green Net Profit Card */}
        <article className="h-full rounded-xl bg-brand-green text-white border border-brand-green p-4 card-shadow flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-white/90">Net Profit</span>
            <TrendingUp className="w-[18px] h-[18px] text-white" aria-hidden="true" />
          </header>
          <span className="font-headline text-2xl font-bold tabular-nums text-white truncate">
            {formatCr(metrics.totalProfit)}
          </span>
          <span className="text-xs font-medium font-mono tabular-nums text-white/90">
            {formatPct(profDelta, true)} vs base
          </span>
        </article>

        <KpiCard
          label="Profit Margin"
          value={`${metrics.marginPct.toFixed(1)}%`}
          delta={marginDiff}
          suffix=" pts"
          icon={PieChart}
          iconColor="text-light-positive dark:text-dark-positive"
        />
        <KpiCard
          label="ROI"
          value={`${Math.round(metrics.roiPct)}%`}
          delta={roiDiff}
          suffix=" pts"
          icon={Activity}
          iconColor="text-light-positive dark:text-dark-positive"
        />
        <KpiCard
          label="Cost per Ton"
          value={`₹${Math.round(metrics.costPerTon).toLocaleString('en-IN')}`}
          delta={cptDelta}
          inversePositive
          icon={Scale}
          iconColor="text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />
      </section>

      {/* Chart Grid (2 columns, 4 charts) */}
      <section aria-label="Analytical charts" className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <ChartCard
          title="Revenue vs Cost vs Profit by Crop"
          subtitle="Financial performance across active crops (₹ Cr)"
          info="Grouped comparison of gross revenue, production cost, and net profit in ₹ Cr"
          onExpand={() => onExpandChart('grouped')}
          legend={
            <div className="flex flex-wrap items-center gap-4">
              <LegendItem color="bg-brand-green" label="Revenue" />
              <LegendItem color="bg-delta-negative" label="Cost" />
              <LegendItem color="bg-accent-lime" label="Profit" />
            </div>
          }
        >
          <RevenueCostProfitChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} />
        </ChartCard>

        <ChartCard
          title="Cost Breakdown"
          subtitle="Seed, Fertilizer, Pesticide, Labor & Irrigation share"
          info="Share of total production expenditure across five input categories"
          onExpand={() => onExpandChart('donut')}
        >
          <CostBreakdownDonut metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} />
        </ChartCard>

        <ChartCard
          title="Profit & Productivity by Season"
          subtitle="Dual axis: Net Profit (₹ Cr) vs Avg Productivity (t/ha)"
          info="Dual-axis comparison of net profit (₹ Cr) and average yield (t/ha) across Kharif, Rabi, and Zaid"
          onExpand={() => onExpandChart('season')}
          legend={
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-3.5 h-0.5 bg-brand-green dark:bg-dark-primary inline-block" />
                Net Profit (₹ Cr, left)
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-3.5 h-0.5 bg-crop-wheat inline-block" />
                Productivity (t/ha, right)
              </span>
            </div>
          }
        >
          <SeasonDualLineChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} />
        </ChartCard>

        <ChartCard
          title="ROI Heatmap by Crop & Region"
          subtitle="Return on investment (%) · Green (high) to Yellow (moderate)"
          info="Return on investment (%) across 6 crops and 5 agro-climatic regions"
          onExpand={() => onExpandChart('heatmap')}
          legend={
            <div className="flex flex-wrap items-center gap-4">
              <LegendItem
                color="bg-light-positive-container dark:bg-dark-positive-container border border-light-outline-variant dark:border-dark-outline-variant"
                label="High ROI (>450%)"
              />
              <LegendItem
                color="bg-light-secondary-container dark:bg-dark-secondary-container border border-light-outline-variant dark:border-dark-outline-variant"
                label="Mid ROI (350–450%)"
              />
              <LegendItem
                color="bg-light-warning-container dark:bg-dark-warning-container border border-light-outline-variant dark:border-dark-outline-variant"
                label="Lower ROI (<350%)"
              />
            </div>
          }
        >
          <RoiHeatmapChart metrics={metrics} onTooltip={onTooltip} onLeave={onLeave} />
        </ChartCard>
      </section>

      {/* Bottom Strip: Key Insights Card */}
      <section
        aria-label="Key Insights"
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4"
      >
        <header className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Key Insights
          </h2>
          <button
            type="button"
            onClick={onViewAllInsights}
            className="text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
          >
            View all
          </button>
        </header>

        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topCrop && (
            <InsightStripItem
              tone="positive"
              icon={Trophy}
              title={`${topCrop.crop} delivers highest ROI (${topCrop.cost > 0 ? Math.round((topCrop.profit / topCrop.cost) * 100) : 0}%)`}
              body={`Generates ${formatCr(topCrop.profit)} net profit across ${topCrop.farms.toLocaleString('en-IN')} active farms.`}
            />
          )}
          {lowCrop && (
            <InsightStripItem
              tone="warning"
              icon={AlertTriangle}
              title={`${lowCrop.crop} faces highest cost exposure`}
              body={`${formatCr(lowCrop.cost)} in input expenses (${lowCrop.cost > 0 ? Math.round((lowCrop.profit / lowCrop.cost) * 100) : 0}% ROI); a 10% cost rise trims ${formatCr(lowCrop.cost * 0.1)}.`}
            />
          )}
          <InsightStripItem
            tone="positive"
            icon={Lightbulb}
            title="Price & yield lever upside"
            body={`A +5% market price lift across ${areaStr} adds ${formatCr(metrics.totalRevenue * 0.05)} directly to net profit.`}
          />
        </ul>
      </section>
    </div>
  );
};

const KpiCard: React.FC<{
  label: string;
  value: string;
  delta: number;
  inversePositive?: boolean;
  suffix?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}> = ({ label, value, delta, inversePositive = false, suffix = ' vs base', icon: Icon, iconColor }) => {
  const isNeutral = Math.abs(delta) < 0.05;
  const isGood = inversePositive ? delta <= 0 : delta >= 0;

  const deltaClass = isNeutral
    ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
    : isGood
      ? 'text-light-positive dark:text-dark-positive'
      : 'text-light-error dark:text-dark-error';

  const displayDelta = suffix === ' pts'
    ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)}${suffix}`
    : `${formatPct(delta, true)}${suffix}`;

  return (
    <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 card-shadow flex flex-col justify-between gap-2">
      <header className="flex items-center justify-between gap-1">
        <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
          {label}
        </span>
        <Icon className={`w-[18px] h-[18px] shrink-0 ${iconColor}`} aria-hidden="true" />
      </header>
      <span className="font-headline text-2xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface truncate">
        {value}
      </span>
      <span className={`text-xs font-medium font-mono tabular-nums ${deltaClass}`}>
        {displayDelta}
      </span>
    </article>
  );
};

const ChartCard: React.FC<{
  title: string;
  subtitle: string;
  info: string;
  legend?: React.ReactNode;
  onExpand: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, info, legend, onExpand, children }) => (
  <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
    <header className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
            {title}
          </h2>
          <span title={info} className="shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-help">
            <Info className="w-4 h-4" aria-label="Chart info" />
          </span>
        </div>
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          {subtitle}
        </p>
      </div>
      <button
        type="button"
        onClick={onExpand}
        aria-label={`Expand ${title}`}
        className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0"
      >
        <Maximize2 className="w-4 h-4" aria-hidden="true" />
      </button>
    </header>
    {legend}
    {children}
  </article>
);

const LegendItem: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
    <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${color}`} />
    {label}
  </span>
);

const InsightStripItem: React.FC<{
  tone: 'positive' | 'warning';
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}> = ({ tone, icon: Icon, title, body }) => {
  const badgeClass =
    tone === 'positive'
      ? 'bg-light-positive-container dark:bg-dark-positive-container text-light-on-positive-container dark:text-dark-on-positive-container'
      : 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';

  return (
    <li className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-start gap-3">
      <span className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${badgeClass}`}>
        <Icon className="w-4 h-4" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
          {title}
        </span>
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
          {body}
        </p>
      </div>
    </li>
  );
};
