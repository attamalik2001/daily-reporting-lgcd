import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { formatIsoToDotDate } from '../utils/dateHelpers';
import { FirebaseDailyHistoryEntry } from '../utils/firebaseSync';

const DEFAULT_VISIBLE_REPORTS = 10;

interface DashboardPageProps {
  onOpenTehsilReport: () => void;
  onOpenSuthraReport: () => void;
  lastCloudSyncLabel: string | null;
  cloudHistory: FirebaseDailyHistoryEntry[];
  onRestoreHistoryEntry: (entry: FirebaseDailyHistoryEntry) => void;
  onDeleteHistoryEntry: (recordId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenTehsilReport,
  onOpenSuthraReport,
  lastCloudSyncLabel,
  cloudHistory,
  onRestoreHistoryEntry,
  onDeleteHistoryEntry,
}) => {
  const [dateFilter, setDateFilter] = useState('');
  const [showAllReports, setShowAllReports] = useState(false);

  const filteredHistory = useMemo(() => {
    if (!dateFilter) return cloudHistory;
    return cloudHistory.filter((entry) => entry.reportDateIso === dateFilter);
  }, [cloudHistory, dateFilter]);

  const hasMoreThanDefault =
    !dateFilter && filteredHistory.length > DEFAULT_VISIBLE_REPORTS;

  const visibleHistory = useMemo(() => {
    if (dateFilter || showAllReports) return filteredHistory;
    return filteredHistory.slice(0, DEFAULT_VISIBLE_REPORTS);
  }, [dateFilter, filteredHistory, showAllReports]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-12 space-y-5">
      {/* Report Launch Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenTehsilReport}
          className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-sm sm:text-base shadow-sm active:scale-[0.98] transition whitespace-nowrap shrink-0"
        >
          <Building2 className="w-5 h-5 shrink-0 text-amber-300" />
          <span className="truncate">Tehsil-Wise Daily Dogs Culling Report</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenSuthraReport}
          className="w-full sm:w-auto min-h-[52px] inline-flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 text-white font-extrabold text-sm sm:text-base shadow-sm active:scale-[0.98] transition whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="w-5 h-5 shrink-0 text-amber-300" />
          <span className="truncate">Daily Suthra Punjab Report</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Date-Wise Daily Report Section */}
      <section
        aria-label="Date-Wise Daily Report"
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 text-balance">
              Date-Wise Daily Report
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {hasMoreThanDefault && !showAllReports ? (
                <>
                  Showing last {visibleHistory.length} of{' '}
                  {filteredHistory.length} records stored in Firebase (numeric
                  counts &amp; dates only)
                </>
              ) : (
                <>
                  {filteredHistory.length}{' '}
                  {filteredHistory.length === 1 ? 'record' : 'records'} stored in
                  Firebase (numeric counts &amp; dates only)
                </>
              )}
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
                className="min-h-[44px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  aria-label="Clear date filter"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4">
          {visibleHistory.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 text-center">
              {dateFilter ? (
                <span>
                  No saved report found for{' '}
                  <span className="font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    {formatIsoToDotDate(dateFilter)}
                  </span>
                  .
                </span>
              ) : (
                <span>
                  No date-wise records saved yet. Open a report above to record
                  and save today&apos;s data.
                </span>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[640px] border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-3.5 text-left font-bold">Date</th>
                      <th className="py-3 px-3.5 text-left font-bold">Report</th>
                      <th className="py-3 px-3.5 text-right font-bold">
                        Prev Year
                      </th>
                      <th className="py-3 px-3.5 text-right font-bold">
                        Curr Prior
                      </th>
                      <th className="py-3 px-3.5 text-right font-bold text-emerald-800 dark:text-emerald-400">
                        Today
                      </th>
                      <th className="py-3 px-3.5 text-right font-extrabold text-slate-900 dark:text-slate-100">
                        Grand Total
                      </th>
                      <th className="py-3 px-3.5 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {visibleHistory.map((entry) => (
                      <tr
                        key={entry.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-3.5 font-bold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                          {formatIsoToDotDate(entry.reportDateIso)}
                        </td>
                        <td className="py-3 px-3.5">
                          <div className="font-extrabold text-slate-900 dark:text-slate-100">
                            {entry.reportType === 'tehsil'
                              ? 'Tehsil-Wise District Jhang'
                              : entry.reportType === 'suthra'
                              ? 'Daily Suthra Punjab Report'
                              : entry.lgOrDistrictName || entry.title}
                          </div>
                          {entry.tehsilBreakdownSummary && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-md mt-0.5">
                              {entry.tehsilBreakdownSummary}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3.5 text-right font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                          {entry.prevYearVal.toLocaleString()}
                        </td>
                        <td className="py-3 px-3.5 text-right font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                          {entry.currYearVal.toLocaleString()}
                        </td>
                        <td className="py-3 px-3.5 text-right font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {entry.todayVal.toLocaleString()}
                        </td>
                        <td className="py-3 px-3.5 text-right font-black text-slate-900 dark:text-slate-100 tabular-nums">
                          {entry.grandTotal.toLocaleString()}
                        </td>
                        <td className="py-3 px-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onRestoreHistoryEntry(entry)}
                              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-xs transition"
                            >
                              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                              <span>Load</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteHistoryEntry(entry.id)}
                              aria-label={`Delete ${entry.reportDateIso} record`}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80 transition"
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

              {hasMoreThanDefault && (
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllReports((prev) => !prev)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-extrabold transition tabular-nums"
                  >
                    {showAllReports ? (
                      <>
                        <ChevronUp className="w-4 h-4 shrink-0" />
                        <span>Show Last {DEFAULT_VISIBLE_REPORTS} Reports</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4 shrink-0" />
                        <span>Show All {filteredHistory.length} Reports</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
};
