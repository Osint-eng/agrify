import React, { useState } from 'react';
import { BookmarkPlus } from 'lucide-react';
import {
  ComputedMetrics,
  SCENARIO_PRESETS,
  formatCr,
} from '../data/portfolioData';
import { ScenarioConfig, TooltipHandler } from '../types';
import {
  ProfitTornadoChart,
  ScenarioGroupedBarChart,
  TornadoDriver,
} from './ScenarioCharts';

interface ScenariosPanelProps {
  scenarioSlots: { Base: ScenarioConfig; A: ScenarioConfig; B: ScenarioConfig };
  onSaveCurrentToSlot: (slot: 'A' | 'B') => void;
  onApplyPresetToSlot: (slot: 'A' | 'B', preset: ScenarioConfig) => void;
  evalScenario: (cfg: ScenarioConfig) => ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}

export const ScenariosPanel: React.FC<ScenariosPanelProps> = ({
  scenarioSlots,
  onSaveCurrentToSlot,
  onApplyPresetToSlot,
  evalScenario,
  onTooltip,
  onLeave,
}) => {
  const [targetSlot, setTargetSlot] = useState<'A' | 'B'>('A');

  const mBase = evalScenario(scenarioSlots.Base);
  const mA = evalScenario(scenarioSlots.A);
  const mB = evalScenario(scenarioSlots.B);

  const tornadoDrivers: TornadoDriver[] = [
    {
      name: 'Market Price (±10%)',
      low: evalScenario({ name: 'L', pricePct: -10, yieldPct: 0, costPct: 0, areaPct: 0 }).totalProfit - mBase.totalProfit,
      high: evalScenario({ name: 'H', pricePct: 10, yieldPct: 0, costPct: 0, areaPct: 0 }).totalProfit - mBase.totalProfit,
    },
    {
      name: 'Crop Yield (±10%)',
      low: evalScenario({ name: 'L', pricePct: 0, yieldPct: -10, costPct: 0, areaPct: 0 }).totalProfit - mBase.totalProfit,
      high: evalScenario({ name: 'H', pricePct: 0, yieldPct: 10, costPct: 0, areaPct: 0 }).totalProfit - mBase.totalProfit,
    },
    {
      name: 'Cultivated Area (±10%)',
      low: evalScenario({ name: 'L', pricePct: 0, yieldPct: 0, costPct: 0, areaPct: -10 }).totalProfit - mBase.totalProfit,
      high: evalScenario({ name: 'H', pricePct: 0, yieldPct: 0, costPct: 0, areaPct: 10 }).totalProfit - mBase.totalProfit,
    },
    {
      name: 'Input Cost (±10%)',
      low: evalScenario({ name: 'L', pricePct: 0, yieldPct: 0, costPct: 10, areaPct: 0 }).totalProfit - mBase.totalProfit,
      high: evalScenario({ name: 'H', pricePct: 0, yieldPct: 0, costPct: -10, areaPct: 0 }).totalProfit - mBase.totalProfit,
    },
  ];

  const rows: Array<{
    label: string;
    baseStr: string;
    aStr: string;
    aVal: number;
    bStr: string;
    bVal: number;
    refVal: number;
    inverse?: boolean;
    hideDelta?: boolean;
  }> = [
    {
      label: 'Revenue',
      baseStr: formatCr(mBase.totalRevenue),
      aStr: formatCr(mA.totalRevenue),
      aVal: mA.totalRevenue,
      bStr: formatCr(mB.totalRevenue),
      bVal: mB.totalRevenue,
      refVal: mBase.totalRevenue,
    },
    {
      label: 'Cost',
      baseStr: formatCr(mBase.totalCost),
      aStr: formatCr(mA.totalCost),
      aVal: mA.totalCost,
      bStr: formatCr(mB.totalCost),
      bVal: mB.totalCost,
      refVal: mBase.totalCost,
      inverse: true,
    },
    {
      label: 'Net Profit',
      baseStr: formatCr(mBase.totalProfit),
      aStr: formatCr(mA.totalProfit),
      aVal: mA.totalProfit,
      bStr: formatCr(mB.totalProfit),
      bVal: mB.totalProfit,
      refVal: mBase.totalProfit,
    },
    {
      label: 'Margin %',
      baseStr: `${mBase.marginPct.toFixed(1)}%`,
      aStr: `${mA.marginPct.toFixed(1)}%`,
      aVal: mA.marginPct,
      bStr: `${mB.marginPct.toFixed(1)}%`,
      bVal: mB.marginPct,
      refVal: mBase.marginPct,
    },
    {
      label: 'ROI %',
      baseStr: `${Math.round(mBase.roiPct)}%`,
      aStr: `${Math.round(mA.roiPct)}%`,
      aVal: mA.roiPct,
      bStr: `${Math.round(mB.roiPct)}%`,
      bVal: mB.roiPct,
      refVal: mBase.roiPct,
    },
    {
      label: 'Loss-making farms',
      baseStr: mBase.lossFarms.toLocaleString('en-IN'),
      aStr: mA.lossFarms.toLocaleString('en-IN'),
      aVal: mA.lossFarms,
      bStr: mB.lossFarms.toLocaleString('en-IN'),
      bVal: mB.lossFarms,
      refVal: mBase.lossFarms,
      hideDelta: true,
    },
  ];

  return (
    <div role="tabpanel" id="panel-scenarios" aria-labelledby="tab-scenarios" className="flex flex-col gap-6">
      {/* Header & Presets */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-light-on-surface dark:text-dark-on-surface">
              <span className="w-2.5 h-2.5 rounded-full bg-light-on-surface-variant dark:bg-dark-on-surface-variant" />
              Base (Gray)
            </span>
            <span className="inline-flex items-center gap-1.5 text-crop-cotton">
              <span className="w-2.5 h-2.5 rounded-full bg-crop-cotton" />
              Scenario A: {scenarioSlots.A.name}
            </span>
            <span className="inline-flex items-center gap-1.5 text-crop-maize">
              <span className="w-2.5 h-2.5 rounded-full bg-crop-maize" />
              Scenario B: {scenarioSlots.B.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Target scenario slot"
              value={targetSlot}
              onChange={(e) => setTargetSlot(e.target.value as 'A' | 'B')}
              className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium px-3 py-2 outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              <option value="A">Target: Scenario A</option>
              <option value="B">Target: Scenario B</option>
            </select>
            <button
              type="button"
              onClick={() => onSaveCurrentToSlot(targetSlot)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
              Save current settings
            </button>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
            Apply preset to Scenario {targetSlot}:
          </span>
          {Object.entries(SCENARIO_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => onApplyPresetToSlot(targetSlot, preset)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-primary-container dark:hover:bg-dark-primary-container hover:text-light-on-primary-container dark:hover:text-dark-on-primary-container transition-colors whitespace-nowrap"
            >
              {key === 'drought'
                ? 'Drought (yield −20%)'
                : key === 'crash'
                  ? 'Price Crash (price −15%)'
                  : key === 'inflation'
                    ? 'Input Inflation (cost +20%)'
                    : 'Best Case'}
            </button>
          ))}
        </div>
      </article>

      {/* Comparison Matrix */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header>
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Scenario Comparison Matrix
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Side-by-side financial impact across Base, Scenario A, and Scenario B
          </p>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th className="py-2.5 px-3 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Metric
                </th>
                <th className="py-2.5 px-3 text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  <div>Base (Gray)</div>
                  <ConfigReadout cfg={scenarioSlots.Base} />
                </th>
                <th className="py-2.5 px-3 text-xs font-semibold text-crop-cotton">
                  <div>Scenario A: {scenarioSlots.A.name}</div>
                  <ConfigReadout cfg={scenarioSlots.A} />
                </th>
                <th className="py-2.5 px-3 text-xs font-semibold text-crop-maize">
                  <div>Scenario B: {scenarioSlots.B.name}</div>
                  <ConfigReadout cfg={scenarioSlots.B} />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {rows.map((r) => (
                <tr key={r.label} className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60 transition-colors">
                  <td className="py-3 px-3 text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {r.label}
                  </td>
                  <td className="py-3 px-3 text-sm font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {r.baseStr}
                  </td>
                  <td className="py-3 px-3 text-sm font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {r.aStr}
                    {!r.hideDelta && <DeltaText val={r.aVal} refVal={r.refVal} inverse={r.inverse} />}
                  </td>
                  <td className="py-3 px-3 text-sm font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {r.bStr}
                    {!r.hideDelta && <DeltaText val={r.bVal} refVal={r.refVal} inverse={r.inverse} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Base vs Scenario A vs Scenario B
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Grouped comparison of Revenue, Cost, and Net Profit (₹ Cr)
            </p>
          </header>
          <ScenarioGroupedBarChart
            mBase={mBase}
            mA={mA}
            mB={mB}
            onTooltip={onTooltip}
            onLeave={onLeave}
          />
        </article>

        <article className="h-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
          <header>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Profit Sensitivity (±10%)
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Tornado impact on Net Profit when shifting Price, Yield, Cost, or Area by ±10%
            </p>
          </header>
          <ProfitTornadoChart
            drivers={tornadoDrivers}
            onTooltip={onTooltip}
            onLeave={onLeave}
          />
        </article>
      </div>
    </div>
  );
};

const ConfigReadout: React.FC<{ cfg: ScenarioConfig }> = ({ cfg }) => {
  const fmt = (n: number) => `${n >= 0 ? '+' : ''}${n}%`;
  return (
    <div className="text-[11px] font-normal font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 whitespace-nowrap">
      P {fmt(cfg.pricePct)} · Y {fmt(cfg.yieldPct)} · C {fmt(cfg.costPct)} · A {fmt(cfg.areaPct)}
    </div>
  );
};

const DeltaText: React.FC<{ val: number; refVal: number; inverse?: boolean }> = ({
  val,
  refVal,
  inverse = false,
}) => {
  const pct = refVal !== 0 ? ((val - refVal) / Math.abs(refVal)) * 100 : 0;
  if (Math.abs(pct) < 0.05) {
    return (
      <span className="ml-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
        (0.0%)
      </span>
    );
  }
  const good = inverse ? pct < 0 : pct > 0;
  return (
    <span
      className={`ml-2 text-xs font-medium ${
        good ? 'text-light-positive dark:text-dark-positive' : 'text-light-error dark:text-dark-error'
      }`}
    >
      ({pct > 0 ? '+' : ''}{pct.toFixed(1)}%)
    </span>
  );
};
