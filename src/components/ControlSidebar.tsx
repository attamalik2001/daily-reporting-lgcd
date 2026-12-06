import React, { useState } from 'react';
import {
  CloudUpload,
  Copy,
  Database,
  FileSpreadsheet,
  Image as ImageIcon,
  Loader2,
  PenLine,
  RotateCcw,
  Save,
  Trash2,
  UserCircle,
  X,
} from 'lucide-react';
import {
  BrandingAssets,
  FitMode,
  GridLayoutKey,
  PhotoItem,
  ReportState,
} from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from '../utils/assets';
import { formatBytes, formatIsoToDotDate } from '../utils/dateHelpers';

interface ControlSidebarProps {
  visibleOnMobile: boolean;
  state: ReportState;
  photos: PhotoItem[];
  todayCount: number;
  grandTotal: number;
  uploadStatus: string | null;
  onUploadPhotos: (files: FileList | null) => void;
  onRemovePhoto: (id: string) => void;
  onRemoveDuplicates: () => void;
  onRequestClearPhotos: () => void;
  onGridLayoutChange: (layout: GridLayoutKey) => void;
  onFitModeChange: (fit: FitMode) => void;
  onUpdateField: <K extends keyof ReportState>(key: K, value: ReportState[K]) => void;
  onReportDateChange: (iso: string) => void;
  onSyncPeriod2Label: () => void;
  onToggleManualOverride: (checked: boolean) => void;
  onOpenRollover: () => void;
  onUploadBranding: (key: keyof BrandingAssets, file: File | undefined) => void;
  onResetBranding: (key: keyof BrandingAssets) => void;
  firebaseSyncing: boolean;
  onSaveDailyToFirebase: () => void;
}

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  visibleOnMobile,
  state,
  photos,
  todayCount,
  grandTotal,
  uploadStatus,
  onUploadPhotos,
  onRemovePhoto,
  onRemoveDuplicates,
  onRequestClearPhotos,
  onGridLayoutChange,
  onFitModeChange,
  onUpdateField,
  onReportDateChange,
  onSyncPeriod2Label,
  onToggleManualOverride,
  onOpenRollover,
  onUploadBranding,
  onResetBranding,
  firebaseSyncing,
  onSaveDailyToFirebase,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dotDate = formatIsoToDotDate(state.reportDateIso);

  const brandingSlots: Array<{
    key: keyof BrandingAssets;
    label: string;
    src: string;
    circle: boolean;
  }> = [
    {
      key: 'leftPortrait',
      label: 'Left Portrait',
      src: getLeftPortraitSrc(state.branding),
      circle: true,
    },
    {
      key: 'centerEmblem',
      label: 'Punjab Emblem',
      src: getCenterEmblemSrc(state.branding),
      circle: false,
    },
    {
      key: 'rightPortrait',
      label: 'Right Portrait',
      src: getRightPortraitSrc(state.branding),
      circle: true,
    },
  ];

  return (
    <aside
      className={`${
        visibleOnMobile ? 'block' : 'hidden lg:block'
      } w-full lg:w-[440px] xl:w-[470px] shrink-0 space-y-4 sm:space-y-5 min-w-0`}
    >
      {/* 1. Daily Pictures Uploader */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-emerald-700 dark:bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                1. Upload Daily Pictures
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Auto-compressed for fast mobile sharing
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-400 tabular-nums shrink-0">
            {photos.length} {photos.length === 1 ? 'Picture' : 'Pictures'}
          </span>
        </div>

        {/* Mobile Gallery / Drag & Drop Zone */}
        <div
          onDragEnter={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);
            if (e.dataTransfer?.files) {
              onUploadPhotos(e.dataTransfer.files);
            }
          }}
          className={`relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all p-5 text-center ${
            isDragging
              ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-100/80 dark:bg-emerald-950/70'
              : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:border-emerald-500 dark:hover:border-emerald-600'
          }`}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            aria-label="Select daily photos"
            onChange={(e) => {
              onUploadPhotos(e.target.files);
              e.target.value = '';
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-12 h-12 mx-auto rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:scale-105 transition">
            <CloudUpload className="w-6 h-6" />
          </div>
          <p className="mt-2.5 text-sm font-extrabold text-slate-800 dark:text-slate-100">
            Tap to Select Daily Photos
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select multiple photos from gallery · Auto-optimizes size
          </p>
        </div>

        {/* Upload Compression Status */}
        {uploadStatus && (
          <div className="mt-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">{uploadStatus}</span>
          </div>
        )}

        {/* Grid Layout & Image Fit Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <div>
            <label
              htmlFor="gridLayoutSelect"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1"
            >
              Photos Per Slide
            </label>
            <select
              id="gridLayoutSelect"
              value={state.gridLayout}
              onChange={(e) => onGridLayoutChange(e.target.value as GridLayoutKey)}
              className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            >
              <option value="4x2">8 per slide (4×2 Default)</option>
              <option value="3x2">6 per slide (3×2)</option>
              <option value="2x2">4 per slide (2×2)</option>
              <option value="5x2">10 per slide (5×2)</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="fitModeSelect"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1"
            >
              Image Fit Mode
            </label>
            <select
              id="fitModeSelect"
              value={state.fitMode}
              onChange={(e) => onFitModeChange(e.target.value as FitMode)}
              className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            >
              <option value="contain">Full Image / Preserve GPS</option>
              <option value="cover">Fill Frame (Cover)</option>
            </select>
          </div>
        </div>

        {/* Photo Tray Helper Actions */}
        {photos.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onRemoveDuplicates}
              className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 text-xs font-bold transition whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              Remove Duplicates
            </button>
            <button
              type="button"
              onClick={onRequestClearPhotos}
              className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              Clear All
            </button>
          </div>
        )}

        {/* Uploaded Photo Tray */}
        <div className="mt-3 max-h-56 overflow-y-auto space-y-1.5 pr-1">
          {photos.length === 0 ? (
            <div className="text-center py-4 px-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              No daily pictures uploaded yet. Tap above to select photos from your
              gallery.
            </div>
          ) : (
            photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="flex items-center gap-2.5 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-emerald-50/70 dark:hover:bg-slate-800/80 border border-slate-200/70 dark:border-slate-800 transition"
              >
                <span className="w-5 text-center text-[11px] font-extrabold text-slate-400 dark:text-slate-500 tabular-nums">
                  {idx + 1}
                </span>
                <img
                  src={photo.dataUrl}
                  alt={photo.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-900"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {photo.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {photo.width}×{photo.height} · Optimized{' '}
                    {formatBytes(photo.optimizedSize)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemovePhoto(photo.id)}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[34px] sm:min-h-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition shrink-0"
                  aria-label={`Remove ${photo.name}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 2. Slide 2 Daily Report Table Counts */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-emerald-800 dark:bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                2. Slide 2 Report Table
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Auto-updates Today &amp; Grand Total
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenRollover}
            className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-extrabold transition shrink-0 whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5 shrink-0" />
            Save &amp; Roll Over
          </button>
        </div>

        <div className="space-y-3">
          {/* Period 1 */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-8">
              <label
                htmlFor="prevYearLabelInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Previous Year Header
              </label>
              <input
                id="prevYearLabelInput"
                type="text"
                value={state.prevYearLabel}
                onChange={(e) => onUpdateField('prevYearLabel', e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
            <div className="col-span-4">
              <label
                htmlFor="prevYearValInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Count
              </label>
              <input
                id="prevYearValInput"
                type="number"
                min={0}
                value={state.prevYearVal}
                onChange={(e) =>
                  onUpdateField(
                    'prevYearVal',
                    Math.max(0, Number(e.target.value) || 0)
                  )
                }
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-extrabold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Period 2 */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-8">
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="currYearLabelInput"
                  className="block text-[11px] font-bold text-slate-500 dark:text-slate-400"
                >
                  Current Year Prior
                </label>
                <button
                  type="button"
                  onClick={onSyncPeriod2Label}
                  className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline py-0.5"
                >
                  Sync yesterday
                </button>
              </div>
              <input
                id="currYearLabelInput"
                type="text"
                value={state.currYearLabel}
                onChange={(e) => {
                  onUpdateField('currYearLabel', e.target.value);
                  onUpdateField('currYearLabelAuto', false);
                }}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
            <div className="col-span-4 flex flex-col justify-end">
              <label
                htmlFor="currYearValInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Count
              </label>
              <input
                id="currYearValInput"
                type="number"
                min={0}
                value={state.currYearVal}
                onChange={(e) =>
                  onUpdateField(
                    'currYearVal',
                    Math.max(0, Number(e.target.value) || 0)
                  )
                }
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-extrabold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Auto-Calculated Today & Grand Total */}
          <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Today ({dotDate})
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 leading-none tabular-nums">
                    {todayCount}
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      state.manualOverride
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {state.manualOverride ? 'Manual Override' : 'Auto-Counted'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Grand Total
                </span>
                <div className="text-2xl font-black text-slate-900 dark:text-slate-100 leading-none mt-1 tabular-nums">
                  {grandTotal}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-emerald-200/70 dark:border-emerald-800/70 flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2.5 min-h-[44px] sm:min-h-[32px] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={state.manualOverride}
                  onChange={(e) => onToggleManualOverride(e.target.checked)}
                  className="w-5 h-5 sm:w-4 sm:h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Manual override Today&apos;s count
                </span>
              </label>
              <input
                type="number"
                min={0}
                aria-label="Manual Today Count"
                disabled={!state.manualOverride}
                value={state.manualTodayVal}
                onChange={(e) =>
                  onUpdateField(
                    'manualTodayVal',
                    Math.max(0, Number(e.target.value) || 0)
                  )
                }
                className="w-20 min-h-[44px] sm:min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:bg-slate-100 dark:disabled:bg-slate-950/60 disabled:text-slate-400 dark:disabled:text-slate-500 px-2.5 py-1 text-base sm:text-xs font-extrabold text-slate-900 dark:text-slate-100 text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={firebaseSyncing}
            onClick={onSaveDailyToFirebase}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 disabled:opacity-60 text-white text-xs font-extrabold transition"
          >
            {firebaseSyncing ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-300 shrink-0" />
            ) : (
              <Database className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <span>
              {firebaseSyncing
                ? 'Saving Data to Firebase...'
                : 'Save Report Data to Firebase (No Pictures)'}
            </span>
          </button>
        </div>
      </section>

      {/* 3. Cover Slide & Report Date */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-9 h-9 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <PenLine className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
              3. Cover Slide &amp; Report Date
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Syncs Slide 1, Slide 2 &amp; export filename
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reportDateInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Report Date
              </label>
              <input
                id="reportDateInput"
                type="date"
                value={state.reportDateIso}
                onChange={(e) => {
                  if (e.target.value) onReportDateChange(e.target.value);
                }}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-extrabold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="initiativeInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Top Center Header
              </label>
              <input
                id="initiativeInput"
                type="text"
                value={state.initiativeHeader}
                onChange={(e) => onUpdateField('initiativeHeader', e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="departmentInput"
              className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
            >
              Department Name
            </label>
            <input
              id="departmentInput"
              type="text"
              value={state.departmentName}
              onChange={(e) => onUpdateField('departmentName', e.target.value)}
              className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reportTitleInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Main Title
              </label>
              <input
                id="reportTitleInput"
                type="text"
                value={state.reportTitle}
                onChange={(e) => onUpdateField('reportTitle', e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="lgNameInput"
                className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
              >
                Name of LG (Slide 2)
              </label>
              <input
                id="lgNameInput"
                type="text"
                value={state.lgName}
                onChange={(e) => onUpdateField('lgName', e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Slide 1 Branding Assets (Persisted in localStorage) */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-9 h-9 rounded-2xl bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center shrink-0">
            <UserCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
              4. Slide 1 Portraits &amp; Emblem
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Upload once — saved permanently on device
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {brandingSlots.map((slot) => (
            <div
              key={slot.key}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2 flex flex-col items-center text-center"
            >
              <div
                className={`w-14 h-14 overflow-hidden bg-white border border-emerald-300 dark:border-emerald-700 shadow-sm flex items-center justify-center ${
                  slot.circle ? 'rounded-full' : 'rounded-xl p-1'
                }`}
              >
                <img
                  src={slot.src}
                  alt={slot.label}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${
                    slot.circle ? 'object-cover' : 'object-contain'
                  }`}
                />
              </div>
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1.5 leading-tight">
                {slot.label}
              </span>
              <div className="mt-2 flex items-center gap-1 w-full">
                <label className="flex-1 min-h-[36px] flex items-center justify-center cursor-pointer px-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-[11px] font-extrabold transition">
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      onUploadBranding(slot.key, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => onResetBranding(slot.key)}
                  title={`Reset ${slot.label}`}
                  aria-label={`Reset ${slot.label}`}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
};
