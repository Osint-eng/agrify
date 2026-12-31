import React from 'react';
import {
  Activity,
  AlertTriangle,
  Banknote,
  Gauge,
  Info,
  Lightbulb,
  Maximize2,
  Receipt,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { KpiMetricKey, KpiTrendSeries } from '../data/monthlyTrends';
import {
  ALL_CROPS,
  ComputedMetrics,
  formatCr,
  haToAcres,
  yieldPerHaToAcre,
} from '../data/portfolioData';
import { PortfolioAlert } from '../lib/alertThresholds';
import { TooltipHandler } from '../types';
import { KpiSparkline, SparklinePolarity } from './KpiSparkline';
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
  trends: Record<KpiMetricKey, KpiTrendSeries>;
  alerts: PortfolioAlert[];
  darkMode?: boolean;
  loadingTrends?: boolean;
  onOpenSettings: () => void;
  onTooltip: TooltipHandler;
  onLeave: () => void;
  onViewAllInsights: () => void;
  onExpandChart: (id: ExpandableChartId) => void;
}

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  metrics,
  trends,
  alerts,
  darkMode = false,
  loadingTrends = false,
  onOpenSettings,
  onTooltip,
  onLeave,
  onViewAllInsights,
  onExpandChart,
}) => {
  const areaStr = `${Math.round(haToAcres(metrics.totalArea)).toLocaleString('en-IN')} ac`;
  const cropList = ALL_CROPS.map((k) => metrics.byCrop[k]).filter((c) => c.farms > 0);
  const sortedByRoi = [...cropList].sort((a, b) => {
    const ra = a.cost > 0 ? a.profit / a.cost : 0;
    const rb = b.cost > 0 ? b.profit / b.cost : 0;
    return rb - ra;
  });

  const topCrop = sortedByRoi[0];
  const lowCrop = sortedByRoi[sortedByRoi.length - 1];
  const marginAlertActive = alerts.some((a) => a.metric === 'margin');
  const costAlertActive = alerts.some((a) => a.metric === 'cost');

  return (
    <div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" className="flex flex-col gap-6">
      {/* Quiet portfolio context line (keeps secondary scale metrics accessible without card clutter) */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-0.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant -mb-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
          <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            {metrics.totalFarms.toLocaleString('en-IN')}
          </span>
          <span>farms</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            {areaStr}
          </span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            {(metrics.totalTonnes / 1e5).toFixed(1)} lakh t
          </span>
          <span>production</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums text-[11px]">
          <span>Margin {metrics.marginPct.toFixed(1)}%</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span>Cost/t ₹{Math.round(metrics.costPerTon).toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Compact threshold breach banner (quiet/hidden when all metrics are within limits) */}
      {alerts.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-light-error/30 dark:border-dark-error/35 bg-light-error-container/50 dark:bg-dark-error-container/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 -mb-2"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle
              className="w-4 h-4 mt-0.5 text-light-error dark:text-dark-error shrink-0"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs min-w-0">
              {alerts.map((alert, idx) => (
                <span key={alert.id} className="text-light-on-surface dark:text-dark-on-surface">
                  {idx > 0 && <span className="opacity-40 mr-2">·</span>}
                  <span className="font-semibold text-light-error dark:text-dark-error">
                    {alert.title}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="text-xs font-semibold text-light-error dark:text-dark-error underline hover:opacity-80 shrink-0"
          >
            Adjust thresholds
          </button>
        </div>
      )}

      {/* KPI Row: 5 core cards in one clean row on desktop */}
      <section aria-label="Key performance indicators" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
        {/* Hero Green Net Profit Card (slightly taller 40px sparkline) */}
        <HeroNetProfitCard
          value={formatCr(metrics.totalProfit)}
          trend={trends.profit}
          darkMode={darkMode}
          loading={loadingTrends}
          alertActive={marginAlertActive}
        />

        <KpiCard
          label="Total Revenue"
          value={formatCr(metrics.totalRevenue)}
          trend={trends.revenue}
          polarity="positive"
          darkMode={darkMode}
          loading={loadingTrends}
          icon={Banknote}
          iconColor="text-light-primary dark:text-dark-primary"
        />

        <KpiCard
          label="Total Cost"
          value={formatCr(metrics.totalCost)}
          trend={trends.cost}
          polarity="negative"
          darkMode={darkMode}
          loading={loadingTrends}
          alertActive={costAlertActive}
          icon={Receipt}
          iconColor="text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />

        <KpiCard
          label="ROI"
          value={`${Math.round(metrics.roiPct)}%`}
          trend={trends.roi}
          polarity="positive"
          darkMode={darkMode}
          loading={loadingTrends}
          icon={Activity}
          iconColor="text-light-positive dark:text-dark-positive"
        />

        <KpiCard
          label="Avg Productivity"
          value={`${yieldPerHaToAcre(metrics.avgYield).toFixed(1)} t/ac`}
          trend={trends.productivity}
          polarity="positive"
          darkMode={darkMode}
          loading={loadingTrends}
          icon={Gauge}
          iconColor="text-accent-lime"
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
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <LegendItem color="bg-[#1B5E20] dark:bg-[#4CAF50]" label="R · Revenue" />
              <LegendItem color="bg-[#C62828] dark:bg-[#EF5350]" label="C · Cost" />
              <LegendItem color="bg-[#7CB342] dark:bg-[#9CCC65]" label="P · Net Profit" />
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
          subtitle="Dual axis: Net Profit (₹ Cr) vs Avg Productivity (t/ac)"
          info="Dual-axis comparison of net profit (₹ Cr) and average yield (t/ac) across Kharif, Rabi, and Zaid"
          onExpand={() => onExpandChart('season')}
          legend={
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-3.5 h-0.5 bg-brand-green dark:bg-dark-primary inline-block" />
                Net Profit (₹ Cr, left)
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="w-3.5 h-0.5 bg-crop-wheat inline-block" />
                Productivity (t/ac, right)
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

function formatMomChip(trend: KpiTrendSeries): string {
  const arrow = trend.direction === 'up' ? '▲' : trend.direction === 'down' ? '▼' : '–';
  const mag = Math.abs(trend.momDelta).toFixed(1);
  const unit = trend.deltaUnit === 'pts' ? ' pts' : '%';
  return `${arrow} ${mag}${unit} vs last month`;
}

const HeroNetProfitCard: React.FC<{
  value: string;
  trend: KpiTrendSeries;
  darkMode: boolean;
  loading: boolean;
  alertActive?: boolean;
}> = ({ value, trend, darkMode, loading, alertActive = false }) => {
  const isFavorable = trend.direction === 'up';
  const isUnfavorable = trend.direction === 'down';
  const chipClass = isFavorable
    ? 'bg-white/15 text-[#D8F8D5]'
    : isUnfavorable
      ? 'bg-[#FF8A80]/20 text-[#FFD5D2]'
      : 'bg-white/12 text-white/85';

  return (
    <article
      className={`sm:col-span-2 lg:col-span-1 h-full min-w-0 rounded-xl bg-brand-green text-white border card-shadow flex flex-col gap-3 ${
        alertActive ? 'border-[#FFB4AC] ring-2 ring-[#FFB4AC]/55' : 'border-brand-green'
      }`}
    >
      <div className="px-3 pt-3.5 flex flex-col gap-1.5 min-w-0">
        <header className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-white/90 truncate">Net Profit</span>
          <TrendingUp className="w-[18px] h-[18px] text-white shrink-0" aria-hidden="true" />
        </header>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-headline text-2xl font-bold tabular-nums text-white leading-tight">
            {value}
          </span>
          {!loading && trend.points.length >= 2 && (
            <span className={`inline-flex items-center whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-medium font-mono tabular-nums ${chipClass}`}>
              {formatMomChip(trend)}
            </span>
          )}
        </div>
      </div>

      <KpiSparkline
        points={trend.points}
        polarity="positive"
        height={40}
        darkMode={darkMode}
        hero
        loading={loading}
        ariaLabel="Net Profit 12-month trend"
      />
    </article>
  );
};

const KpiCard: React.FC<{
  label: string;
  value: string;
  trend: KpiTrendSeries;
  polarity: SparklinePolarity;
  darkMode: boolean;
  loading: boolean;
  alertActive?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}> = ({ label, value, trend, polarity, darkMode, loading, alertActive = false, icon: Icon, iconColor }) => {
  const isNeutral = polarity === 'neutral' || trend.direction === 'flat';
  const isGood = polarity === 'positive' ? trend.direction === 'up' : trend.direction === 'down';

  const deltaClass = isNeutral
    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant'
    : isGood
      ? 'bg-light-positive-container/70 dark:bg-dark-positive-container/60 text-light-positive dark:text-dark-positive'
      : 'bg-light-error-container/70 dark:bg-dark-error-container/50 text-light-error dark:text-dark-error';

  return (
    <article
      className={`h-full min-w-0 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border card-shadow flex flex-col gap-3 ${
        alertActive
          ? 'border-light-error/70 dark:border-dark-error/70 ring-2 ring-light-error/25 dark:ring-dark-error/25'
          : 'border-light-outline-variant dark:border-dark-outline-variant'
      }`}
    >
      <div className="px-3 pt-3.5 flex flex-col gap-1.5 min-w-0">
        <header className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {label}
          </span>
          <Icon className={`w-[18px] h-[18px] shrink-0 ${iconColor}`} aria-hidden="true" />
        </header>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-headline text-2xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface leading-tight">
            {value}
          </span>
          {!loading && trend.points.length >= 2 && (
            <span className={`inline-flex items-center whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-medium font-mono tabular-nums ${deltaClass}`}>
              {formatMomChip(trend)}
            </span>
          )}
        </div>
      </div>

      <KpiSparkline
        points={trend.points}
        polarity={polarity}
        height={30}
        darkMode={darkMode}
        loading={loading}
        ariaLabel={`${label} 12-month trend`}
      />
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
