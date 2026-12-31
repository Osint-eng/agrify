import {
  Cohort,
  CropName,
  FarmDataRow,
  FarmerType,
  PortfolioFilters,
  RegionName,
  ScenarioConfig,
  SeasonName,
  SoilType,
} from '../types';

export const CROPS: Record<CropName, { color: string; bgClass: string }> = {
  Wheat: { color: '#E0A526', bgClass: 'bg-crop-wheat' },
  Rice: { color: '#26A69A', bgClass: 'bg-crop-rice' },
  Maize: { color: '#FB8C00', bgClass: 'bg-crop-maize' },
  Cotton: { color: '#5C9CE6', bgClass: 'bg-crop-cotton' },
  Potato: { color: '#8D6E63', bgClass: 'bg-crop-potato' },
  Sugarcane: { color: '#7E57C2', bgClass: 'bg-crop-sugarcane' },
};

export const ALL_CROPS: CropName[] = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Potato', 'Sugarcane'];
export const ALL_SEASONS: SeasonName[] = ['Kharif', 'Rabi', 'Zaid'];
export const ALL_REGIONS: RegionName[] = ['North', 'South', 'East', 'West', 'Central'];
export const ALL_FARMERS: FarmerType[] = ['Small', 'Medium', 'Large'];
export const ALL_SOILS: SoilType[] = ['Clay', 'Loamy', 'Sandy', 'Silt'];

export const DISTRICTS: Record<RegionName, string> = {
  North: 'Ludhiana',
  South: 'Thanjavur',
  East: 'Bardhaman',
  West: 'Nagpur',
  Central: 'Sehore',
};

