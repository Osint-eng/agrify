export type TabId = 'overview' | 'costs' | 'geography' | 'scenarios' | 'insights' | 'data';

export type CropName = 'Wheat' | 'Rice' | 'Maize' | 'Cotton' | 'Potato' | 'Sugarcane';
export type SeasonName = 'Kharif' | 'Rabi' | 'Zaid';
export type RegionName = 'North' | 'South' | 'East' | 'West' | 'Central';
export type FarmerType = 'Small' | 'Medium' | 'Large';
export type SoilType = 'Clay' | 'Loamy' | 'Sandy' | 'Silt';
export type InsightType = 'All' | 'Profit' | 'Cost' | 'Risk' | 'Opportunity';

export interface Cohort {
  crop: CropName;
  region: RegionName;
  season: SeasonName;
  farmer: FarmerType;
  soil: SoilType;
  rainfall: number;
  temp: number;
  farms: number;
  area: number;
  tonnes: number;
  cost: number;
  revenue: number;
}

export interface PortfolioFilters {
  crop: Set<CropName>;
  season: Set<SeasonName>;
  region: Set<RegionName>;
  farmer: Set<FarmerType>;
  soil: Set<SoilType>;
}

export interface ScenarioConfig {
  name: string;
  pricePct: number;
  yieldPct: number;
  costPct: number;
  areaPct: number;
}

export interface TooltipData {
  visible: boolean;
  x: number;
  y: number;
  label: string;
  value: string;
  color: string;
}

export type TooltipHandler = (label: string, value: string, color: string, e: React.MouseEvent) => void;

export interface FarmDataRow {
  id: string;
  crop: CropName;
  season: SeasonName;
  region: RegionName;
  district: string;
  farmer: FarmerType;
  soil: SoilType;
  area: number;
  rainfall: number;
  temp: number;
  yield: number;
  tonnes: number;
  price: number;
  revenue: number;
  seed: number;
  fert: number;
  pest: number;
  labor: number;
  irrig: number;
  profit: number;
}
