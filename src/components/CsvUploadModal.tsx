import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Loader2, Upload, X } from 'lucide-react';
import { ComputedFarmRecord, CsvParseResult, parseFarmCsv } from '../lib/farmValidation';

interface CsvUploadModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (records: ComputedFarmRecord[]) => Promise<void>;
}

const SAMPLE_TEMPLATE = `Farm ID,Crop,Season,Region,District,Farmer Type,Soil Type,Area (acres),Rainfall (mm),Temp (C),Production (t),Price (INR/t),Seed (INR),Fertilizer (INR),Pesticide (INR),Labor (INR),Irrigation (INR)
CSV-101,Wheat,Rabi,North,Ludhiana,Large,Loamy,20.3,720,21,42.6,22500,26000,45000,19000,36000,18000
CSV-102,Rice,Kharif,East,Bardhaman,Small,Silt,10.1,1680,29,21.5,24000,16000,28000,12000,22000,10000`;

export const CsvUploadModal: React.FC<CsvUploadModalProps> = ({ open, onClose, onImport }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<CsvParseResult | null>(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setFileName(null);
      setParsed(null);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('CSV file must be 5 MB or smaller.');
      return;
    }
    setFileName(file.name);
    const text = await file.text();
    const res = parseFarmCsv(text);
    setParsed(res);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'farm_profit_dashboard_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleConfirmImport = async () => {
    if (!parsed || parsed.validRecords.length === 0) return;
    setError(null);
    setImporting(true);
    try {
      await onImport(parsed.validRecords);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import CSV records.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Upload CSV dataset"
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 card-shadow flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <div>
            <h2 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
              Upload CSV Dataset
            </h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Import farm_profit_dashboard_dataset.csv or any matching CSV. Rows are validated (no nulls or negatives) and derived metrics are computed before writing to Firestore.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CSV upload dialog"
            className="p-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex flex-col gap-3">
          <label className="border-2 border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors">
            <FileSpreadsheet className="w-8 h-8 text-light-primary dark:text-dark-primary" />
            <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              {fileName || 'Click to choose a CSV file'}
            </span>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Max 5 MB · UTF-8 CSV
            </span>
            <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
          </label>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="self-start text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
          >
            Download CSV template
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {parsed && (
          <div className="flex flex-col gap-3">
            <div className="p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-light-positive dark:text-dark-positive">
                <CheckCircle2 className="w-4 h-4" />
                {parsed.validRecords.length} valid rows ready to import
              </span>
              {parsed.rowErrors.length > 0 && (
                <span className="font-semibold text-light-error dark:text-dark-error">
                  {parsed.rowErrors.length} invalid rows skipped
                </span>
              )}
            </div>

            {parsed.rowErrors.length > 0 && (
              <div className="max-h-36 overflow-y-auto p-3 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-xs space-y-1">
                {parsed.rowErrors.slice(0, 12).map((re) => (
                  <div key={re.row} className="text-light-error dark:text-dark-error">
                    <span className="font-mono font-semibold">Row {re.row}:</span> {re.errors.join(' ')}
                  </div>
                ))}
                {parsed.rowErrors.length > 12 && (
                  <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    …and {parsed.rowErrors.length - 12} more rows with validation errors.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-sm font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!parsed || parsed.validRecords.length === 0 || importing}
            onClick={handleConfirmImport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Import {parsed ? parsed.validRecords.length : 0} Records
          </button>
        </div>
      </div>
    </div>
  );
};
