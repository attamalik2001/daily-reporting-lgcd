import React from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Database,
  Eye,
  FileText,
  Images,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { FirebaseDailyHistoryEntry } from '../utils/firebaseSync';
import {
  GRID_SPECS,
  PhotoItem,
  ReportState,
  TehsilPhotosMap,
  TehsilReportState,
} from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from '../utils/assets';
import { formatIsoToDotDate } from '../utils/dateHelpers';
import { computeTehsilSummary } from '../utils/tehsilHelpers';

interface DashboardPageProps {
  state: ReportState;
  tehsilState: TehsilReportState;
  tehsilPhotos: TehsilPhotosMap;
  photos: PhotoItem[];
  todayCount: number;
  grandTotal: number;
  photoSlidesCount: number;
  totalSlidesCount: number;
  onOpenReport: (initialTab?: 'controls' | 'preview') => void;
  onOpenTehsilReport: () => void;
  firebaseUserEmail: string | null;
  firebaseUserName: string | null;
  authReady: boolean;
  firebaseSyncing: boolean;
  lastCloudSyncLabel: string | null;
  cloudHistory: FirebaseDailyHistoryEntry[];
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onSaveAllToFirebase: () => void;
  onRestoreHistoryEntry: (entry: FirebaseDailyHistoryEntry) => void;
  onDeleteHistoryEntry: (recordId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  tehsilState,
  tehsilPhotos,
  photos,
  todayCount,
  grandTotal,
  photoSlidesCount,
  totalSlidesCount,
  onOpenReport,
  onOpenTehsilReport,
  firebaseUserEmail,
  firebaseUserName,
  authReady,
  firebaseSyncing,
  lastCloudSyncLabel,
  cloudHistory,
  onGoogleSignIn,
  onGoogleSignOut,
  onSaveAllToFirebase,
  onRestoreHistoryEntry,
  onDeleteHistoryEntry,
}) => {
  const dotDate = formatIsoToDotDate(state.reportDateIso);
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const tehsilSummary = computeTehsilSummary(tehsilState.tehsils, tehsilPhotos);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-12 space-y-6">
      {/* Primary Launch Hero Card */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-50 border border-emerald-200 p-2 flex items-center justify-center shrink-0">
              <img
                src={getCenterEmblemSrc(state.branding)}
                alt="Government of Punjab Emblem"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                <span>{state.initiativeHeader}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{dotDate}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1 text-balance">
                LG&amp;CD District Jhang Portal
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                Manage daily field documentation, Tehsil-wise totals across District
                Jhang, and export 16:9 PowerPoint and PDF reports for{' '}
                <span className="font-semibold text-slate-800">{state.lgName}</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenReport('controls')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-sm shadow-sm active:scale-[0.98] transition whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Open LG&amp;CD District Jhang Daily Report</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenTehsilReport}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-sm active:scale-[0.98] transition whitespace-nowrap"
              >
                <Building2 className="w-4 h-4 shrink-0 text-amber-300" />
                <span>Tehsil-Wise Daily Report</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenReport('preview')}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-sm active:scale-[0.98] transition whitespace-nowrap"
              >
                <Eye className="w-4 h-4 shrink-0 text-slate-600" />
                <span>Preview Slides</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Cumulative KPI Strip */}
      <section aria-label="Cumulative Report Summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
            <p className="text-xs font-bold text-slate-500 truncate">
              Previous Year
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5 tabular-nums">
              {state.prevYearVal.toLocaleString()}
            </p>
            <p className="text-[11px] font-medium text-slate-500 mt-1 truncate tabular-nums">
              {state.prevYearLabel}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
            <p className="text-xs font-bold text-slate-500 truncate">
              Current Year Prior
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5 tabular-nums">
              {state.currYearVal.toLocaleString()}
            </p>
            <p className="text-[11px] font-medium text-slate-500 mt-1 truncate tabular-nums">
              {state.currYearLabel}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-emerald-200 p-4 sm:p-5">
            <p className="text-xs font-bold text-emerald-800 truncate">
              Today ({dotDate})
            </p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1.5 tabular-nums">
              {todayCount.toLocaleString()}
            </p>
            <p className="text-[11px] font-semibold text-emerald-700/80 mt-1 truncate">
              {state.manualOverride ? 'Manual override active' : 'Auto-counted photos'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-amber-200 p-4 sm:p-5">
            <p className="text-xs font-bold text-amber-800 truncate">
              Grand Total
            </p>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5 tabular-nums">
              {grandTotal.toLocaleString()}
            </p>
            <p className="text-[11px] font-medium text-slate-500 mt-1 truncate">
              Cumulative district total
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Detail Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        {/* Active Report Details */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Daily Report Setup
                </h3>
                <p className="text-xs text-slate-500">
                  Current deck configuration and photo session
                </p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Department</dt>
                <dd className="font-bold text-slate-900 text-right truncate">
                  {state.departmentName}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Report Title</dt>
                <dd className="font-bold text-slate-900 text-right truncate">
                  {state.reportTitle}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Report Date
                </dt>
                <dd className="font-bold text-slate-900 tabular-nums">{dotDate}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Images className="w-3.5 h-3.5 text-slate-400" />
                  Uploaded Pictures
                </dt>
                <dd className="font-bold text-slate-900 tabular-nums">
                  {photos.length} ({spec.perSlide} per slide)
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 font-medium">Presentation Size</dt>
                <dd className="font-bold text-emerald-700 tabular-nums">
                  {totalSlidesCount} Slides (2 + {photoSlidesCount} photo)
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onOpenReport('controls')}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-sm transition"
            >
              <span>Upload Photos &amp; Generate Report</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* Title Slide Branding Preview */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Title Slide Branding
                </h3>
                <p className="text-xs text-slate-500">
                  Official portraits and Punjab emblem applied to Slide 1
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 items-center bg-slate-50 rounded-2xl border border-slate-200 p-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white border-2 border-white shadow-sm">
                  <img
                    src={getLeftPortraitSrc(state.branding)}
                    alt="Left Portrait"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-600 mt-2">
                  Left Portrait
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-sm">
                  <img
                    src={getCenterEmblemSrc(state.branding)}
                    alt="Punjab Emblem"
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-600 mt-2">
                  Punjab Logo
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white border-2 border-white shadow-sm">
                  <img
                    src={getRightPortraitSrc(state.branding)}
                    alt="Right Portrait"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-600 mt-2">
                  Right Portrait
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onOpenReport('preview')}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-sm transition"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>Open Live Slide Preview</span>
            </button>
          </div>
        </div>
      </section>

      {/* Tehsil-Wise & District Jhang Total Overview Card */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                Tehsil-Wise &amp; District Jhang Total Report
              </h3>
              <p className="text-xs text-slate-500 tabular-nums">
                Jhang, Shorkot, Ahmad Pur Sial &amp; 18-Hazari · Report Date{' '}
                {formatIsoToDotDate(tehsilState.reportDateIso)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenTehsilReport}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-sm active:scale-[0.98] transition whitespace-nowrap shrink-0"
          >
            <Building2 className="w-4 h-4 shrink-0 text-amber-300" />
            <span>Open Tehsil-Wise Report</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {tehsilSummary.rows.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <p className="text-xs font-bold text-slate-600 truncate">
                Tehsil {row.name}
              </p>
              <p className="text-xl font-black text-slate-900 mt-1 tabular-nums">
                {row.total.toLocaleString()}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700 mt-0.5 tabular-nums">
                Today: {row.effectiveTodayVal.toLocaleString()} · {row.photoCount}{' '}
                {row.photoCount === 1 ? 'pic' : 'pics'}
              </p>
            </div>
          ))}

          <div className="col-span-2 sm:col-span-3 lg:col-span-1 rounded-2xl bg-emerald-900 text-white p-3.5">
            <p className="text-xs font-bold text-emerald-200 truncate">
              District Jhang Total
            </p>
            <p className="text-xl font-black text-amber-300 mt-1 tabular-nums">
              {tehsilSummary.districtGrandTotal.toLocaleString()}
            </p>
            <p className="text-[11px] font-semibold text-emerald-100 mt-0.5 tabular-nums">
              Today: {tehsilSummary.districtToday.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Firebase Cloud Database Card (Data Only — Pictures Stay Local) */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                Firebase Cloud Database (Data Only)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Saves Daily Report &amp; Tehsil-Wise numeric counts, dates, and
                headers to Firestore. Uploaded pictures stay on your device only.
              </p>
              {firebaseUserEmail && (
                <p className="text-xs font-bold text-emerald-800 mt-1 truncate">
                  Signed in as {firebaseUserName || firebaseUserEmail} (
                  {firebaseUserEmail})
                  {lastCloudSyncLabel ? ` · Last saved: ${lastCloudSyncLabel}` : ''}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!authReady ? (
              <div className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-100 text-slate-600 text-xs font-bold">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Connecting Firebase...</span>
              </div>
            ) : !firebaseUserEmail ? (
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-sm shadow-sm active:scale-[0.98] transition whitespace-nowrap"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Sign in with Google to Save</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={firebaseSyncing}
                  onClick={onSaveAllToFirebase}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white font-extrabold text-sm shadow-sm active:scale-[0.98] transition whitespace-nowrap"
                >
                  {firebaseSyncing ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Database className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {firebaseSyncing
                      ? 'Saving Data...'
                      : 'Save Data to Firebase'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs transition whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Saved Firebase Daily History Ledger */}
        {firebaseUserEmail ? (
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Saved Firebase Report Records ({cloudHistory.length})
              </h4>
              <span className="text-[11px] font-semibold text-slate-500">
                Numeric totals &amp; dates only
              </span>
            </div>

            {cloudHistory.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 text-center">
                No records saved to Firebase yet. Tap{' '}
                <span className="font-bold text-slate-800">
                  Save Data to Firebase
                </span>{' '}
                above to back up your current Daily &amp; Tehsil-Wise counts.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[640px] border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="py-2.5 px-3 text-left font-bold">Date</th>
                      <th className="py-2.5 px-3 text-left font-bold">Report</th>
                      <th className="py-2.5 px-3 text-right font-bold">
                        Prev Year
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold">
                        Curr Prior
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold text-emerald-800">
                        Today
                      </th>
                      <th className="py-2.5 px-3 text-right font-extrabold text-slate-900">
                        Grand Total
                      </th>
                      <th className="py-2.5 px-3 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cloudHistory.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-3 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatIsoToDotDate(entry.reportDateIso)}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-extrabold text-slate-900">
                            {entry.reportType === 'tehsil'
                              ? 'Tehsil-Wise District Jhang'
                              : entry.lgOrDistrictName || entry.title}
                          </div>
                          {entry.tehsilBreakdownSummary && (
                            <div className="text-[11px] text-slate-500 truncate max-w-xs">
                              {entry.tehsilBreakdownSummary}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-700 tabular-nums">
                          {entry.prevYearVal.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-700 tabular-nums">
                          {entry.currYearVal.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-emerald-700 tabular-nums">
                          {entry.todayVal.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-slate-900 tabular-nums">
                          {entry.grandTotal.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onRestoreHistoryEntry(entry)}
                              className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] transition"
                            >
                              <RotateCcw className="w-3 h-3 shrink-0" />
                              Load
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteHistoryEntry(entry.id)}
                              aria-label={`Delete ${entry.reportDateIso} record`}
                              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
        ) : (
          <p className="mt-3 text-xs text-slate-500">
            Sign in with your Google account to sync your daily &amp; Tehsil-wise
            counts across devices while keeping field photos private on this
            device.
          </p>
        )}
      </section>
    </main>
  );
};
