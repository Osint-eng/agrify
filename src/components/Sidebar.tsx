import React from 'react';
import {
  Globe,
  LayoutDashboard,
  Leaf,
  Lightbulb,
  SlidersHorizontal,
  Table2,
  Wallet,
  X,
} from 'lucide-react';
import {
  ALL_CROPS,
  ALL_FARMERS,
  ALL_REGIONS,
  ALL_SEASONS,
  ALL_SOILS,
} from '../data/portfolioData';
import {
  CropName,
  FarmerType,
  PortfolioFilters,
  RegionName,
  SeasonName,
  SoilType,
  TabId,
} from '../types';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  filters: PortfolioFilters;
  onToggleFilter: <K extends keyof PortfolioFilters>(
    group: K,
    value: PortfolioFilters[K] extends Set<infer U> ? U : never,
  ) => void;
  maxRainfall: number;
  onRainfallChange: (val: number) => void;
  maxTemp: number;
  onTempChange: (val: number) => void;
  pricePct: number;
  yieldPct: number;
  costPct: number;
  areaPct: number;
  onWhatIfChange: (key: 'pricePct' | 'yieldPct' | 'costPct' | 'areaPct', val: number) => void;
  onResetAll: () => void;
  activeFarmsCount: number;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'costs', label: 'Costs', icon: Wallet },
  { id: 'geography', label: 'Geography & Season', icon: Globe },
  { id: 'scenarios', label: 'Scenarios', icon: SlidersHorizontal },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
  { id: 'data', label: 'Data', icon: Table2 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  filters,
  onToggleFilter,
  maxRainfall,
  onRainfallChange,
  maxTemp,
  onTempChange,
  pricePct,
  yieldPct,
  costPct,
  areaPct,
  onWhatIfChange,
  onResetAll,
  activeFarmsCount,
  drawerOpen,
  onCloseDrawer,
}) => {
  const formatDelta = (v: number) => `${v > 0 ? '+' : ''}${v}%`;

  return (
    <>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onCloseDrawer}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[280px] shrink-0 min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-6 transition-transform duration-200 overflow-y-auto lg:static lg:translate-x-0 lg:overflow-visible ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-brand-green flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Agrify
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                10,000 Farms
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close filters drawer"
            className="lg:hidden p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav aria-label="Dashboard sections">
          <div role="tablist" aria-orientation="vertical" className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  id={`tab-${id}`}
                  aria-selected={active}
                  aria-controls={`panel-${id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => {
                    onSelectTab(id);
                    onCloseDrawer();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold text-left transition-colors duration-120 whitespace-nowrap ${
                    active
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Portfolio Filters */}
        <section
          className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
          aria-label="Portfolio filters"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Filters
            </span>
            <span className="text-xs font-medium font-mono tabular-nums text-light-primary dark:text-dark-primary">
              {activeFarmsCount.toLocaleString('en-IN')} farms
            </span>
          </div>

          <FilterChipGroup<CropName>
            label="Crop"
            items={ALL_CROPS}
            activeSet={filters.crop}
            onToggle={(v) => onToggleFilter('crop', v)}
          />
          <FilterChipGroup<SeasonName>
            label="Season"
            items={ALL_SEASONS}
            activeSet={filters.season}
            onToggle={(v) => onToggleFilter('season', v)}
          />
          <FilterChipGroup<RegionName>
            label="Region"
            items={ALL_REGIONS}
            activeSet={filters.region}
            onToggle={(v) => onToggleFilter('region', v)}
          />
          <FilterChipGroup<FarmerType>
            label="Farmer Type"
            items={ALL_FARMERS}
            activeSet={filters.farmer}
            onToggle={(v) => onToggleFilter('farmer', v)}
          />
          <FilterChipGroup<SoilType>
            label="Soil Type"
            items={ALL_SOILS}
            activeSet={filters.soil}
            onToggle={(v) => onToggleFilter('soil', v)}
          />

          {/* Climate Sliders */}
          <label className="w-full flex flex-col gap-1.5 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Rainfall (mm)
              </span>
              <span className="text-xs font-medium font-mono tabular-nums text-light-primary dark:text-dark-primary">
                300–{maxRainfall.toLocaleString('en-IN')} mm
              </span>
            </div>
            <input
              type="range"
              min={300}
              max={2500}
              step={50}
              value={maxRainfall}
              onChange={(e) => onRainfallChange(parseInt(e.target.value, 10))}
              className="agrify-slider w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>300</span>
              <span>2,500</span>
            </div>
          </label>

          <label className="w-full flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Temperature (°C)
              </span>
              <span className="text-xs font-medium font-mono tabular-nums text-light-primary dark:text-dark-primary">
                12–{maxTemp} °C
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={40}
              step={1}
              value={maxTemp}
              onChange={(e) => onTempChange(parseInt(e.target.value, 10))}
              className="agrify-slider w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>12 °C</span>
              <span>40 °C</span>
            </div>
          </label>
        </section>

        {/* What-if Adjustments */}
        <section
          className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
          aria-label="What-if Adjustments"
        >
          <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            What-if Adjustments
          </span>

          <WhatIfSlider
            label="Market Price Change"
            value={pricePct}
            displayValue={formatDelta(pricePct)}
            onChange={(v) => onWhatIfChange('pricePct', v)}
          />
          <WhatIfSlider
            label="Yield Change"
            value={yieldPct}
            displayValue={formatDelta(yieldPct)}
            onChange={(v) => onWhatIfChange('yieldPct', v)}
          />
          <WhatIfSlider
            label="Input Cost Change"
            value={costPct}
            displayValue={formatDelta(costPct)}
            onChange={(v) => onWhatIfChange('costPct', v)}
          />
          <WhatIfSlider
            label="Area Change"
            value={areaPct}
            displayValue={formatDelta(areaPct)}
            onChange={(v) => onWhatIfChange('areaPct', v)}
          />

          <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={onResetAll}
              className="text-left text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              Reset all
            </button>
          </div>
        </section>
      </aside>
    </>
  );
};

function FilterChipGroup<T extends string>({
  label,
  items,
  activeSet,
  onToggle,
}: {
  label: string;
  items: T[];
  activeSet: Set<T>;
  onToggle: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Filter by ${label.toLowerCase()}`}>
        {items.map((item) => {
          const active = activeSet.has(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(item)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors duration-120 whitespace-nowrap ${
                active
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const WhatIfSlider: React.FC<{
  label: string;
  value: number;
  displayValue: string;
  onChange: (val: number) => void;
}> = ({ label, value, displayValue, onChange }) => (
  <label className="w-full flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-2">
      <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
        {label}
      </span>
      <span className="text-xs font-medium font-mono tabular-nums text-light-on-secondary-container dark:text-dark-on-secondary-container">
        {displayValue}
      </span>
    </div>
    <input
      type="range"
      min={-30}
      max={30}
      step={1}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
      className="agrify-slider w-full cursor-pointer"
    />
    <div className="flex justify-between text-[11px] font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
      <span>-30%</span>
      <span>+30%</span>
    </div>
  </label>
);