// 18 cohorts summing to 10,000 farms, 63,055 ha, 11.2 lakh t (17.8 t/ha),
// ₹173.2 Cr cost, ₹942.8 Cr revenue, ₹769.6 Cr profit (81.6% margin, 444% ROI, ₹1,543/t)
export const COHORTS: Cohort[] = [
  { crop: 'Wheat', region: 'North', season: 'Rabi', farmer: 'Large', soil: 'Loamy', rainfall: 720, temp: 21, farms: 950, area: 6850, tonnes: 35620, cost: 130150000, revenue: 801450000 },
  { crop: 'Wheat', region: 'Central', season: 'Rabi', farmer: 'Medium', soil: 'Clay', rainfall: 880, temp: 24, farms: 720, area: 4520, tonnes: 21244, cost: 81360000, revenue: 467368000 },
  { crop: 'Wheat', region: 'East', season: 'Rabi', farmer: 'Small', soil: 'Silt', rainfall: 1120, temp: 23, farms: 480, area: 2410, tonnes: 10845, cost: 43380000, revenue: 238590000 },
  { crop: 'Rice', region: 'East', season: 'Kharif', farmer: 'Small', soil: 'Silt', rainfall: 1680, temp: 29, farms: 920, area: 4820, tonnes: 25064, cost: 96400000, revenue: 601536000 },
  { crop: 'Rice', region: 'South', season: 'Kharif', farmer: 'Medium', soil: 'Clay', rainfall: 1540, temp: 30, farms: 760, area: 4350, tonnes: 23490, cost: 91350000, revenue: 575505000 },
  { crop: 'Rice', region: 'North', season: 'Kharif', farmer: 'Large', soil: 'Loamy', rainfall: 960, temp: 28, farms: 580, area: 4120, tonnes: 23072, cost: 90640000, revenue: 576800000 },
  { crop: 'Maize', region: 'Central', season: 'Kharif', farmer: 'Medium', soil: 'Loamy', rainfall: 940, temp: 27, farms: 640, area: 3780, tonnes: 17388, cost: 60480000, revenue: 365148000 },
  { crop: 'Maize', region: 'South', season: 'Zaid', farmer: 'Small', soil: 'Sandy', rainfall: 620, temp: 32, farms: 490, area: 2650, tonnes: 11660, cost: 42400000, revenue: 244860000 },
  { crop: 'Maize', region: 'West', season: 'Kharif', farmer: 'Medium', soil: 'Sandy', rainfall: 680, temp: 31, farms: 360, area: 2140, tonnes: 9202, cost: 34240000, revenue: 193242000 },
  { crop: 'Cotton', region: 'West', season: 'Kharif', farmer: 'Large', soil: 'Clay', rainfall: 760, temp: 33, farms: 740, area: 5480, tonnes: 15892, cost: 164400000, revenue: 1080656000 },
  { crop: 'Cotton', region: 'Central', season: 'Kharif', farmer: 'Medium', soil: 'Clay', rainfall: 890, temp: 31, farms: 520, area: 3610, tonnes: 9747, cost: 104690000, revenue: 653049000 },
  { crop: 'Cotton', region: 'South', season: 'Kharif', farmer: 'Medium', soil: 'Loamy', rainfall: 1040, temp: 30, farms: 340, area: 2290, tonnes: 6412, cost: 66410000, revenue: 436016000 },
  { crop: 'Potato', region: 'North', season: 'Rabi', farmer: 'Medium', soil: 'Loamy', rainfall: 640, temp: 18, farms: 510, area: 2640, tonnes: 68640, cost: 145200000, revenue: 823680000 },
  { crop: 'Potato', region: 'East', season: 'Rabi', farmer: 'Small', soil: 'Silt', rainfall: 1180, temp: 20, farms: 420, area: 1980, tonnes: 47520, cost: 104940000, revenue: 560736000 },
  { crop: 'Potato', region: 'West', season: 'Rabi', farmer: 'Small', soil: 'Sandy', rainfall: 510, temp: 22, farms: 220, area: 1120, tonnes: 25760, cost: 58240000, revenue: 303968000 },
  { crop: 'Sugarcane', region: 'South', season: 'Zaid', farmer: 'Large', soil: 'Loamy', rainfall: 1380, temp: 29, farms: 560, area: 4480, tonnes: 362880, cost: 201600000, revenue: 653184000 },
  { crop: 'Sugarcane', region: 'North', season: 'Kharif', farmer: 'Large', soil: 'Loamy', rainfall: 920, temp: 26, farms: 480, area: 3740, tonnes: 291720, cost: 164560000, revenue: 510510000 },
  { crop: 'Sugarcane', region: 'West', season: 'Zaid', farmer: 'Medium', soil: 'Clay', rainfall: 810, temp: 30, farms: 310, area: 2075, tonnes: 116142, cost: 51560000, revenue: 341702000 },
];

export const SCENARIOS: Record<string, { label: string; pricePct: number; yieldPct: number; costPct: number; areaPct: number }> = {
  baseline: { label: 'Baseline (FY 25-26)', pricePct: 0, yieldPct: 0, costPct: 0, areaPct: 0 },
  monsoon: { label: 'Strong Monsoon', pricePct: -4, yieldPct: 12, costPct: 3, areaPct: 2 },
  fertilizer: { label: 'Input Cost Surge', pricePct: 2, yieldPct: 0, costPct: 15, areaPct: 0 },
  msp: { label: 'MSP Price Boost', pricePct: 10, yieldPct: 2, costPct: 0, areaPct: 4 },
  drought: { label: 'Drought Stress', pricePct: 12, yieldPct: -18, costPct: 6, areaPct: -5 },
};

export const SCENARIO_PRESETS: Record<string, ScenarioConfig> = {
  drought: { name: 'Drought', pricePct: 0, yieldPct: -20, costPct: 0, areaPct: 0 },
  crash: { name: 'Price Crash', pricePct: -15, yieldPct: 0, costPct: 0, areaPct: 0 },
  inflation: { name: 'Input Inflation', pricePct: 0, yieldPct: 0, costPct: 20, areaPct: 0 },
  best: { name: 'Best Case', pricePct: 15, yieldPct: 15, costPct: -10, areaPct: 5 },
};

