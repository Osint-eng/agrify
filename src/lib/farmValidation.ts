import {
  ALL_CROPS,
  ALL_FARMERS,
  ALL_REGIONS,
  ALL_SEASONS,
  ALL_SOILS,
  acresToHa,
} from '../data/portfolioData';
import { CropName, FarmerType, RegionName, SeasonName, SoilType } from '../types';

export type FarmSource = 'seed' | 'manual' | 'csv';

export interface FarmInput {
  id?: string;
  crop: string;
  season: string;
  region: string;
  district: string;
  farmerType: string;
  soilType: string;
  farmCount?: number;
  area: number;
  rainfall: number;
  temp: number;
  tonnes: number;
  pricePerTon: number;
  seedCost: number;
  fertilizerCost: number;
  pesticideCost: number;
  laborCost: number;
  irrigationCost: number;
}

export interface ComputedFarmRecord {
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
  pricePerTon: number;
  yieldPerHa: number;
  revenue: number;
  seedCost: number;
  fertilizerCost: number;
  pesticideCost: number;
  laborCost: number;
  irrigationCost: number;
  totalCost: number;
  profit: number;
  marginPct: number;
  roiPct: number;
  costPerTon: number;
  visibility: 'portfolio';
  source: FarmSource;
}

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned || `FRM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function generateFarmId(prefix = 'FRM'): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${ts}${rand}`;
}

function normalizeEnum<T extends string>(val: string, allowed: readonly T[]): T | null {
  const trimmed = val.trim().toLowerCase();
  const match = allowed.find((item) => item.toLowerCase() === trimmed);
  return match ?? null;
}

