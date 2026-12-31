import React from 'react';
import {
  ALL_REGIONS,
  ALL_SEASONS,
  ComputedMetrics,
  DISTRICTS,
  formatCr,
  haToAcres,
} from '../data/portfolioData';

export const GeographyPanel: React.FC<{ metrics: ComputedMetrics }> = ({ metrics }) => {
  const activeRegions = ALL_REGIONS.map((k) => metrics.byRegion[k]).filter((r) => r.farms > 0);
  const maxProfit = Math.max(1, ...activeRegions.map((r) => Math.max(0, r.profit)));

  return (
    <div role="tabpanel" id="panel-geography" aria-labelledby="tab-geography" className="flex flex-col gap-6">
      {/* Regional Performance Cards */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header>
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Regional &amp; Seasonal Performance
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Farm count, cultivated area, and net profit across India&apos;s 5 major agro-climatic zones
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeRegions.map((r) => {
            const mgn = r.revenue > 0 ? (r.profit / r.revenue) * 100 : 0;
            const roi = r.cost > 0 ? (r.profit / r.cost) * 100 : 0;
            const shareW = Math.max(6, Math.round((Math.max(0, r.profit) / maxProfit) * 100));

            return (
              <div
                key={r.region}
                className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {r.region}
                  </span>
                  <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {DISTRICTS[r.region]} Hub
                  </span>
                </div>
                <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {r.farms.toLocaleString('en-IN')} farms · {Math.round(haToAcres(r.area)).toLocaleString('en-IN')} ac
                </span>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-headline text-xl font-bold tabular-nums text-light-primary dark:text-dark-primary">
                    {formatCr(r.profit)}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {mgn.toFixed(1)}% margin · {Math.round(roi)}% ROI
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-green dark:bg-dark-primary transition-all duration-200"
                    style={{ width: `${shareW}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* Regional × Season Matrix */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header>
          <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
            Net Profit by Region &amp; Season
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Distribution of profit across Kharif, Rabi, and Zaid cropping cycles (₹ Cr)
          </p>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th className="py-2.5 px-3 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Region
                </th>
                {ALL_SEASONS.map((s) => (
                  <th
                    key={s}
                    className="py-2.5 px-3 text-xs font-semibold text-right text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {s}
                  </th>
                ))}
                <th className="py-2.5 px-3 text-xs font-semibold text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Total Profit
                </th>
                <th className="py-2.5 px-3 text-xs font-semibold text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Avg Yield
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {activeRegions.map((r) => (
                <tr
                  key={r.region}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                >
                  <td className="py-2.5 px-3 text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {r.region}
                  </td>
                  {ALL_SEASONS.map((s) => (
                    <td
                      key={s}
                      className="py-2.5 px-3 text-sm font-mono tabular-nums text-right text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {r.seasons[s] > 0 ? formatCr(r.seasons[s]) : '—'}
                    </td>
                  ))}
                  <td className="py-2.5 px-3 text-sm font-mono font-semibold tabular-nums text-right text-light-primary dark:text-dark-primary">
                    {formatCr(r.profit)}
                  </td>
                  <td className="py-2.5 px-3 text-sm font-mono tabular-nums text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {r.area > 0 ? `${(r.tonnes / haToAcres(r.area)).toFixed(1)} t/ac` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
};
