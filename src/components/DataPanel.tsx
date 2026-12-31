import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Database,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { CROPS, haToAcres, yieldPerHaToAcre } from '../data/portfolioData';
import { FarmDataRow } from '../types';

const COLUMNS: Array<{ key: keyof FarmDataRow; label: string; align: 'left' | 'right' }> = [
  { key: 'id', label: 'Farm ID', align: 'left' },
  { key: 'crop', label: 'Crop', align: 'left' },
  { key: 'season', label: 'Season', align: 'left' },
  { key: 'region', label: 'Region', align: 'left' },
  { key: 'district', label: 'District', align: 'left' },
  { key: 'farmer', label: 'Farmer Type', align: 'left' },
  { key: 'soil', label: 'Soil Type', align: 'left' },
  { key: 'area', label: 'Area (ac)', align: 'right' },
  { key: 'rainfall', label: 'Rainfall (mm)', align: 'right' },
  { key: 'temp', label: 'Temp (°C)', align: 'right' },
  { key: 'yield', label: 'Yield (t/ac)', align: 'right' },
  { key: 'tonnes', label: 'Production (t)', align: 'right' },
  { key: 'price', label: 'Price (₹/t)', align: 'right' },
  { key: 'revenue', label: 'Revenue (₹)', align: 'right' },
  { key: 'seed', label: 'Seed (₹)', align: 'right' },
  { key: 'fert', label: 'Fertilizer (₹)', align: 'right' },
  { key: 'pest', label: 'Pesticide (₹)', align: 'right' },
  { key: 'labor', label: 'Labor (₹)', align: 'right' },
  { key: 'irrig', label: 'Irrigation (₹)', align: 'right' },
  { key: 'profit', label: 'Net Profit (₹)', align: 'right' },
];

interface DataPanelProps {
  rows: FarmDataRow[];
  totalFarms: number;
  firestoreDocCount: number;
  isEditor: boolean;
  isFromCache: boolean;
  onOpenAddFarm: () => void;
  onOpenUploadCsv: () => void;
  onDeleteRow: (id: string) => void;
  onSeedDataset: () => void;
  seeding: boolean;
}

export const DataPanel: React.FC<DataPanelProps> = ({
  rows,
  totalFarms,
  firestoreDocCount,
  isEditor,
  isFromCache,
  onOpenAddFarm,
  onOpenUploadCsv,
  onDeleteRow,
  onSeedDataset,
  seeding,
}) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<keyof FarmDataRow>('profit');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const processed = useMemo(() => {
    const q = search.toLowerCase().trim();
    const filtered = q
      ? rows.filter(
          (r) =>
            r.id.toLowerCase().includes(q) ||
            r.crop.toLowerCase().includes(q) ||
            r.region.toLowerCase().includes(q) ||
            r.district.toLowerCase().includes(q) ||
            r.season.toLowerCase().includes(q),
        )
      : rows;

    return [...filtered].sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(processed.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = processed.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: keyof FarmDataRow) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  return (
    <div role="tabpanel" id="panel-data" aria-labelledby="tab-data" className="flex flex-col gap-6">
      {/* Data-Quality Banner */}
      <div className="rounded-xl bg-light-positive-container dark:bg-dark-positive-container text-light-on-positive-container dark:text-dark-on-positive-container border border-light-outline-variant dark:border-dark-outline-variant px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="text-[13px] font-semibold font-mono tabular-nums">
            {firestoreDocCount} Firestore records · {totalFarms.toLocaleString('en-IN')} farms represented · {isFromCache ? 'cached in memory' : 'synced from Firestore'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEditor ? (
            <>
              {firestoreDocCount === 0 && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={onSeedDataset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" />
                  {seeding ? 'Seeding…' : 'Seed Initial Dataset'}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenUploadCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold hover:opacity-90"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload CSV
              </button>
              <button
                type="button"
                onClick={onOpenAddFarm}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-green text-white text-xs font-semibold hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Farm Record
              </button>
            </>
          ) : (
            <span className="text-xs font-medium">Read-only viewer access</span>
          )}
        </div>
      </div>

      {/* 20-column Table Card */}
      <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Farm-Level Analytics Table (20 Columns)
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Searchable, sortable 20-column dataset cached from Firestore and recalculated live in memory
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search farm, crop, district…"
                className="pl-8 pr-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-xs font-medium disabled:opacity-40 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                Prev
              </button>
              <span className="text-xs font-mono tabular-nums px-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-xs font-medium disabled:opacity-40 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </header>

        <div className="overflow-x-auto max-h-[540px] overflow-y-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="sticky top-0 z-10 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                {COLUMNS.map((col) => {
                  const isSorted = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      className={`py-2.5 px-3 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                      >
                        {col.label}
                        {isSorted &&
                          (sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3 h-3" aria-hidden="true" />
                          ))}
                      </button>
                    </th>
                  );
                })}
                {isEditor && (
                  <th className="py-2.5 px-3 text-xs font-semibold text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={COLUMNS.length + (isEditor ? 1 : 0)}
                    className="py-10 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {search
                      ? `No farm rows match "${search}".`
                      : 'No farm records in Firestore yet. Editors can seed the initial dataset, add a record, or upload a CSV.'}
                  </td>
                </tr>
              ) : (
                pageRows.map((r) => {
                  const cropMeta = CROPS[r.crop];
                  const profitClass =
                    r.profit >= 0
                      ? 'bg-light-positive-container/40 dark:bg-dark-positive-container/40 text-light-positive dark:text-dark-positive'
                      : 'bg-light-error-container/40 dark:bg-dark-error-container/40 text-light-error dark:text-dark-error';

                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                    >
                      <td className="py-2 px-3 text-xs font-mono font-medium tabular-nums">{r.id}</td>
                      <td className="py-2 px-3 text-xs font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${cropMeta.bgClass}`} />
                          {r.crop}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-xs">{r.season}</td>
                      <td className="py-2 px-3 text-xs">{r.region}</td>
                      <td className="py-2 px-3 text-xs">{r.district}</td>
                      <td className="py-2 px-3 text-xs">{r.farmer}</td>
                      <td className="py-2 px-3 text-xs">{r.soil}</td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">{haToAcres(r.area).toFixed(1)}</td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">{r.rainfall}</td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">{r.temp}</td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">{yieldPerHaToAcre(r.yield).toFixed(1)}</td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">{r.tonnes.toFixed(1)}</td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.price).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.revenue).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.seed).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.fert).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.pest).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.labor).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 px-3 text-xs font-mono tabular-nums text-right">
                        ₹{Math.round(r.irrig).toLocaleString('en-IN')}
                      </td>
                      <td className={`py-2 px-3 text-xs font-mono font-semibold tabular-nums text-right ${profitClass}`}>
                        ₹{Math.round(r.profit).toLocaleString('en-IN')}
                      </td>
                      {isEditor && (
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteRow(r.id)}
                            aria-label={`Delete ${r.id}`}
                            className="p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
};