function isValidFiniteNumber(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

export function validateAndComputeFarm(
  input: Partial<FarmInput>,
  source: FarmSource,
): { ok: true; record: ComputedFarmRecord } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  const crop = input.crop ? normalizeEnum(String(input.crop), ALL_CROPS) : null;
  if (!crop) errors.push(`Crop must be one of: ${ALL_CROPS.join(', ')}.`);

  const season = input.season ? normalizeEnum(String(input.season), ALL_SEASONS) : null;
  if (!season) errors.push(`Season must be one of: ${ALL_SEASONS.join(', ')}.`);

  const region = input.region ? normalizeEnum(String(input.region), ALL_REGIONS) : null;
  if (!region) errors.push(`Region must be one of: ${ALL_REGIONS.join(', ')}.`);

  const farmerType = input.farmerType ? normalizeEnum(String(input.farmerType), ALL_FARMERS) : null;
  if (!farmerType) errors.push(`Farmer Type must be one of: ${ALL_FARMERS.join(', ')}.`);

  const soilType = input.soilType ? normalizeEnum(String(input.soilType), ALL_SOILS) : null;
  if (!soilType) errors.push(`Soil Type must be one of: ${ALL_SOILS.join(', ')}.`);

  const district = typeof input.district === 'string' ? input.district.trim() : '';
  if (!district || district.length > 80) {
    errors.push('District is required (1–80 characters).');
  }

  const rawId = input.id?.trim() ? input.id.trim() : generateFarmId(source === 'seed' ? 'SEED' : source === 'csv' ? 'CSV' : 'FRM');
  if (!ID_PATTERN.test(rawId)) {
    errors.push('Farm ID may only contain letters, numbers, hyphens, and underscores (max 64 chars).');
  }

  const farmCount = input.farmCount ?? 1;
  if (!isValidFiniteNumber(farmCount) || farmCount < 1 || farmCount > 100000) {
    errors.push('Farm count must be between 1 and 100,000.');
  }

  const checkNonNeg = (val: unknown, label: string, min = 0, max = 100000000000): number => {
    if (!isValidFiniteNumber(val)) {
      errors.push(`${label} must be a valid number.`);
      return 0;
    }
    if (val < min) {
      errors.push(`${label} cannot be less than ${min}.`);
      return 0;
    }
    if (val > max) {
      errors.push(`${label} exceeds allowed maximum (${max.toLocaleString('en-IN')}).`);
      return 0;
    }
    return val;
  };

  const area = checkNonNeg(input.area, 'Area', 0.01, 1000000);
  const rainfall = checkNonNeg(input.rainfall, 'Rainfall (mm)', 0, 10000);

  let temp = 0;
  if (!isValidFiniteNumber(input.temp) || input.temp < -20 || input.temp > 65) {
    errors.push('Temperature (°C) must be between -20 and 65.');
  } else {
    temp = input.temp;
  }

  const tonnes = checkNonNeg(input.tonnes, 'Production (t)', 0, 10000000);
  const pricePerTon = checkNonNeg(input.pricePerTon, 'Price (₹/t)', 0, 10000000);
  const seedCost = checkNonNeg(input.seedCost, 'Seed Cost (₹)');
  const fertilizerCost = checkNonNeg(input.fertilizerCost, 'Fertilizer Cost (₹)');
  const pesticideCost = checkNonNeg(input.pesticideCost, 'Pesticide Cost (₹)');
  const laborCost = checkNonNeg(input.laborCost, 'Labor Cost (₹)');
  const irrigationCost = checkNonNeg(input.irrigationCost, 'Irrigation Cost (₹)');

  if (errors.length > 0 || !crop || !season || !region || !farmerType || !soilType) {
    return { ok: false, errors };
  }

  const round2 = (v: number) => Math.round(v * 100) / 100;
  const totalCost = round2(seedCost + fertilizerCost + pesticideCost + laborCost + irrigationCost);
  const revenue = round2(tonnes * pricePerTon);
  const profit = round2(revenue - totalCost);
  const yieldPerHa = area > 0 ? round2(tonnes / area) : 0;
  const marginPct = revenue > 0 ? Math.max(-10000, Math.min(100, round2((profit / revenue) * 100))) : 0;
  const roiPct = totalCost > 0 ? Math.max(-100, Math.min(100000, round2((profit / totalCost) * 100))) : 0;
  const costPerTon = tonnes > 0 ? round2(totalCost / tonnes) : 0;

  return {
    ok: true,
    record: {
      id: rawId,
      crop,
      season,
      region,
      district,
      farmerType,
      soilType,
      farmCount: Math.round(farmCount),
      area: round2(area),
      rainfall: round2(rainfall),
      temp: round2(temp),
      tonnes: round2(tonnes),
      pricePerTon: round2(pricePerTon),
      yieldPerHa,
      revenue,
      seedCost: round2(seedCost),
      fertilizerCost: round2(fertilizerCost),
      pesticideCost: round2(pesticideCost),
      laborCost: round2(laborCost),
      irrigationCost: round2(irrigationCost),
      totalCost,
      profit,
      marginPct,
      roiPct,
      costPerTon,
      visibility: 'portfolio',
      source,
    },
  };
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

const HEADER_ALIASES: Record<string, keyof FarmInput> = {
  id: 'id',
  farm_id: 'id',
  farmid: 'id',
  crop: 'crop',
  season: 'season',
  region: 'region',
  district: 'district',
  farmer: 'farmerType',
  farmer_type: 'farmerType',
  farmertype: 'farmerType',
  soil: 'soilType',
  soil_type: 'soilType',
  soiltype: 'soilType',
  farm_count: 'farmCount',
  farmcount: 'farmCount',
  farms: 'farmCount',
  area: 'area',
  area_ha: 'area',
  area_ac: 'area',
  area_acre: 'area',
  area_acres: 'area',
  acres: 'area',
  rainfall: 'rainfall',
  rainfall_mm: 'rainfall',
  temp: 'temp',
  temp_c: 'temp',
  temperature: 'temp',
  temperature_c: 'temp',
  production: 'tonnes',
  production_t: 'tonnes',
  tonnes: 'tonnes',
  price: 'pricePerTon',
  price_inr_t: 'pricePerTon',
  price_per_ton: 'pricePerTon',
  price_rs_t: 'pricePerTon',
  seed: 'seedCost',
  seed_cost: 'seedCost',
  seed_inr: 'seedCost',
  fertilizer: 'fertilizerCost',
  fertilizer_cost: 'fertilizerCost',
  fertilizer_inr: 'fertilizerCost',
  pesticide: 'pesticideCost',
  pesticide_cost: 'pesticideCost',
  pesticide_inr: 'pesticideCost',
  labor: 'laborCost',
  labor_cost: 'laborCost',
  labor_inr: 'laborCost',
  labour: 'laborCost',
  irrigation: 'irrigationCost',
  irrigation_cost: 'irrigationCost',
  irrigation_inr: 'irrigationCost',
};

function normalizeHeader(h: string): string {
  return h
    .toLowerCase()
    .replace(/₹/g, 'inr')
    .replace(/°/g, '')
    .replace(/[()]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function parseStrictNumber(raw: string | undefined): number {
  if (raw === undefined || raw === null) return Number.NaN;
  const cleaned = raw.replace(/[₹,\s]/g, '');
  if (cleaned === '') return Number.NaN;
  return Number(cleaned);
}

export interface CsvParseResult {
  validRecords: ComputedFarmRecord[];
  rowErrors: Array<{ row: number; errors: string[] }>;
  totalRows: number;
}

export function parseFarmCsv(csvText: string): CsvParseResult {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return {
      validRecords: [],
      rowErrors: [{ row: 1, errors: ['CSV must contain a header row and at least one data row.'] }],
      totalRows: 0,
    };
  }

  const rawHeaders = splitCsvLine(lines[0]);
  const normalizedHeaders = rawHeaders.map((h) => normalizeHeader(h));
  const areaIsAcres = normalizedHeaders.some(
    (h) => h === 'area_ac' || h === 'area_acre' || h === 'area_acres' || h === 'acres',
  );
  const mappedFields: Array<keyof FarmInput | null> = normalizedHeaders.map(
    (h) => HEADER_ALIASES[h] ?? null,
  );

  const validRecords: ComputedFarmRecord[] = [];
  const rowErrors: Array<{ row: number; errors: string[] }> = [];
  const usedIds = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const input: Partial<FarmInput> = {};

    mappedFields.forEach((field, colIdx) => {
      if (!field) return;
      const val = cells[colIdx];
      if (field === 'area') {
        const parsed = parseStrictNumber(val);
        input.area = areaIsAcres && Number.isFinite(parsed) ? acresToHa(parsed) : parsed;
      } else if (
        field === 'rainfall' ||
        field === 'temp' ||
        field === 'tonnes' ||
        field === 'pricePerTon' ||
        field === 'seedCost' ||
        field === 'fertilizerCost' ||
        field === 'pesticideCost' ||
        field === 'laborCost' ||
        field === 'irrigationCost' ||
        field === 'farmCount'
      ) {
        input[field] = parseStrictNumber(val);
      } else if (field === 'id') {
        if (val) input.id = sanitizeId(val);
      } else {
        input[field] = val ?? '';
      }
    });

    if (input.id && usedIds.has(input.id)) {
      input.id = generateFarmId('CSV');
    }

    const result = validateAndComputeFarm(input, 'csv');
    if (result.ok) {
      usedIds.add(result.record.id);
      validRecords.push(result.record);
    } else {
      rowErrors.push({ row: i + 1, errors: result.errors });
    }
  }

  return {
    validRecords,
    rowErrors,
    totalRows: lines.length - 1,
  };
}
