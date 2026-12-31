import { KpiMetricKey, KpiTrendSeries } from '../data/monthlyTrends';
import { ComputedMetrics, formatCr } from '../data/portfolioData';

export interface AlertThresholds {
  marginDropEnabled: boolean;
  /** Alert if Net Profit margin falls more than this many percentage points vs baseline or last month. */
  marginDropPts: number;
  /** Alert if Net Profit margin falls below this floor percentage. */
  minMarginFloorPct: number;
  costSpikeEnabled: boolean;
  /** Alert if Total Cost rises more than this percentage vs baseline or last month. */
  costSpikePct: number;
}

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  marginDropEnabled: true,
  marginDropPts: 3.0,
  minMarginFloorPct: 60,
  costSpikeEnabled: true,
  costSpikePct: 10,
};

export const THRESHOLD_LIMITS = {
  marginDropPts: { min: 0.5, max: 25, step: 0.5 },
  minMarginFloorPct: { min: 0, max: 95, step: 1 },
  costSpikePct: { min: 1, max: 50, step: 1 },
} as const;

export interface PortfolioAlert {
  id: string;
  metric: 'margin' | 'cost';
  severity: 'warning' | 'critical';
  title: string;
  detail: string;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeAlertThresholds(raw: Partial<AlertThresholds>): AlertThresholds {
  return {
    marginDropEnabled:
      typeof raw.marginDropEnabled === 'boolean'
        ? raw.marginDropEnabled
        : DEFAULT_ALERT_THRESHOLDS.marginDropEnabled,
    marginDropPts: clamp(
      typeof raw.marginDropPts === 'number'
        ? raw.marginDropPts
        : DEFAULT_ALERT_THRESHOLDS.marginDropPts,
      THRESHOLD_LIMITS.marginDropPts.min,
      THRESHOLD_LIMITS.marginDropPts.max,
    ),
    minMarginFloorPct: clamp(
      typeof raw.minMarginFloorPct === 'number'
        ? raw.minMarginFloorPct
        : DEFAULT_ALERT_THRESHOLDS.minMarginFloorPct,
      THRESHOLD_LIMITS.minMarginFloorPct.min,
      THRESHOLD_LIMITS.minMarginFloorPct.max,
    ),
    costSpikeEnabled:
      typeof raw.costSpikeEnabled === 'boolean'
        ? raw.costSpikeEnabled
        : DEFAULT_ALERT_THRESHOLDS.costSpikeEnabled,
    costSpikePct: clamp(
      typeof raw.costSpikePct === 'number'
        ? raw.costSpikePct
        : DEFAULT_ALERT_THRESHOLDS.costSpikePct,
      THRESHOLD_LIMITS.costSpikePct.min,
      THRESHOLD_LIMITS.costSpikePct.max,
    ),
  };
}

function storageKey(uid?: string): string {
  return `agrify_alert_thresholds_v1_${uid || 'default'}`;
}

export function loadAlertThresholds(uid?: string): AlertThresholds {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_ALERT_THRESHOLDS;
    const parsed = JSON.parse(raw) as Partial<AlertThresholds>;
    return sanitizeAlertThresholds(parsed);
  } catch {
    return DEFAULT_ALERT_THRESHOLDS;
  }
}

export function saveAlertThresholds(thresholds: AlertThresholds, uid?: string): AlertThresholds {
  const sanitized = sanitizeAlertThresholds(thresholds);
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors
  }
  return sanitized;
}

export interface AlertEvaluation {
  alerts: PortfolioAlert[];
  marginVsBasePts: number;
  marginMomPts: number;
  costVsBasePct: number;
  costMomPct: number;
}

export function evaluatePortfolioAlerts(
  metrics: ComputedMetrics,
  baseMetrics: ComputedMetrics,
  trends: Record<KpiMetricKey, KpiTrendSeries>,
  thresholds: AlertThresholds,
): AlertEvaluation {
  const marginVsBasePts = metrics.marginPct - baseMetrics.marginPct;
  const marginMomPts = trends.margin.points.length >= 2 ? trends.margin.momDelta : 0;

  const costVsBasePct =
    baseMetrics.totalCost > 0
      ? ((metrics.totalCost - baseMetrics.totalCost) / baseMetrics.totalCost) * 100
      : 0;
  const costMomPct = trends.cost.points.length >= 2 ? trends.cost.momDelta : 0;

  const alerts: PortfolioAlert[] = [];

  if (metrics.filtered.length === 0 || metrics.totalFarms <= 0) {
    return { alerts, marginVsBasePts, marginMomPts, costVsBasePct, costMomPct };
  }

  if (thresholds.marginDropEnabled) {
    // Minimum margin floor check
    if (metrics.marginPct < thresholds.minMarginFloorPct) {
      alerts.push({
        id: 'margin-floor',
        metric: 'margin',
        severity: 'critical',
        title: `Net Profit margin below ${thresholds.minMarginFloorPct.toFixed(0)}% floor`,
        detail: `Current margin is ${metrics.marginPct.toFixed(1)}% (${(
          thresholds.minMarginFloorPct - metrics.marginPct
        ).toFixed(1)} pts under your threshold).`,
      });
    } else if (marginVsBasePts <= -thresholds.marginDropPts) {
      alerts.push({
        id: 'margin-drop-base',
        metric: 'margin',
        severity: 'warning',
        title: `Net Profit margin dropped ${Math.abs(marginVsBasePts).toFixed(1)} pts vs baseline`,
        detail: `Exceeds your ${thresholds.marginDropPts.toFixed(1)} pts drop limit (${metrics.marginPct.toFixed(1)}% vs ${baseMetrics.marginPct.toFixed(1)}% base).`,
      });
    } else if (marginMomPts <= -thresholds.marginDropPts) {
      alerts.push({
        id: 'margin-drop-mom',
        metric: 'margin',
        severity: 'warning',
        title: `Net Profit margin dropped ${Math.abs(marginMomPts).toFixed(1)} pts vs last month`,
        detail: `Exceeds your ${thresholds.marginDropPts.toFixed(1)} pts drop limit.`,
      });
    }
  }

  if (thresholds.costSpikeEnabled) {
    if (costVsBasePct >= thresholds.costSpikePct) {
      alerts.push({
        id: 'cost-spike-base',
        metric: 'cost',
        severity: costVsBasePct >= thresholds.costSpikePct * 1.5 ? 'critical' : 'warning',
        title: `Total Cost spiked +${costVsBasePct.toFixed(1)}% vs baseline`,
        detail: `Currently ${formatCr(metrics.totalCost)} vs ${formatCr(baseMetrics.totalCost)} base (threshold: +${thresholds.costSpikePct.toFixed(0)}%).`,
      });
    } else if (costMomPct >= thresholds.costSpikePct) {
      alerts.push({
        id: 'cost-spike-mom',
        metric: 'cost',
        severity: 'warning',
        title: `Total Cost jumped +${costMomPct.toFixed(1)}% vs last month`,
        detail: `Exceeds your +${thresholds.costSpikePct.toFixed(0)}% spike threshold.`,
      });
    }
  }

  return { alerts, marginVsBasePts, marginMomPts, costVsBasePct, costMomPct };
}
