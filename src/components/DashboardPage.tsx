import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Database,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { formatIsoToDotDate } from '../utils/dateHelpers';
import { FirebaseDailyHistoryEntry } from '../utils/firebaseSync';

interface DashboardPageProps {
  onOpenTehsilReport: () => void;
  onOpenSuthraReport: () => void;
  firebaseSyncing: boolean;
  lastCloudSyncLabel: string | null;
  cloudHistory: FirebaseDailyHistoryEntry[];
  onSaveAllToFirebase: () => void;
  onRestoreHistoryEntry: (entry: FirebaseDailyHistoryEntry) => void;
  onDeleteHistoryEntry: (recordId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenTehsilReport,
  onOpenSuthraReport,
  firebaseSyncing,
  lastCloudSyncLabel,
  cloudHistory,
  onSaveAllToFirebase,
  onRestoreHistoryEntry,
  onDeleteHistoryEntry,
}) => {
  const [dateFilter, setDateFilter] = useState('');

  const filteredHistory = useMemo(() => {
    if (!dateFilter) return cloudHistory;
    return cloudHistory.filter((entry) => entry.reportDateIso === dateFilter);
  }, [cloudHistory, dateFilter]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-12 space-y-5">
      {/* Report Launch Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenTehsilReport}
          className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-sm sm:text-base shadow-sm active:scale-[0.98] transition whitespace-nowrap shrink-0"
        >
          <Building2 className="w-5 h-5 shrink-0 text-amber-300" />
          <span className="truncate">Tehsil-Wise Daily Dogs Culling Report</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenSuthraReport}
          className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm sm:text-base shadow-sm active:scale-[0.98] transition whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="w-5 h-5 shrink-0 text-amber-300" />
          <span className="truncate">Daily Suthra Punjab Report</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Date-Wise Daily Report Section */}
      <section
        aria-label="Date-Wise Daily Report"
        className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 text-balance">
              Date-Wise Daily Report
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {filteredHistory.length}{' '}
              {filteredHistory.length === 1 ? 'record' : 'records'} stored in
              Firebase (numeric counts &amp; dates only)
              {lastCloudSyncLabel ? ` · Last saved ${lastCloudSyncLabel}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <label htmlFor="dashboardDateFilter" className="sr-only">
                Filter by Report Date
              </label>
              <input
                id="dashboardDateFilter"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by Report Date"
                className="min-h-[44px] rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  aria-label="Clear date filter"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={firebaseSyncing}
              onClick={onSaveAllToFirebase}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm shadow-sm active:scale-[0.98] transition whitespace-nowrap"
            >
              {firebaseSyncing ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0 text-amber-300" />
              ) : (
                <Database className="w-4 h-4 shrink-0 text-amber-300" />
              )}
              <span>
                {firebaseSyncing ? 'Saving Data...' : 'Save Data to Firebase'}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          {filteredHistory.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-xs sm:text-sm text-slate-600 text-center">
              {dateFilter ? (
                <span>
                  No saved report found for{' '}
                  <span className="font-bold text-slate-800 tabular-nums">
                    {formatIsoToDotDate(dateFilter)}
                  </span>
                  .
                </span>
              ) : (
                <span>
                  No date-wise records saved yet. Open a report above or tap{' '}
                  <span className="font-bold text-slate-800">
                    Save Data to Firebase
                  </span>{' '}
                  to record today&apos;s data.
                </span>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[640px] border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-3 px-3.5 text-left font-bold">Date</th>
                    <th className="py-3 px-3.5 text-left font-bold">Report</th>
                    <th className="py-3 px-3.5 text-right font-bold">
                      Prev Year
                    </th>
                    <th className="py-3 px-3.5 text-right font-bold">
                      Curr Prior
                    </th>
                    <th className="py-3 px-3.5 text-right font-bold text-emerald-800">
                      Today
                    </th>
                    <th className="py-3 px-3.5 text-right font-extrabold text-slate-900">
                      Grand Total
                    </th>
                    <th className="py-3 px-3.5 text-right font-bold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3.5 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatIsoToDotDate(entry.reportDateIso)}
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="font-extrabold text-slate-900">
                          {entry.reportType === 'tehsil'
                            ? 'Tehsil-Wise District Jhang'
                            : entry.reportType === 'suthra'
                            ? 'Daily Suthra Punjab Report'
                            : entry.lgOrDistrictName || entry.title}
                        </div>
                        {entry.tehsilBreakdownSummary && (
                          <div className="text-[11px] text-slate-500 truncate max-w-md mt-0.5">
                            {entry.tehsilBreakdownSummary}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-right font-semibold text-slate-700 tabular-nums">
                        {entry.prevYearVal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3.5 text-right font-semibold text-slate-700 tabular-nums">
                        {entry.currYearVal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3.5 text-right font-extrabold text-emerald-700 tabular-nums">
                        {entry.todayVal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3.5 text-right font-black text-slate-900 tabular-nums">
                        {entry.grandTotal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRestoreHistoryEntry(entry)}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition"
                          >
                            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                            <span>Load</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteHistoryEntry(entry.id)}
                            aria-label={`Delete ${entry.reportDateIso} record`}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
