import { ComputedMetrics, formatCr, haToAcres, yieldPerHaToAcre } from './portfolioData';

export type KpiMetricKey =
  | 'farms'
  | 'area'
  | 'production'
  | 'productivity'
  | 'cost'
  | 'revenue'
  | 'profit'
  | 'margin'
  | 'roi'
  | 'costPerTon';

export interface MonthlyTrendPoint {
  month: string; // e.g. "Aug 2026"
  value: number;
  formatted: string;
}

export interface KpiTrendSeries {
  points: MonthlyTrendPoint[];
  /** Month-over-month change (percentage for standard metrics, percentage points for margin/ROI). */
  momDelta: number;
  /** Whether the latest month moved up, down, or stayed flat vs previous month. */
  direction: 'up' | 'down' | 'flat';
  /** Format unit for the delta chip ('pct' -> "4.2%", 'pts' -> "1.4 pts"). */
  deltaUnit: 'pct' | 'pts';
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function getLast12MonthLabels(endDate = new Date()): string[] {
  const labels: string[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(endDate.getFullYear(), endDate.getMonth() - i, 1);
    labels.push(`${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`);
  }
  return labels;
}

// Seasonal Indian crop-cycle weighting curves indexed by calendar month (Jan = 0 .. Dec = 11).
// Derived weights modulate the active portfolio metrics proportionally so filtering by
// crop/region/season visibly reshapes the trailing 12-month trajectory.
const SEASON_ACTIVITY: Record<'Kharif' | 'Rabi' | 'Zaid', number[]> = {
  Kharif: [0.89, 0.87, 0.90, 0.92, 0.95, 1.01, 1.06, 1.09, 1.07, 1.03, 0.98, 1.00],
  Rabi: [1.05, 1.07, 1.04, 0.99, 0.93, 0.90, 0.89, 0.91, 0.94, 0.98, 1.01, 1.00],
  Zaid: [0.92, 0.94, 1.01, 1.08, 1.11, 1.05, 0.95, 0.92, 0.93, 0.95, 0.97, 1.00],
};

// Gentle structural baseline factors for acreage & active farms (near-flat / gradual growth)
const STRUCTURAL_FACTORS = [
  0.976, 0.979, 0.982, 0.985, 0.989, 0.992, 0.995, 0.997, 0.998, 1.0, 1.0, 1.0,
];

// Subtle input-cost pressure progression over trailing 12 months
const COST_INDEX_FACTORS = [
  0.935, 0.942, 0.956, 0.961, 0.954, 0.969, 0.982, 0.977, 0.991, 1.004, 1.021, 1.0,
];

// Subtle farm-gate price realization index over trailing 12 months
const PRICE_INDEX_FACTORS = [
  0.948, 0.955, 0.941, 0.962, 0.974, 0.968, 0.983, 0.991, 0.979, 0.988, 0.962, 1.0,
];

function computeSeasonalMixWeights(metrics: ComputedMetrics, endDate = new Date()): number[] {
  const kRev = Math.max(0, metrics.bySeason.Kharif.revenue);
  const rRev = Math.max(0, metrics.bySeason.Rabi.revenue);
  const zRev = Math.max(0, metrics.bySeason.Zaid.revenue);
  const total = kRev + rRev + zRev;

  const wk = total > 0 ? kRev / total : 0.45;
  const wr = total > 0 ? rRev / total : 0.35;
  const wz = total > 0 ? zRev / total : 0.2;

  const raw: number[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(endDate.getFullYear(), endDate.getMonth() - i, 1);
    const m = d.getMonth();
    const blended =
      wk * SEASON_ACTIVITY.Kharif[m] +
      wr * SEASON_ACTIVITY.Rabi[m] +
      wz * SEASON_ACTIVITY.Zaid[m];
    raw.push(blended);
  }

  // Normalize so the latest month lands cleanly on 1.0 (matches current KPI headline value)
  const latest = raw[raw.length - 1] || 1;
  return raw.map((v) => v / latest);
}

function buildSeries(
  labels: string[],
  values: number[],
  format: (v: number) => string,
  deltaUnit: 'pct' | 'pts',
): KpiTrendSeries {
  const points: MonthlyTrendPoint[] = labels.map((month, idx) => ({
    month,
    value: values[idx],
    formatted: format(values[idx]),
  }));

  if (points.length < 2) {
    return { points, momDelta: 0, direction: 'flat', deltaUnit };
  }

  const prev = points[points.length - 2].value;
  const curr = points[points.length - 1].value;

  const momDelta =
    deltaUnit === 'pts'
      ? curr - prev
      : Math.abs(prev) > 1e-9
        ? ((curr - prev) / Math.abs(prev)) * 100
        : 0;

  const direction: 'up' | 'down' | 'flat' =
    Math.abs(momDelta) < 0.05 ? 'flat' : momDelta > 0 ? 'up' : 'down';

  return { points, momDelta, direction, deltaUnit };
}

export function buildAllKpiTrends(
  metrics: ComputedMetrics,
  endDate = new Date(),
): Record<KpiMetricKey, KpiTrendSeries> {
  const labels = getLast12MonthLabels(endDate);
  const emptySeries = (deltaUnit: 'pct' | 'pts'): KpiTrendSeries => ({
    points: [],
    momDelta: 0,
    direction: 'flat',
    deltaUnit,
  });

  // If no active cohorts/records match, return empty histories so placeholder state shows
  if (metrics.filtered.length === 0 || metrics.totalFarms <= 0) {
    return {
      farms: emptySeries('pct'),
      area: emptySeries('pct'),
      production: emptySeries('pct'),
      productivity: emptySeries('pct'),
      cost: emptySeries('pct'),
      revenue: emptySeries('pct'),
      profit: emptySeries('pct'),
      margin: emptySeries('pts'),
      roi: emptySeries('pts'),
      costPerTon: emptySeries('pct'),
    };
  }

  const seasonFactor = computeSeasonalMixWeights(metrics, endDate);

  // Subtle deterministic shift derived from active crop mix so single-crop filters feel authentic
  const prodShift = labels.map((_, idx) => {
    const t = idx / 11;
    const ramp = 0.91 + 0.09 * t;
    const f = seasonFactor[idx] * 0.55 + ramp * 0.45;
    return idx === 11 ? 1 : f;
  });

  const farmsVals = STRUCTURAL_FACTORS.map((f, idx) =>
    idx === 11 ? metrics.totalFarms : Math.max(1, Math.round(metrics.totalFarms * f)),
  );
  const areaVals = STRUCTURAL_FACTORS.map((f, idx) =>
    idx === 11 ? metrics.totalArea : metrics.totalArea * (0.996 * f + 0.004 * seasonFactor[idx]),
  );
  const prodVals = prodShift.map((f, idx) =>
    idx === 11 ? metrics.totalTonnes : metrics.totalTonnes * f,
  );
  const yieldVals = prodVals.map((tonnes, idx) =>
    idx === 11 ? metrics.avgYield : areaVals[idx] > 0 ? tonnes / areaVals[idx] : 0,
  );
  const costVals = COST_INDEX_FACTORS.map((f, idx) =>
    idx === 11
      ? metrics.totalCost
      : metrics.totalCost * f * (0.985 + 0.015 * STRUCTURAL_FACTORS[idx]),
  );
  const revVals = prodShift.map((f, idx) =>
    idx === 11 ? metrics.totalRevenue : metrics.totalRevenue * f * PRICE_INDEX_FACTORS[idx],
  );
  const profitVals = revVals.map((rev, idx) =>
    idx === 11 ? metrics.totalProfit : rev - costVals[idx],
  );
  const marginVals = revVals.map((rev, idx) =>
    idx === 11 ? metrics.marginPct : rev > 0 ? (profitVals[idx] / rev) * 100 : 0,
  );
  const roiVals = costVals.map((cost, idx) =>
    idx === 11 ? metrics.roiPct : cost > 0 ? (profitVals[idx] / cost) * 100 : 0,
  );
  const cptVals = prodVals.map((tonnes, idx) =>
    idx === 11 ? metrics.costPerTon : tonnes > 0 ? costVals[idx] / tonnes : 0,
  );

  return {
    farms: buildSeries(labels, farmsVals, (v) => Math.round(v).toLocaleString('en-IN'), 'pct'),
    area: buildSeries(
      labels,
      areaVals,
      (v) => `${Math.round(haToAcres(v)).toLocaleString('en-IN')} ac`,
      'pct',
    ),
    production: buildSeries(
      labels,
      prodVals,
      (v) => `${(v / 1e5).toFixed(1)} lakh t`,
      'pct',
    ),
    productivity: buildSeries(
      labels,
      yieldVals,
      (v) => `${yieldPerHaToAcre(v).toFixed(1)} t/ac`,
      'pct',
    ),
    cost: buildSeries(labels, costVals, (v) => formatCr(v), 'pct'),
    revenue: buildSeries(labels, revVals, (v) => formatCr(v), 'pct'),
    profit: buildSeries(labels, profitVals, (v) => formatCr(v), 'pct'),
    margin: buildSeries(labels, marginVals, (v) => `${v.toFixed(1)}%`, 'pts'),
    roi: buildSeries(labels, roiVals, (v) => `${Math.round(v)}%`, 'pts'),
    costPerTon: buildSeries(
      labels,
      cptVals,
      (v) => `₹${Math.round(v).toLocaleString('en-IN')}`,
      'pct',
    ),
  };
}
