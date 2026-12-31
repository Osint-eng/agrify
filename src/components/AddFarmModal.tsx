import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, Plus, X } from 'lucide-react';
import {
  ALL_CROPS,
  ALL_FARMERS,
  ALL_REGIONS,
  ALL_SEASONS,
  ALL_SOILS,
  DISTRICTS,
  acresToHa,
  formatCr,
  yieldPerHaToAcre,
} from '../data/portfolioData';
import { ComputedFarmRecord, validateAndComputeFarm } from '../lib/farmValidation';

interface AddFarmModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (record: ComputedFarmRecord) => Promise<void>;
}

export const AddFarmModal: React.FC<AddFarmModalProps> = ({ open, onClose, onSubmit }) => {
  const [crop, setCrop] = useState('Wheat');
  const [season, setSeason] = useState('Rabi');
  const [region, setRegion] = useState('North');
  const [district, setDistrict] = useState('Ludhiana');
  const [farmerType, setFarmerType] = useState('Medium');
  const [soilType, setSoilType] = useState('Loamy');
  const [farmCount, setFarmCount] = useState('1');
  const [area, setArea] = useState('13.6');
  const [rainfall, setRainfall] = useState('820');
  const [temp, setTemp] = useState('24');
  const [tonnes, setTonnes] = useState('28');
  const [pricePerTon, setPricePerTon] = useState('22500');
  const [seedCost, setSeedCost] = useState('18000');
  const [fertilizerCost, setFertilizerCost] = useState('31000');
  const [pesticideCost, setPesticideCost] = useState('14000');
  const [laborCost, setLaborCost] = useState('25000');
  const [irrigationCost, setIrrigationCost] = useState('12000');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const toNum = (v: string) => (v.trim() === '' ? Number.NaN : Number(v));

  const preview = useMemo(
    () =>
      validateAndComputeFarm(
        {
          crop,
          season,
          region,
          district,
          farmerType,
          soilType,
          farmCount: toNum(farmCount),
          area: Number.isFinite(toNum(area)) ? acresToHa(toNum(area)) : Number.NaN,
          rainfall: toNum(rainfall),
          temp: toNum(temp),
          tonnes: toNum(tonnes),
          pricePerTon: toNum(pricePerTon),
          seedCost: toNum(seedCost),
          fertilizerCost: toNum(fertilizerCost),
          pesticideCost: toNum(pesticideCost),
          laborCost: toNum(laborCost),
          irrigationCost: toNum(irrigationCost),
        },
        'manual',
      ),
    [
      crop,
      season,
      region,
      district,
      farmerType,
      soilType,
      farmCount,
      area,
      rainfall,
      temp,
      tonnes,
      pricePerTon,
      seedCost,
      fertilizerCost,
      pesticideCost,
      laborCost,
      irrigationCost,
    ],
  );

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview.ok) {
      setErrors(preview.errors);
      return;
    }
    setErrors([]);
    setSaving(true);
    try {
      await onSubmit(preview.record);
      onClose();
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Failed to save record.']);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Add Farm Record"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
              Add Farm Record
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              All fields are validated (no nulls or negatives). Derived yield, revenue, cost, profit, and ROI are computed automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add farm form"
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {errors.length > 0 && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-xs flex flex-col gap-1"
          >
            <div className="flex items-center gap-1.5 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Please fix the following validation issues:
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {errors.slice(0, 6).map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <SelectField label="Crop" value={crop} onChange={setCrop} options={ALL_CROPS} />
            <SelectField label="Season" value={season} onChange={setSeason} options={ALL_SEASONS} />
            <SelectField
              label="Region"
              value={region}
              onChange={(v) => {
                setRegion(v);
                setDistrict(DISTRICTS[v as keyof typeof DISTRICTS] || v);
              }}
              options={ALL_REGIONS}
            />
            <TextField label="District" value={district} onChange={setDistrict} maxLength={80} />
            <SelectField label="Farmer Type" value={farmerType} onChange={setFarmerType} options={ALL_FARMERS} />
            <SelectField label="Soil Type" value={soilType} onChange={setSoilType} options={ALL_SOILS} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <NumberField label="Farm Count" value={farmCount} onChange={setFarmCount} min={1} step={1} />
            <NumberField label="Area (acres)" value={area} onChange={setArea} min={0.03} step={0.1} />
            <NumberField label="Rainfall (mm)" value={rainfall} onChange={setRainfall} min={0} step={1} />
            <NumberField label="Temp (°C)" value={temp} onChange={setTemp} min={-20} max={65} step={0.5} />
            <NumberField label="Production (t)" value={tonnes} onChange={setTonnes} min={0} step={0.1} />
            <NumberField label="Price (₹/t)" value={pricePerTon} onChange={setPricePerTon} min={0} step={10} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <NumberField label="Seed (₹)" value={seedCost} onChange={setSeedCost} min={0} step={100} />
            <NumberField label="Fertilizer (₹)" value={fertilizerCost} onChange={setFertilizerCost} min={0} step={100} />
            <NumberField label="Pesticide (₹)" value={pesticideCost} onChange={setPesticideCost} min={0} step={100} />
            <NumberField label="Labor (₹)" value={laborCost} onChange={setLaborCost} min={0} step={100} />
            <NumberField label="Irrigation (₹)" value={irrigationCost} onChange={setIrrigationCost} min={0} step={100} />
          </div>

          {/* Live Computed Preview */}
          <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <PreviewStat label="Derived Yield" value={preview.ok ? `${yieldPerHaToAcre(preview.record.yieldPerHa).toFixed(1)} t/ac` : '—'} />
            <PreviewStat label="Revenue" value={preview.ok ? formatCr(preview.record.revenue) : '—'} />
            <PreviewStat label="Total Cost" value={preview.ok ? formatCr(preview.record.totalCost) : '—'} />
            <PreviewStat
              label="Net Profit / ROI"
              value={preview.ok ? `${formatCr(preview.record.profit)} (${Math.round(preview.record.roiPct)}%)` : '—'}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-sm font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Save to Firestore
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SelectField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}> = ({ label, value, onChange, options }) => (
  <label className="flex flex-col gap-1">
    <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-medium outline-none focus:border-light-primary dark:focus:border-dark-primary"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </label>
);

const TextField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
}> = ({ label, value, onChange, maxLength }) => (
  <label className="flex flex-col gap-1">
    <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
    <input
      type="text"
      required
      maxLength={maxLength}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs outline-none focus:border-light-primary dark:focus:border-dark-primary"
    />
  </label>
);

const NumberField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: number;
}> = ({ label, value, onChange, min, max, step }) => (
  <label className="flex flex-col gap-1">
    <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
    <input
      type="number"
      required
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-mono tabular-nums outline-none focus:border-light-primary dark:focus:border-dark-primary"
    />
  </label>
);

const PreviewStat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
    <span className="text-sm font-semibold font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">{value}</span>
  </div>
);
