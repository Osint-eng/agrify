import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import { AlertCircle, CheckCircle2, FilterX, Loader2, RotateCcw, X } from 'lucide-react';
import { AddFarmModal } from './components/AddFarmModal';
import { AlertSettingsModal } from './components/AlertSettingsModal';
import { AuthScreen } from './components/AuthScreen';
import { ChartExpandModal } from './components/ChartExpandModal';
import { CostsPanel } from './components/CostsPanel';
import { CsvUploadModal } from './components/CsvUploadModal';
import { DataPanel } from './components/DataPanel';
import { GeographyPanel } from './components/GeographyPanel';
import { InsightsPanel } from './components/InsightsPanel';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { ExpandableChartId, OverviewPanel } from './components/OverviewPanel';
import { RoleManagementModal } from './components/RoleManagementModal';
import { ScenariosPanel } from './components/ScenariosPanel';
import { Sidebar } from './components/Sidebar';
import { FloatingTooltip } from './components/Tooltip';
import { TopBar } from './components/TopBar';
import { buildAllKpiTrends } from './data/monthlyTrends';
import {
  DEFAULT_SCENARIO_SLOTS,
  SCENARIOS,
  buildFarmRowsFromRecords,
  computeMetrics,
  createDefaultFilters,
  formatCr,
  haToAcres,
  yieldPerHaToAcre,
} from './data/portfolioData';
import {
  AlertThresholds,
  DEFAULT_ALERT_THRESHOLDS,
  evaluatePortfolioAlerts,
  loadAlertThresholds,
  saveAlertThresholds,
} from './lib/alertThresholds';
import {
  UserProfile,
  clearFarmsCache,
  ensureUserProfile,
  fetchAllFarms,
  isUserBootstrapAdmin,
  removeFarmRecord,
  saveFarmRecord,
  seedInitialFarms,
  uploadFarmRecordsBatch,
  writeFarmsCache,
} from './lib/farmService';
import { ComputedFarmRecord } from './lib/farmValidation';
import { auth } from './lib/firebase';
import {
  Cohort,
  PortfolioFilters,
  ScenarioConfig,
  TabId,
  TooltipData,
} from './types';

const THEME_STORAGE_KEY = 'agrify-dark-mode';
const SCENARIO_STORAGE_KEY = 'agrify-scenario-slots';