export const DEFAULT_SCENARIO_SLOTS: { Base: ScenarioConfig; A: ScenarioConfig; B: ScenarioConfig } = {
  Base: { name: 'Base', pricePct: 0, yieldPct: 0, costPct: 0, areaPct: 0 },
  A: { name: 'Drought Stress', pricePct: 0, yieldPct: -20, costPct: 0, areaPct: 0 },
  B: { name: 'Best Case', pricePct: 15, yieldPct: 15, costPct: -10, areaPct: 5 },
};

export interface CostCategory {
  name: string;
  share: number;
  color: string;
  iconKey: 'fertilizer' | 'labor' | 'seed' | 'pesticide' | 'irrigation';
}

export const COST_CATEGORIES: CostCategory[] = [
  { name: 'Fertilizer', share: 0.31, color: '#1B5E20', iconKey: 'fertilizer' },
  { name: 'Labor', share: 0.25, color: '#7CB342', iconKey: 'labor' },
  { name: 'Seed', share: 0.18, color: '#E0A526', iconKey: 'seed' },
  { name: 'Pesticide', share: 0.14, color: '#26A69A', iconKey: 'pesticide' },
  { name: 'Irrigation', share: 0.12, color: '#5C9CE6', iconKey: 'irrigation' },
];

export interface CropAggregate {
  crop: CropName;
  farms: number;
  area: number;
  tonnes: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface RegionAggregate {
  region: RegionName;
  farms: number;
  area: number;
  tonnes: number;
  revenue: number;
  cost: number;
  profit: number;
  seasons: Record<SeasonName, number>;
}

export interface SeasonAggregate {
  season: SeasonName;
  farms: number;
  area: number;
  tonnes: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface ComputedMetrics {
  filtered: Cohort[];
  totalFarms: number;
  totalArea: number;
  totalTonnes: number;
  avgYield: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  marginPct: number;
  roiPct: number;
  costPerTon: number;
  lossFarms: number;
  byCrop: Record<CropName, CropAggregate>;
  byRegion: Record<RegionName, RegionAggregate>;
  bySeason: Record<SeasonName, SeasonAggregate>;
  byCropRegion: Record<CropName, Record<RegionName, { revenue: number; cost: number; profit: number; farms: number }>>;
}

export const HA_TO_ACRES = 2.47105;

export function haToAcres(ha: number): number {
  return ha * HA_TO_ACRES;
}

export function acresToHa(acres: number): number {
  return acres / HA_TO_ACRES;
}

export function yieldPerHaToAcre(yieldPerHa: number): number {
  return yieldPerHa / HA_TO_ACRES;
}

export function costPerHaToAcre(costPerHa: number): number {
  return costPerHa / HA_TO_ACRES;
}

export function formatCr(rupees: number): string {
  const cr = rupees / 1e7;
  if (Math.abs(cr) >= 1 || cr === 0) {
    return `₹${cr.toFixed(1)} Cr`;
  }
  const lakh = rupees / 1e5;
  return `₹${lakh.toFixed(1)} L`;
}

export function formatPct(val: number, showPlus = false): string {
  const sign = showPlus && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}%`;
}

export function createDefaultFilters(): PortfolioFilters {
  return {
    crop: new Set(ALL_CROPS),
    season: new Set(ALL_SEASONS),
    region: new Set(ALL_REGIONS),
    farmer: new Set(ALL_FARMERS),
    soil: new Set(ALL_SOILS),
  };
}

export function computeMetrics(
  filters: PortfolioFilters,
  maxRainfall: number,
  maxTemp: number,
  pricePct: number,
  yieldPct: number,
  costPct: number,
  areaPct: number,
  ignoreFilters = false,
  sourceCohorts: Cohort[] = COHORTS,
): ComputedMetrics {
  const pMult = 1 + pricePct / 100;
  const yMult = 1 + yieldPct / 100;
  const cMult = 1 + costPct / 100;
  const aMult = 1 + areaPct / 100;

  const filtered = ignoreFilters
    ? sourceCohorts
    : sourceCohorts.filter((c) => {
        if (!filters.crop.has(c.crop)) return false;
        if (!filters.season.has(c.season)) return false;
        if (!filters.region.has(c.region)) return false;
        if (!filters.farmer.has(c.farmer)) return false;
        if (!filters.soil.has(c.soil)) return false;
        if (c.rainfall > maxRainfall) return false;
        if (c.temp > maxTemp) return false;
        return true;
      });

  let totalFarms = 0;
  let totalArea = 0;
  let totalTonnes = 0;
  let totalRevenue = 0;
  let totalCost = 0;
  let lossFarms = 0;

  const byCrop = {} as Record<CropName, CropAggregate>;
  const byCropRegion = {} as Record<CropName, Record<RegionName, { revenue: number; cost: number; profit: number; farms: number }>>;
  const bySeason = {} as Record<SeasonName, SeasonAggregate>;
  const byRegion = {} as Record<RegionName, RegionAggregate>;

  for (const k of ALL_CROPS) {
    byCrop[k] = { crop: k, farms: 0, area: 0, tonnes: 0, revenue: 0, cost: 0, profit: 0 };
    byCropRegion[k] = {} as Record<RegionName, { revenue: number; cost: number; profit: number; farms: number }>;
    for (const r of ALL_REGIONS) {
      byCropRegion[k][r] = { revenue: 0, cost: 0, profit: 0, farms: 0 };
    }
  }

  for (const s of ALL_SEASONS) {
    bySeason[s] = { season: s, farms: 0, area: 0, tonnes: 0, revenue: 0, cost: 0, profit: 0 };
  }

  for (const r of ALL_REGIONS) {
    byRegion[r] = {
      region: r,
      farms: 0,
      area: 0,
      tonnes: 0,
      revenue: 0,
      cost: 0,
      profit: 0,
      seasons: { Kharif: 0, Rabi: 0, Zaid: 0 },
    };
  }

  for (const c of filtered) {
    const area = c.area * aMult;
    const tonnes = c.tonnes * aMult * yMult;
    const rev = c.revenue * aMult * yMult * pMult;
    const cost = c.cost * aMult * cMult;
    const prof = rev - cost;

    if (prof < 0) lossFarms += c.farms;

    totalFarms += c.farms;
    totalArea += area;
    totalTonnes += tonnes;
    totalRevenue += rev;
    totalCost += cost;

    byCrop[c.crop].farms += c.farms;
    byCrop[c.crop].area += area;
    byCrop[c.crop].tonnes += tonnes;
    byCrop[c.crop].revenue += rev;
    byCrop[c.crop].cost += cost;
    byCrop[c.crop].profit += prof;

    byCropRegion[c.crop][c.region].farms += c.farms;
    byCropRegion[c.crop][c.region].revenue += rev;
    byCropRegion[c.crop][c.region].cost += cost;
    byCropRegion[c.crop][c.region].profit += prof;

    bySeason[c.season].farms += c.farms;
    bySeason[c.season].area += area;
    bySeason[c.season].tonnes += tonnes;
    bySeason[c.season].revenue += rev;
    bySeason[c.season].cost += cost;
    bySeason[c.season].profit += prof;

    byRegion[c.region].farms += c.farms;
    byRegion[c.region].area += area;
    byRegion[c.region].tonnes += tonnes;
    byRegion[c.region].revenue += rev;
    byRegion[c.region].cost += cost;
    byRegion[c.region].profit += prof;
    byRegion[c.region].seasons[c.season] += prof;
  }

  const avgYield = totalArea > 0 ? totalTonnes / totalArea : 0;
  const totalProfit = totalRevenue - totalCost;
  const marginPct = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const roiPct = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
  const costPerTon = totalTonnes > 0 ? totalCost / totalTonnes : 0;

  return {
    filtered,
    totalFarms,
    totalArea,
    totalTonnes,
    avgYield,
    totalRevenue,
    totalCost,
    totalProfit,
    marginPct,
    roiPct,
    costPerTon,
    lossFarms,
    byCrop,
    byRegion,
    bySeason,
    byCropRegion,
  };
}

export function buildFarmRowsFromRecords(
  records: Array<{
    id: string;
    crop: CropName;
    season: SeasonName;
    region: RegionName;
    district: string;
    farmerType: FarmerType;
    soilType: SoilType;
    farmCount: number;
    area: number;
    rainfall: number;
    temp: number;
    tonnes: number;
    revenue: number;
    seedCost: number;
    fertilizerCost: number;
    pesticideCost: number;
    laborCost: number;
    irrigationCost: number;
    totalCost: number;
  }>,
  filters: PortfolioFilters,
  maxRainfall: number,
  maxTemp: number,
  pricePct: number,
  yieldPct: number,
  costPct: number,
  areaPct: number,
): FarmDataRow[] {
  const pMult = 1 + pricePct / 100;
  const yMult = 1 + yieldPct / 100;
  const cMult = 1 + costPct / 100;
  const aMult = 1 + areaPct / 100;

  return records
    .filter((r) => {
      if (!filters.crop.has(r.crop)) return false;
      if (!filters.season.has(r.season)) return false;
      if (!filters.region.has(r.region)) return false;
      if (!filters.farmer.has(r.farmerType)) return false;
      if (!filters.soil.has(r.soilType)) return false;
      if (r.rainfall > maxRainfall) return false;
      if (r.temp > maxTemp) return false;
      return true;
    })
    .map((r) => {
      const area = r.area * aMult;
      const tonnes = r.tonnes * aMult * yMult;
      const yld = area > 0 ? tonnes / area : 0;
      const rev = r.revenue * aMult * yMult * pMult;
      const seed = r.seedCost * aMult * cMult;
      const fert = r.fertilizerCost * aMult * cMult;
      const pest = r.pesticideCost * aMult * cMult;
      const labor = r.laborCost * aMult * cMult;
      const irrig = r.irrigationCost * aMult * cMult;
      const cost = seed + fert + pest + labor + irrig;
      const prof = rev - cost;

      return {
        id: r.id,
        crop: r.crop,
        season: r.season,
        region: r.region,
        district: r.district || DISTRICTS[r.region],
        farmer: r.farmerType,
        soil: r.soilType,
        area,
        rainfall: r.rainfall,
        temp: r.temp,
        yield: yld,
        tonnes,
        price: tonnes > 0 ? rev / tonnes : 0,
        revenue: rev,
        seed,
        fert,
        pest,
        labor,
        irrig,
        profit: prof,
      };
    });
}

export function buildFarmRows(
  filtered: Cohort[],
  pricePct: number,
  yieldPct: number,
  costPct: number,
  areaPct: number,
): FarmDataRow[] {
  const pMult = 1 + pricePct / 100;
  const yMult = 1 + yieldPct / 100;
  const cMult = 1 + costPct / 100;
  const aMult = 1 + areaPct / 100;

  const rows: FarmDataRow[] = [];
  filtered.forEach((c, idx) => {
    for (let sub = 1; sub <= 5; sub++) {
      const factor = 0.85 + sub * 0.06;
      const area = (c.area / c.farms) * aMult * factor;
      const tonnes = (c.tonnes / c.farms) * aMult * yMult * factor;
      const yld = area > 0 ? tonnes / area : 0;
      const rev = (c.revenue / c.farms) * aMult * yMult * pMult * factor;
      const cost = (c.cost / c.farms) * aMult * cMult * factor;
      const prof = rev - cost;

      rows.push({
        id: `FRM-${String(1000 + idx * 5 + sub)}`,
        crop: c.crop,
        season: c.season,
        region: c.region,
        district: DISTRICTS[c.region] || c.region,
        farmer: c.farmer,
        soil: c.soil,
        area,
        rainfall: c.rainfall,
        temp: c.temp,
        yield: yld,
        tonnes,
        price: tonnes > 0 ? rev / tonnes : 0,
        revenue: rev,
        seed: cost * 0.18,
        fert: cost * 0.31,
        pest: cost * 0.14,
        labor: cost * 0.25,
        irrig: cost * 0.12,
        profit: prof,
      });
    }
  });
  return rows;
}
