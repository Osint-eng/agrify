import React from 'react';
import {
  Download,
  Hourglass,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  RotateCcw,
  Settings,
  Shield,
  Sun,
} from 'lucide-react';
import { SCENARIOS, haToAcres } from '../data/portfolioData';
import { UserProfile } from '../lib/farmService';

interface TopBarProps {
  totalFarms: number;
  totalArea: number;
  scenario: string;
  onScenarioChange: (key: string) => void;
  onReset: () => void;
  onDownloadCsv: () => void;
  onRefreshData: () => void;
  refreshing: boolean;
  loadingPreview: boolean;
  onToggleLoadingPreview: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenDrawer: () => void;
  onOpenSettings: () => void;
  activeAlertCount: number;
  userProfile: UserProfile;
  isBootstrapAdmin: boolean;
  onOpenRoleManager: () => void;
  onSignOut: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  totalFarms,
  totalArea,
  scenario,
  onScenarioChange,
  onReset,
  onDownloadCsv,
  onRefreshData,
  refreshing,
  loadingPreview,
  onToggleLoadingPreview,
  darkMode,
  onToggleDarkMode,
  onOpenDrawer,
  onOpenSettings,
  activeAlertCount,
  userProfile,
  isBootstrapAdmin,
  onOpenRoleManager,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open filters and navigation"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
          Agrify
        </h1>
        <span className="hidden xl:inline text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          {totalFarms.toLocaleString('en-IN')} farms · {Math.round(haToAcres(totalArea)).toLocaleString('en-IN')} ac
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Scenario preset"
          value={scenario === 'custom' ? 'custom' : scenario}
          onChange={(e) => {
            if (e.target.value !== 'custom') onScenarioChange(e.target.value);
          }}
          className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-medium px-3 py-2 focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary outline-none"
        >
          {Object.entries(SCENARIOS).map(([key, sc]) => (
            <option key={key} value={key}>
              Scenario: {sc.label}
            </option>
          ))}
          {scenario === 'custom' && (
            <option value="custom">Scenario: Custom Adjustments</option>
          )}
        </select>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors text-[13px] font-semibold whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </button>

        <button
          type="button"
          onClick={onDownloadCsv}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity text-[13px] font-semibold whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download CSV
        </button>

        <button
          type="button"
          onClick={onRefreshData}
          disabled={refreshing}
          title="Refresh data from Firestore"
          aria-label="Refresh data from Firestore"
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-pressed={loadingPreview}
          title="Preview loading skeletons"
          aria-label="Preview loading skeletons"
          onClick={onToggleLoadingPreview}
          className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 ${
            loadingPreview
              ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
          }`}
        >
          <Hourglass className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleDarkMode}
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title={
            activeAlertCount > 0
              ? `Alert settings (${activeAlertCount} active)`
              : 'Alert threshold settings'
          }
          aria-label={
            activeAlertCount > 0
              ? `Open alert settings, ${activeAlertCount} active alerts`
              : 'Open alert threshold settings'
          }
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0"
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          {activeAlertCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-error dark:bg-dark-error ring-2 ring-light-surface-container-lowest dark:ring-dark-surface-container-lowest"
            />
          )}
        </button>

        <div className="h-6 w-px bg-light-outline-variant dark:bg-dark-outline-variant mx-1 hidden sm:block" />

        <div className="flex items-center gap-2">
          <div className="hidden md:flex flex-col leading-tight text-right">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface truncate max-w-[140px]">
              {userProfile.displayName}
            </span>
            <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant capitalize">
              {userProfile.role}
            </span>
          </div>

          {isBootstrapAdmin && (
            <button
              type="button"
              onClick={onOpenRoleManager}
              title="Manage team roles"
              aria-label="Manage team roles"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