function loadInitialDarkMode(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialScenarioSlots(): {
  Base: ScenarioConfig;
  A: ScenarioConfig;
  B: ScenarioConfig;
} {
  try {
    const raw = localStorage.getItem(SCENARIO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.Base && parsed.A && parsed.B) {
        return parsed;
      }
    }
  } catch {
    // Fall back to defaults
  }
  return DEFAULT_SCENARIO_SLOTS;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [farmRecords, setFarmRecords] = useState<ComputedFarmRecord[]>([]);
  const [loadingFarms, setLoadingFarms] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isFromCache, setIsFromCache] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [filters, setFilters] = useState<PortfolioFilters>(() => createDefaultFilters());
  const [maxRainfall, setMaxRainfall] = useState(2500);
  const [maxTemp, setMaxTemp] = useState(40);
  const [pricePct, setPricePct] = useState(0);
  const [yieldPct, setYieldPct] = useState(0);
  const [costPct, setCostPct] = useState(0);
  const [areaPct, setAreaPct] = useState(0);
  const [scenario, setScenario] = useState('baseline');
  const [scenarioSlots, setScenarioSlots] = useState(loadInitialScenarioSlots);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [darkMode, setDarkMode] = useState(loadInitialDarkMode);
  const [expandedChart, setExpandedChart] = useState<ExpandableChartId | null>(null);
  const [addFarmOpen, setAddFarmOpen] = useState(false);
  const [csvUploadOpen, setCsvUploadOpen] = useState(false);
  const [roleManagerOpen, setRoleManagerOpen] = useState(false);
  const [alertSettingsOpen, setAlertSettingsOpen] = useState(false);
  const [alertThresholds, setAlertThresholds] = useState<AlertThresholds>(DEFAULT_ALERT_THRESHOLDS);
  const [toast, setToast] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<TooltipData>({
    visible: false,
    x: 0,
    y: 0,
    label: '',
    value: '',
    color: '#1B5E20',
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Persist scenario slots
  useEffect(() => {
    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify(scenarioSlots));
    } catch {
      // Ignore storage errors
    }
  }, [scenarioSlots]);

  // Load saved alert thresholds for the active signed-in user
  useEffect(() => {
    if (!firebaseUser) {
      setAlertThresholds(DEFAULT_ALERT_THRESHOLDS);
      return;
    }
    setAlertThresholds(loadAlertThresholds(firebaseUser.uid));
  }, [firebaseUser]);

  // Auth readiness listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setUserProfile(null);
        setFarmRecords([]);
        setAuthReady(true);
        return;
      }

      setSyncError(null);
      try {
        const profile = await ensureUserProfile(user);
        setUserProfile(profile);
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Unable to load user profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const isBootstrapAdmin = isUserBootstrapAdmin(firebaseUser);
  const isEditor = Boolean(
    userProfile && userProfile.role === 'editor' && firebaseUser?.emailVerified,
  );

  // Load farms once with cache after authentication; auto-seed once if editor and empty
  useEffect(() => {
    if (!authReady || !firebaseUser || !userProfile) return;
    let active = true;

    async function load() {
      setLoadingFarms(true);
      setSyncError(null);
      try {
        const res = await fetchAllFarms(false);
        if (!active) return;

        if (res.records.length === 0 && isEditor && firebaseUser) {
          const seeded = await seedInitialFarms(firebaseUser.uid);
          if (!active) return;
          setFarmRecords(seeded);
          setIsFromCache(false);
          setToast(`Seeded ${seeded.length} initial portfolio cohort records to Firestore.`);
        } else {
          setFarmRecords(res.records);
          setIsFromCache(res.fromCache);
        }
      } catch (err) {
        if (active) {
          setSyncError(err instanceof Error ? err.message : 'Failed to load farms from Firestore.');
        }
      } finally {
        if (active) setLoadingFarms(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [authReady, firebaseUser, userProfile, isEditor]);

  const handleRefreshData = useCallback(async () => {
    setRefreshing(true);
    setSyncError(null);
    try {
      const res = await fetchAllFarms(true);
      setFarmRecords(res.records);
      setIsFromCache(false);
      setToast(`Synced ${res.records.length} farm records from Firestore.`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to refresh farms.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleSeedDataset = useCallback(async () => {
    if (!firebaseUser) return;
    setSeeding(true);
    setSyncError(null);
    try {
      const seeded = await seedInitialFarms(firebaseUser.uid);
      setFarmRecords(seeded);
      setIsFromCache(false);
      setToast(`Seeded ${seeded.length} initial portfolio records to Firestore.`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to seed dataset.');
    } finally {
      setSeeding(false);
    }
  }, [firebaseUser]);

  // Convert cached Firestore records into in-memory cohorts for fast slider calculation
  const cohorts = useMemo<Cohort[]>(
    () =>
      farmRecords.map((r) => ({
        crop: r.crop,
        region: r.region,
        season: r.season,
        farmer: r.farmerType,
        soil: r.soilType,
        rainfall: r.rainfall,
        temp: r.temp,
        farms: r.farmCount,
        area: r.area,
        tonnes: r.tonnes,
        cost: r.totalCost,
        revenue: r.revenue,
      })),
    [farmRecords],
  );

  const baseMetrics = useMemo(
    () => computeMetrics(filters, 2500, 40, 0, 0, 0, 0, true, cohorts),
    [filters, cohorts],
  );

  const metrics = useMemo(
    () =>
      computeMetrics(
        filters,
        maxRainfall,
        maxTemp,
        pricePct,
        yieldPct,
        costPct,
        areaPct,
        false,
        cohorts,
      ),
    [filters, maxRainfall, maxTemp, pricePct, yieldPct, costPct, areaPct, cohorts],
  );

  const kpiTrends = useMemo(() => buildAllKpiTrends(metrics), [metrics]);

  const alertEvaluation = useMemo(
    () => evaluatePortfolioAlerts(metrics, baseMetrics, kpiTrends, alertThresholds),
    [metrics, baseMetrics, kpiTrends, alertThresholds],
  );

  const evalScenario = useCallback(
    (cfg: ScenarioConfig) =>
      computeMetrics(
        filters,
        maxRainfall,
        maxTemp,
        cfg.pricePct,
        cfg.yieldPct,
        cfg.costPct,
        cfg.areaPct,
        false,
        cohorts,
      ),
    [filters, maxRainfall, maxTemp, cohorts],
  );

  const scenarioAMetrics = useMemo(
    () => evalScenario(scenarioSlots.A),
    [evalScenario, scenarioSlots.A],
  );

  const farmRows = useMemo(
    () =>
      buildFarmRowsFromRecords(
        farmRecords,
        filters,
        maxRainfall,
        maxTemp,
        pricePct,
        yieldPct,
        costPct,
        areaPct,
      ),
    [farmRecords, filters, maxRainfall, maxTemp, pricePct, yieldPct, costPct, areaPct],
  );

  const handleToggleFilter = useCallback(
    <K extends keyof PortfolioFilters>(
      group: K,
      value: PortfolioFilters[K] extends Set<infer U> ? U : never,
    ) => {
      setFilters((prev) => {
        const nextSet = new Set(prev[group]) as Set<unknown>;
        if (nextSet.has(value)) {
          nextSet.delete(value);
        } else {
          nextSet.add(value);
        }
        return {
          ...prev,
          [group]: nextSet,
        };
      });
    },
    [],
  );

  const handleWhatIfChange = useCallback(
    (key: 'pricePct' | 'yieldPct' | 'costPct' | 'areaPct', val: number) => {
      setScenario('custom');
      if (key === 'pricePct') setPricePct(val);
      if (key === 'yieldPct') setYieldPct(val);
      if (key === 'costPct') setCostPct(val);
      if (key === 'areaPct') setAreaPct(val);
    },
    [],
  );

  const handleScenarioChange = useCallback((key: string) => {
    const sc = SCENARIOS[key];
    if (!sc) return;
    setScenario(key);
    setPricePct(sc.pricePct);
    setYieldPct(sc.yieldPct);
    setCostPct(sc.costPct);
    setAreaPct(sc.areaPct);
  }, []);

  const handleResetAll = useCallback(() => {
    setFilters(createDefaultFilters());
    setMaxRainfall(2500);
    setMaxTemp(40);
    handleScenarioChange('baseline');
  }, [handleScenarioChange]);

  const handleSaveCurrentToSlot = useCallback(
    (slot: 'A' | 'B') => {
      setScenarioSlots((prev) => ({
        ...prev,
        [slot]: {
          name: 'Custom',
          pricePct,
          yieldPct,
          costPct,
          areaPct,
        },
      }));
      setToast(`Saved current slider settings to Scenario ${slot}.`);
    },
    [pricePct, yieldPct, costPct, areaPct],
  );

  const handleApplyPresetToSlot = useCallback((slot: 'A' | 'B', preset: ScenarioConfig) => {
    setScenarioSlots((prev) => ({
      ...prev,
      [slot]: { ...preset },
    }));
  }, []);

  const handleAddFarmSubmit = useCallback(
    async (record: ComputedFarmRecord) => {
      if (!firebaseUser) return;
      await saveFarmRecord(record, firebaseUser.uid);
      setFarmRecords((prev) => {
        const next = [record, ...prev.filter((r) => r.id !== record.id)];
        writeFarmsCache(next);
        return next;
      });
      setToast(`Saved ${record.id} (${record.crop} · ${record.region}) to Firestore.`);
    },
    [firebaseUser],
  );

  const handleCsvImport = useCallback(
    async (records: ComputedFarmRecord[]) => {
      if (!firebaseUser) return;
      const count = await uploadFarmRecordsBatch(records, firebaseUser.uid);
      setFarmRecords((prev) => {
        const incomingIds = new Set(records.map((r) => r.id));
        const next = [...records, ...prev.filter((r) => !incomingIds.has(r.id))];
        writeFarmsCache(next);
        return next;
      });
      setToast(`Imported ${count} validated farm records into Firestore.`);
    },
    [firebaseUser],
  );

  const handleDeleteRow = useCallback(async (farmId: string) => {
    await removeFarmRecord(farmId);
    setFarmRecords((prev) => {
      const next = prev.filter((r) => r.id !== farmId);
      writeFarmsCache(next);
      return next;
    });
    setToast(`Deleted record ${farmId} from Firestore.`);
  }, []);

  const handleSignOut = useCallback(async () => {
    clearFarmsCache();
    await signOut(auth);
  }, []);

  const handleResendVerification = useCallback(async () => {
    if (!firebaseUser) return;
    try {
      await sendEmailVerification(firebaseUser);
      setToast('Verification email sent. Check your inbox and refresh after verifying.');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to send verification email.');
    }
  }, [firebaseUser]);

  const handleDownloadCsv = useCallback(() => {
    const headers = [
      'Farm ID',
      'Crop',
      'Season',
      'Region',
      'District',
      'Farmer Type',
      'Soil Type',
      'Area (ac)',
      'Rainfall (mm)',
      'Temp (C)',
      'Yield (t/ac)',
      'Production (t)',
      'Price (INR/t)',
      'Revenue (INR)',
      'Seed (INR)',
      'Fertilizer (INR)',
      'Pesticide (INR)',
      'Labor (INR)',
      'Irrigation (INR)',
      'Net Profit (INR)',
    ];

    const csvLines = [
      headers.join(','),
      ...farmRows.map((r) =>
        [
          r.id,
          r.crop,
          r.season,
          r.region,
          r.district,
          r.farmer,
          r.soil,
          haToAcres(r.area).toFixed(2),
          r.rainfall,
          r.temp,
          yieldPerHaToAcre(r.yield).toFixed(2),
          r.tonnes.toFixed(2),
          Math.round(r.price),
          Math.round(r.revenue),
          Math.round(r.seed),
          Math.round(r.fert),
          Math.round(r.pest),
          Math.round(r.labor),
          Math.round(r.irrig),
          Math.round(r.profit),
        ].join(','),
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agrify_portfolio_snapshot.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setToast(
      `Downloaded CSV snapshot for ${metrics.totalFarms.toLocaleString('en-IN')} farms (${formatCr(metrics.totalRevenue)} revenue, ${formatCr(metrics.totalProfit)} net profit).`,
    );
  }, [farmRows, metrics.totalFarms, metrics.totalRevenue, metrics.totalProfit]);

  const handleTooltip = useCallback(
    (label: string, value: string, color: string, e: React.MouseEvent) => {
      setTooltip({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        label,
        value,
        color,
      });
    },
    [],
  );

  const handleTooltipLeave = useCallback(() => {
    setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-light-primary dark:text-dark-primary" />
        Loading Agrify…
      </div>
    );
  }

  if (!firebaseUser || !userProfile) {
    return (
      <AuthScreen darkMode={darkMode} onToggleDarkMode={() => setDarkMode((d) => !d)} />
    );
  }

  const isEmptyDataset = !loadingFarms && farmRecords.length === 0;
  const isFilteredEmpty = !loadingFarms && farmRecords.length > 0 && metrics.totalFarms === 0;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        filters={filters}
        onToggleFilter={handleToggleFilter}
        maxRainfall={maxRainfall}
        onRainfallChange={setMaxRainfall}
        maxTemp={maxTemp}
        onTempChange={setMaxTemp}
        pricePct={pricePct}
        yieldPct={yieldPct}
        costPct={costPct}
        areaPct={areaPct}
        onWhatIfChange={handleWhatIfChange}
        onResetAll={handleResetAll}
        activeFarmsCount={metrics.totalFarms}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          totalFarms={metrics.totalFarms}
          totalArea={metrics.totalArea}
          scenario={scenario}
          onScenarioChange={handleScenarioChange}
          onReset={handleResetAll}
          onDownloadCsv={handleDownloadCsv}
          onRefreshData={handleRefreshData}
          refreshing={refreshing}
          loadingPreview={loadingPreview}
          onToggleLoadingPreview={() => setLoadingPreview((p) => !p)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenSettings={() => setAlertSettingsOpen(true)}
          activeAlertCount={alertEvaluation.alerts.length}
          userProfile={userProfile}
          isBootstrapAdmin={isBootstrapAdmin}
          onOpenRoleManager={() => setRoleManagerOpen(true)}
          onSignOut={handleSignOut}
        />

        {/* Email verification notice for unverified accounts */}
        {!firebaseUser.emailVerified && (
          <div className="mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-xl bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              Your email is not verified yet. Verify it to unlock editor write permissions.
            </span>
            <button
              type="button"
              onClick={handleResendVerification}
              className="font-semibold underline hover:opacity-80"
            >
              Resend verification email
            </button>
          </div>
        )}

        {/* Sync Error Banner */}
        {syncError && (
          <div
            role="alert"
            className="mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="truncate">{syncError}</span>
            </div>
            <button type="button" onClick={() => setSyncError(null)} className="p-1 shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className="mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-xl bg-light-positive-container dark:bg-dark-positive-container text-light-on-positive-container dark:text-dark-on-positive-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm truncate">{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 hover:opacity-80 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6">
          {loadingPreview || loadingFarms ? (
            <LoadingSkeleton />
          ) : isEmptyDataset && activeTab !== 'data' ? (
            <section className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-10 card-shadow flex flex-col items-center justify-center text-center gap-4">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                Firestore farms collection is empty
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md leading-relaxed">
                {isEditor
                  ? 'Seed the initial 18 portfolio cohorts or upload farm_profit_dashboard_dataset.csv from the Data tab to populate your dashboard.'
                  : 'Ask an editor to seed the initial portfolio dataset or import farm_profit_dashboard_dataset.csv.'}
              </p>
              {isEditor && (
                <div className="flex flex-wrap gap-2 justify-center">
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedDataset}
                    className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90 disabled:opacity-50"
                  >
                    {seeding ? 'Seeding…' : 'Seed Initial Dataset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCsvUploadOpen(true)}
                    className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                  >
                    Upload CSV
                  </button>
                </div>
              )}
            </section>
          ) : isFilteredEmpty ? (
            <section
              aria-label="No matching farms"
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-10 card-shadow flex flex-col items-center justify-center text-center gap-4"
            >
              <span className="w-12 h-12 rounded-full bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container flex items-center justify-center">
                <FilterX className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1 max-w-md">
                <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                  No farms match the active filters
                </h2>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  Try re-enabling a crop, region, season, or widening the rainfall and temperature thresholds.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90 transition-opacity"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset all filters
              </button>
            </section>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewPanel
                  baseMetrics={baseMetrics}
                  metrics={metrics}
                  trends={kpiTrends}
                  alerts={alertEvaluation.alerts}
                  darkMode={darkMode}
                  loadingTrends={refreshing}
                  onOpenSettings={() => setAlertSettingsOpen(true)}
                  onTooltip={handleTooltip}
                  onLeave={handleTooltipLeave}
                  onViewAllInsights={() => setActiveTab('insights')}
                  onExpandChart={setExpandedChart}
                />
              )}

              {activeTab === 'costs' && (
                <CostsPanel
                  metrics={metrics}
                  pricePct={pricePct}
                  yieldPct={yieldPct}
                  costPct={costPct}
                  areaPct={areaPct}
                  onTooltip={handleTooltip}
                  onLeave={handleTooltipLeave}
                />
              )}

              {activeTab === 'geography' && <GeographyPanel metrics={metrics} />}

              {activeTab === 'scenarios' && (
                <ScenariosPanel
                  scenarioSlots={scenarioSlots}
                  onSaveCurrentToSlot={handleSaveCurrentToSlot}
                  onApplyPresetToSlot={handleApplyPresetToSlot}
                  evalScenario={evalScenario}
                  onTooltip={handleTooltip}
                  onLeave={handleTooltipLeave}
                />
              )}

              {activeTab === 'insights' && (
                <InsightsPanel
                  metrics={metrics}
                  baseMetrics={baseMetrics}
                  scenarioAMetrics={scenarioAMetrics}
                />
              )}

              {activeTab === 'data' && (
                <DataPanel
                  rows={farmRows}
                  totalFarms={metrics.totalFarms}
                  firestoreDocCount={farmRecords.length}
                  isEditor={isEditor}
                  isFromCache={isFromCache}
                  onOpenAddFarm={() => setAddFarmOpen(true)}
                  onOpenUploadCsv={() => setCsvUploadOpen(true)}
                  onDeleteRow={handleDeleteRow}
                  onSeedDataset={handleSeedDataset}
                  seeding={seeding}
                />
              )}
            </>
          )}
        </main>
      </div>

      <FloatingTooltip tooltip={tooltip} />
      <ChartExpandModal
        chartId={expandedChart}
        metrics={metrics}
        onClose={() => setExpandedChart(null)}
        onTooltip={handleTooltip}
        onLeave={handleTooltipLeave}
      />
      <AddFarmModal
        open={addFarmOpen}
        onClose={() => setAddFarmOpen(false)}
        onSubmit={handleAddFarmSubmit}
      />
      <CsvUploadModal
        open={csvUploadOpen}
        onClose={() => setCsvUploadOpen(false)}
        onImport={handleCsvImport}
      />
      <RoleManagementModal
        open={roleManagerOpen}
        onClose={() => setRoleManagerOpen(false)}
        onNotify={(msg) => setToast(msg)}
      />
      <AlertSettingsModal
        open={alertSettingsOpen}
        thresholds={alertThresholds}
        metrics={metrics}
        baseMetrics={baseMetrics}
        trends={kpiTrends}
        onClose={() => setAlertSettingsOpen(false)}
        onSave={(next) => {
          const saved = saveAlertThresholds(next, firebaseUser.uid);
          setAlertThresholds(saved);
          setAlertSettingsOpen(false);
          setToast('Saved custom alert thresholds.');
        }}
      />
    </div>
  );
}
