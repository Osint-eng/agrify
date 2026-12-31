import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { KpiMetricKey, KpiTrendSeries } from '../data/monthlyTrends';
import { ComputedMetrics, formatCr } from '../data/portfolioData';
import {
  AlertThresholds,
  DEFAULT_ALERT_THRESHOLDS,
  THRESHOLD_LIMITS,
  evaluatePortfolioAlerts,
  sanitizeAlertThresholds,
} from '../lib/alertThresholds';

interface AlertSettingsModalProps {
  open: boolean;
  thresholds: AlertThresholds;
  metrics: ComputedMetrics;
  baseMetrics: ComputedMetrics;
  trends: Record<KpiMetricKey, KpiTrendSeries>;
  onClose: () => void;
  onSave: (next: AlertThresholds) => void;
}

export const AlertSettingsModal: React.FC<AlertSettingsModalProps> = ({
  open,
  thresholds,
  metrics,
  baseMetrics,
  trends,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<AlertThresholds>(thresholds);

  useEffect(() => {
    if (open) {
      setDraft(thresholds);
    }
  }, [open, thresholds]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const preview = useMemo(
    () => evaluatePortfolioAlerts(metrics, baseMetrics, trends, sanitizeAlertThresholds(draft)),
    [metrics, baseMetrics, trends, draft],
  );

  if (!open) return null;

  const marginTriggered = preview.alerts.some((a) => a.metric === 'margin');
  const costTriggered = preview.alerts.some((a) => a.metric === 'cost');

  const updateNumber = (
    key: 'marginDropPts' | 'minMarginFloorPct' | 'costSpikePct',
    rawValue: string,
  ) => {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const { min, max } = THRESHOLD_LIMITS[key];
    setDraft((prev) => ({
      ...prev,
      [key]: Math.min(max, Math.max(min, parsed)),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(sanitizeAlertThresholds(draft));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="alert-settings-title"
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-5"
      >
        {/* Header */}
        <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="alert-settings-title"
                className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                Alert Threshold Settings
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Configure warning triggers for Net Profit margin drops and excessive cost spikes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Section 1: Net Profit Margin Drop */}
        <section className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 p-4 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <TrendingDown
                className="w-4 h-4 mt-0.5 text-light-error dark:text-dark-error shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Net Profit Margin Drop
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Current margin: <span className="font-mono font-semibold tabular-nums">{metrics.marginPct.toFixed(1)}%</span>
                  {' · '}
                  <span className="font-mono tabular-nums">
                    {preview.marginVsBasePts >= 0 ? '+' : ''}
                    {preview.marginVsBasePts.toFixed(1)} pts vs base
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <StatusBadge
                enabled={draft.marginDropEnabled}
                triggered={marginTriggered}
              />
              <ToggleSwitch
                checked={draft.marginDropEnabled}
                onChange={(checked) => setDraft((prev) => ({ ...prev, marginDropEnabled: checked }))}
                label="Enable Net Profit margin drop alerts"
              />
            </div>
          </div>

          <div
            className={`flex flex-col gap-3.5 transition-opacity ${
              draft.marginDropEnabled ? 'opacity-100' : 'opacity-45 pointer-events-none'
            }`}
          >
            <ThresholdSliderField
              id="threshold-margin-drop"
              label="Max margin drop (pts)"
              hint="Alert if margin falls more than this vs baseline or last month"
              value={draft.marginDropPts}
              unit="pts"
              min={THRESHOLD_LIMITS.marginDropPts.min}
              max={THRESHOLD_LIMITS.marginDropPts.max}
              step={THRESHOLD_LIMITS.marginDropPts.step}
              onChange={(val) => updateNumber('marginDropPts', String(val))}
            />

            <ThresholdSliderField
              id="threshold-margin-floor"
              label="Minimum margin floor (%)"
              hint="Trigger critical alert if portfolio margin falls below this level"
              value={draft.minMarginFloorPct}
              unit="%"
              min={THRESHOLD_LIMITS.minMarginFloorPct.min}
              max={THRESHOLD_LIMITS.minMarginFloorPct.max}
              step={THRESHOLD_LIMITS.minMarginFloorPct.step}
              onChange={(val) => updateNumber('minMarginFloorPct', String(val))}
            />
          </div>
        </section>

        {/* Section 2: Excessive Cost Spike */}
        <section className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 p-4 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <TrendingUp
                className="w-4 h-4 mt-0.5 text-light-warning dark:text-dark-warning shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Excessive Cost Spike
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Current cost: <span className="font-mono font-semibold tabular-nums">{formatCr(metrics.totalCost)}</span>
                  {' · '}
                  <span className="font-mono tabular-nums">
                    {preview.costVsBasePct >= 0 ? '+' : ''}
                    {preview.costVsBasePct.toFixed(1)}% vs base
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <StatusBadge
                enabled={draft.costSpikeEnabled}
                triggered={costTriggered}
              />
              <ToggleSwitch
                checked={draft.costSpikeEnabled}
                onChange={(checked) => setDraft((prev) => ({ ...prev, costSpikeEnabled: checked }))}
                label="Enable excessive cost spike alerts"
              />
            </div>
          </div>

          <div
            className={`transition-opacity ${
              draft.costSpikeEnabled ? 'opacity-100' : 'opacity-45 pointer-events-none'
            }`}
          >
            <ThresholdSliderField
              id="threshold-cost-spike"
              label="Max cost increase (%)"
              hint="Alert if Total Cost exceeds baseline or prior month by this percentage"
              value={draft.costSpikePct}
              unit="%"
              min={THRESHOLD_LIMITS.costSpikePct.min}
              max={THRESHOLD_LIMITS.costSpikePct.max}
              step={THRESHOLD_LIMITS.costSpikePct.step}
              onChange={(val) => updateNumber('costSpikePct', String(val))}
            />
          </div>
        </section>

        {/* Live preview summary */}
        {preview.alerts.length > 0 ? (
          <div className="rounded-lg border border-light-error/30 dark:border-dark-error/30 bg-light-error-container/45 dark:bg-dark-error-container/30 px-3.5 py-2.5 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-light-error dark:text-dark-error">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {preview.alerts.length} {preview.alerts.length === 1 ? 'alert' : 'alerts'} would trigger on the current view
              </span>
            </div>
            <ul className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-0.5 pl-5 list-disc">
              {preview.alerts.map((alert) => (
                <li key={alert.id}>{alert.title}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-positive-container/40 dark:bg-dark-positive-container/25 px-3.5 py-2.5 flex items-center gap-2 text-xs text-light-positive dark:text-dark-positive">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Current portfolio metrics are within these thresholds.</span>
          </div>
        )}

        {/* Footer actions */}
        <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_ALERT_THRESHOLDS)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset defaults
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              Save Settings
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
};

const ThresholdSliderField: React.FC<{
  id: string;
  label: string;
  hint: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}> = ({ id, label, hint, value, unit, min, max, step, onChange }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-3">
      <label
        htmlFor={id}
        className="text-xs font-medium text-light-on-surface dark:text-dark-on-surface"
      >
        {label}
      </label>
      <div className="flex items-center gap-1 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2 py-1 focus-within:border-light-primary dark:focus-within:border-dark-primary">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-12 bg-transparent text-right text-xs font-mono font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface outline-none"
        />
        <span className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {unit}
        </span>
      </div>
    </div>
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="agrify-slider w-full"
    />
    <div className="flex items-center justify-between gap-2 text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
      <span>{hint}</span>
      <span className="font-mono tabular-nums shrink-0">
        {min}–{max} {unit}
      </span>
    </div>
  </div>
);

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors ${
      checked
        ? 'bg-light-primary dark:bg-dark-primary'
        : 'bg-light-outline/40 dark:bg-dark-outline/40'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white dark:bg-dark-surface-container-lowest shadow-sm transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0.5'
      }`}
    />
  </button>
);

const StatusBadge: React.FC<{ enabled: boolean; triggered: boolean }> = ({
  enabled,
  triggered,
}) => {
  if (!enabled) {
    return (
      <span className="rounded-md px-1.5 py-0.5 text-[10px] font-medium bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Off
      </span>
    );
  }
  if (triggered) {
    return (
      <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error">
        Triggered
      </span>
    );
  }
  return (
    <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold bg-light-positive-container dark:bg-dark-positive-container text-light-positive dark:text-dark-positive">
      OK
    </span>
  );
};
