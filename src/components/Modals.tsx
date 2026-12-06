import React from 'react';
import {
  Check,
  Download,
  Info,
  Loader2,
  Printer,
  Share2,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ReadyExport } from '../types/report';
import { formatBytes, isRunningInIframe } from '../utils/dateHelpers';

interface ExportProgressModalProps {
  visible: boolean;
  title: string;
  status: string;
  pct: number;
}

export const ExportProgressModal: React.FC<ExportProgressModalProps> = ({
  visible,
  title,
  status,
  pct,
}) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 dark:bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-emerald-200 dark:border-slate-800 max-w-md w-full p-6 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-700 dark:bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-700/25">
          <Loader2 className="w-7 h-7 text-white animate-spin" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{status}</p>
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 mt-5 overflow-hidden">
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 mt-2 tabular-nums">
          {Math.round(pct)}%
        </p>
      </div>
    </div>
  );
};

interface SaveShareSheetProps {
  readyExport: ReadyExport | null;
  highlightDownload: boolean;
  onClose: () => void;
  onNativeShare: () => void;
  onDirectDownloadClick: () => void;
  onDataUrlDownloadClick: () => void;
  onPrintPdf: () => void;
}

export const SaveShareSheet: React.FC<SaveShareSheetProps> = ({
  readyExport,
  highlightDownload,
  onClose,
  onNativeShare,
  onDirectDownloadClick,
  onDataUrlDownloadClick,
  onPrintPdf,
}) => {
  if (!readyExport) return null;

  const isPdf = readyExport.typeKey === 'pdf';
  const isShareIntent = readyExport.intent === 'share';
  const inIframe = isRunningInIframe();

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-900/65 dark:bg-black/75 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-emerald-200 dark:border-slate-800 p-5 sm:p-6 pb-safe max-h-[92vh] overflow-y-auto">
        <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-700 dark:bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-700/25 shrink-0">
              <Check className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {isShareIntent
                  ? 'Ready to share · Tap button below'
                  : 'File ready · Save or share below'}
              </p>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                {isShareIntent
                  ? `Tap Below to Share ${readyExport.typeKey.toUpperCase()}`
                  : `Your ${readyExport.typeKey.toUpperCase()} Report is Ready`}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* File Info Card */}
        <div className="mt-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 p-3.5">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm ${
                isPdf ? 'bg-amber-600' : 'bg-emerald-700 dark:bg-emerald-600'
              }`}
            >
              {readyExport.typeKey.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 break-all leading-snug">
                {readyExport.filename}
              </p>
              <div className="flex items-center gap-2 mt-1 text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                <span className="text-emerald-800 dark:text-emerald-400 font-bold">
                  {formatBytes(readyExport.blob.size)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{readyExport.slideCount} Slides</span>
              </div>
            </div>
          </div>
        </div>

        {/* Embedded / Iframe Warning Banner */}
        {inIframe && (
          <div className="mt-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800/80 p-3 flex items-start gap-2.5">
            <Info className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
              <strong>Mobile Preview / Embedded View Detected:</strong> If your browser
              blocks direct downloads here, tap{' '}
              <strong>&ldquo;Share to WhatsApp / Apps / Files&rdquo;</strong>, try{' '}
              <strong>&ldquo;Alternative Save&rdquo;</strong>, or use{' '}
              <strong>&ldquo;Print / Save as PDF&rdquo;</strong>.
            </p>
          </div>
        )}

        <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
          On mobile, <strong className="text-slate-800 dark:text-slate-200">Share to WhatsApp / Apps / Files</strong> lets you send
          the report directly to WhatsApp, Gmail, Google Drive, or tap{' '}
          <strong className="text-slate-800 dark:text-slate-200">Save to Files / Downloads</strong>.
        </p>

        {/* Synchronous Action Buttons */}
        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onNativeShare}
            className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-sm shadow-lg shadow-emerald-700/25 active:scale-[0.98] transition ${
              isShareIntent ? 'ring-4 ring-emerald-300 dark:ring-emerald-700' : ''
            }`}
          >
            <Share2 className="w-5 h-5 shrink-0" />
            <span>Share to WhatsApp / Apps / Files</span>
          </button>

          <a
            href={readyExport.objectUrl}
            download={readyExport.filename}
            rel="noopener"
            onClick={onDirectDownloadClick}
            className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 py-3 px-5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-sm shadow-lg shadow-amber-600/20 active:scale-[0.98] transition text-center ${
              highlightDownload ? 'ring-4 ring-amber-300 dark:ring-amber-700' : ''
            }`}
          >
            <Download className="w-5 h-5 shrink-0" />
            <span>Save to Mobile Downloads</span>
          </a>

          {readyExport.base64DataUrl && (
            <a
              href={readyExport.base64DataUrl}
              download={readyExport.filename}
              rel="noopener"
              onClick={onDataUrlDownloadClick}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm active:scale-[0.98] transition text-center"
            >
              <Smartphone className="w-4 h-4 shrink-0 text-slate-600 dark:text-slate-300" />
              <span>Alternative Save (For Mobile WebViews)</span>
            </a>
          )}

          {isPdf && (
            <button
              type="button"
              onClick={onPrintPdf}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-extrabold text-xs sm:text-sm active:scale-[0.98] transition"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Print / Save as PDF (Mobile Fallback)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface RolloverModalProps {
  visible: boolean;
  currYearVal: number;
  todayCount: number;
  onClose: () => void;
  onSaveOnly: () => void;
  onRollOverConfirm: () => void;
}

export const RolloverModal: React.FC<RolloverModalProps> = ({
  visible,
  currYearVal,
  todayCount,
  onClose,
  onSaveOnly,
  onRollOverConfirm,
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-emerald-200 dark:border-slate-800 max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                Save &amp; Roll Over Count
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update cumulative count for tomorrow&apos;s report
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 bg-emerald-50/80 dark:bg-emerald-950/40 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-800/80 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600 dark:text-slate-400">Current Year Prior:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {currYearVal}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600 dark:text-slate-400">Today&apos;s Counted Pictures:</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              + {todayCount}
            </span>
          </div>
          <div className="border-t border-emerald-200 dark:border-emerald-800/80 pt-2 flex justify-between">
            <span className="font-bold text-slate-800 dark:text-slate-200">New Current Year Total:</span>
            <span className="font-black text-emerald-800 dark:text-emerald-300 tabular-nums">
              {currYearVal + todayCount}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
          <strong className="text-slate-700 dark:text-slate-200">Save Settings Only</strong> saves all labels and current numbers.{' '}
          <strong className="text-slate-700 dark:text-slate-200">Roll Over &amp; Save</strong> adds Today&apos;s count into the Current
          Year total and advances the date for tomorrow.
        </p>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onSaveOnly}
            className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-sm transition"
          >
            Save Settings Only
          </button>
          <button
            type="button"
            onClick={onRollOverConfirm}
            className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm shadow-md shadow-emerald-700/20 transition"
          >
            Roll Over &amp; Save
          </button>
        </div>
      </div>
    </div>
  );
};

interface ClearPhotosModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ClearPhotosModal: React.FC<ClearPhotosModalProps> = ({
  visible,
  onCancel,
  onConfirm,
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 max-w-sm w-full p-6 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <Trash2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
          Clear All Daily Photos?
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          All uploaded pictures will be removed and Today&apos;s auto-count will reset
          to 0.
        </p>
        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-md shadow-rose-600/20 transition"
          >
            Clear All
          </button>
        </div>
      </div>
    </div>
  );
};
