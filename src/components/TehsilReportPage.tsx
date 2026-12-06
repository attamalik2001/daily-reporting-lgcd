import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Building2,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Copy,
  Database,
  Download,
  FileDown,
  Loader2,
  PenLine,
  RotateCw,
  Save,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  BrandingAssets,
  FitMode,
  GridLayoutKey,
  MobileTab,
  TehsilId,
  TehsilPhotosMap,
  TehsilReportState,
} from '../types/report';
import { formatBytes, formatIsoToDotDate } from '../utils/dateHelpers';
import { getTehsilExportBaseFilename } from '../utils/tehsilExporters';
import {
  buildTehsilPhotoSlides,
  computeTehsilSummary,
  getTotalTehsilPhotosCount,
} from '../utils/tehsilHelpers';
import { TehsilSlideCanvas } from './TehsilSlideCanvas';

interface TehsilReportPageProps {
  state: TehsilReportState;
  branding: BrandingAssets;
  photosMap: TehsilPhotosMap;
  uploadingTehsilId: TehsilId | null;
  uploadStatus: string | null;
  jhangDailyTodayCount: number;
  jhangDailyPhotosCount: number;
  onUpdateField: <K extends keyof TehsilReportState>(
    key: K,
    value: TehsilReportState[K]
  ) => void;
  onUpdateTehsilValue: (
    tehsilId: TehsilId,
    field: 'prevYearVal' | 'currYearVal' | 'todayVal',
    value: number
  ) => void;
  onToggleTehsilManualOverride: (tehsilId: TehsilId, checked: boolean) => void;
  onUploadTehsilPhotos: (tehsilId: TehsilId, files: FileList | null) => void;
  onRemoveTehsilPhoto: (tehsilId: TehsilId, photoId: string) => void;
  onRemoveTehsilDuplicates: (tehsilId: TehsilId) => void;
  onClearTehsilPhotos: (tehsilId: TehsilId) => void;
  onReportDateChange: (iso: string) => void;
  onSyncPeriod2Label: () => void;
  onSyncJhangFromDaily: () => void;
  onSaveReport: () => void;
  onRollOverDay: () => void;
  onExportPptx: () => void;
  onExportPdf: () => void;
  onSharePptx: () => void;
  onSharePdf: () => void;
  firebaseSyncing: boolean;
  onSaveTehsilToFirebase: () => void;
}

export const TehsilReportPage: React.FC<TehsilReportPageProps> = ({
  state,
  branding,
  photosMap,
  uploadingTehsilId,
  uploadStatus,
  jhangDailyTodayCount,
  jhangDailyPhotosCount,
  onUpdateField,
  onUpdateTehsilValue,
  onToggleTehsilManualOverride,
  onUploadTehsilPhotos,
  onRemoveTehsilPhoto,
  onRemoveTehsilDuplicates,
  onClearTehsilPhotos,
  onReportDateChange,
  onSyncPeriod2Label,
  onSyncJhangFromDaily,
  onSaveReport,
  onRollOverDay,
  onExportPptx,
  onExportPdf,
  onSharePptx,
  onSharePdf,
  firebaseSyncing,
  onSaveTehsilToFirebase,
}) => {
  const [mobileTab, setMobileTab] = useState<MobileTab>('controls');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [rolloverConfirmOpen, setRolloverConfirmOpen] = useState(false);
  const [draggingTehsil, setDraggingTehsil] = useState<TehsilId | null>(null);

  const outerRef = useRef<HTMLDivElement | null>(null);
  const [stageScale, setStageScale] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const dotDate = formatIsoToDotDate(state.reportDateIso);
  const summary = computeTehsilSummary(state.tehsils, photosMap);
  const photoSlides = buildTehsilPhotoSlides(
    state.tehsils,
    photosMap,
    state.gridLayout
  );
  const totalPhotosCount = getTotalTehsilPhotosCount(photosMap);
  const totalSlidesCount = 2 + photoSlides.length;

  useEffect(() => {
    if (currentSlideIndex >= totalSlidesCount) {
      setCurrentSlideIndex(Math.max(0, totalSlidesCount - 1));
    }
  }, [totalSlidesCount, currentSlideIndex]);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const updateScale = () => {
      if (el.clientWidth > 0) {
        setStageScale(el.clientWidth / 1280);
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [mobileTab, currentSlideIndex]);

  let slideLabel = 'Title Slide';
  if (currentSlideIndex === 1) {
    slideLabel = 'Tehsil-Wise & District Jhang Total Table';
  } else if (currentSlideIndex >= 2) {
    const desc = photoSlides[currentSlideIndex - 2];
    if (desc) {
      slideLabel = `Tehsil ${desc.tehsilName} Pictures (${desc.startIndex}–${desc.endIndex} of ${desc.totalTehsilPhotos})`;
    }
  }

  return (
    <>
      {/* Mobile View Switcher */}
      <div className="lg:hidden px-3.5 pt-3">
        <div className="grid grid-cols-2 gap-1.5 bg-slate-200/80 dark:bg-slate-800/90 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setMobileTab('controls')}
            className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold transition whitespace-nowrap ${
              mobileTab === 'controls'
                ? 'bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            1. Tehsil Upload &amp; Counts
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold transition whitespace-nowrap tabular-nums ${
              mobileTab === 'preview'
                ? 'bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            2. Slide Preview ({totalSlidesCount})
          </button>
        </div>
      </div>

      <main className="max-w-[1680px] mx-auto px-3.5 sm:px-6 pt-3 sm:pt-5 pb-28 lg:pb-8 flex flex-col lg:flex-row gap-5 items-start">
        {/* Left Entry & Setup Column */}
        <aside
          className={`${
            mobileTab === 'controls' ? 'block' : 'hidden lg:block'
          } w-full lg:w-[470px] xl:w-[500px] shrink-0 space-y-4 sm:space-y-5 min-w-0`}
        >
          {/* 1. Tehsil-Wise Counts & Picture Upload */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-2xl bg-emerald-700 dark:bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                    1. Tehsil Pictures &amp; Counts
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Upload pictures per Tehsil — auto-counted into report
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onSyncJhangFromDaily}
                title={`Sync Tehsil Jhang counts (${jhangDailyTodayCount}) and ${jhangDailyPhotosCount} photos from Daily Report`}
                className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold transition whitespace-nowrap"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Sync Jhang (
                  {jhangDailyPhotosCount > 0
                    ? `${jhangDailyPhotosCount} pics`
                    : jhangDailyTodayCount}
                  )
                </span>
              </button>
            </div>

            {/* Slide Photo Layout & Fit Mode Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4 pb-3.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <label
                  htmlFor="tehsilGridLayoutSelect"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1"
                >
                  Pictures Per Slide
                </label>
                <select
                  id="tehsilGridLayoutSelect"
                  value={state.gridLayout}
                  onChange={(e) =>
                    onUpdateField('gridLayout', e.target.value as GridLayoutKey)
                  }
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
                  htmlFor="tehsilFitModeSelect"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1"
                >
                  Image Fit Mode
                </label>
                <select
                  id="tehsilFitModeSelect"
                  value={state.fitMode}
                  onChange={(e) =>
                    onUpdateField('fitMode', e.target.value as FitMode)
                  }
                  className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                >
                  <option value="contain">Full Image / Preserve GPS</option>
                  <option value="cover">Fill Frame (Cover)</option>
                </select>
              </div>
            </div>

            {/* 4 Tehsil Cards */}
            <div className="space-y-3.5">
              {summary.rows.map((row, idx) => {
                const tehsilPhotos = photosMap[row.id] || [];
                const isUploadingHere = uploadingTehsilId === row.id;
                const isDraggingHere = draggingTehsil === row.id;

                return (
                  <div
                    key={row.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-3"
                  >
                    {/* Card Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                          Tehsil {row.name}
                        </h3>
                      </div>
                      <div className="text-right shrink-0 text-xs tabular-nums">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {row.photoCount} {row.photoCount === 1 ? 'pic' : 'pics'}
                        </span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-semibold text-slate-500 dark:text-slate-400">Total </span>
                        <span className="font-black text-slate-900 dark:text-slate-100">
                          {row.total.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Per-Tehsil Picture Upload Zone */}
                    <div
                      onDragEnter={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDraggingTehsil(row.id);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDraggingTehsil(row.id);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDraggingTehsil(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDraggingTehsil(null);
                        if (e.dataTransfer?.files) {
                          onUploadTehsilPhotos(row.id, e.dataTransfer.files);
                        }
                      }}
                      className={`relative cursor-pointer rounded-xl border-2 border-dashed transition px-3 py-2.5 flex items-center justify-between gap-2 ${
                        isDraggingHere
                          ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-100/80 dark:bg-emerald-950/70'
                          : 'border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 hover:border-emerald-500 dark:hover:border-emerald-600'
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        aria-label={`Upload daily pictures for Tehsil ${row.name}`}
                        onChange={(e) => {
                          onUploadTehsilPhotos(row.id, e.target.files);
                          e.target.value = '';
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                          <CloudUpload className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                            Upload {row.name} Pictures
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            Adds slides &amp; auto-counts Today
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-lg shrink-0">
                        Select
                      </span>
                    </div>

                    {isUploadingHere && uploadStatus && (
                      <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{uploadStatus}</span>
                      </div>
                    )}

                    {/* Per-Tehsil Photo Tray */}
                    {tehsilPhotos.length > 0 && (
                      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                            {tehsilPhotos.length} uploaded for {row.name}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onRemoveTehsilDuplicates(row.id)}
                              className="min-h-[30px] inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 text-[11px] font-bold transition"
                            >
                              <Copy className="w-3 h-3 shrink-0" />
                              Dedup
                            </button>
                            <button
                              type="button"
                              onClick={() => onClearTehsilPhotos(row.id)}
                              className="min-h-[30px] inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-bold transition"
                            >
                              <Trash2 className="w-3 h-3 shrink-0" />
                              Clear
                            </button>
                          </div>
                        </div>

                        <div className="max-h-32 overflow-y-auto space-y-1 pr-0.5">
                          {tehsilPhotos.map((photo, pIdx) => (
                            <div
                              key={photo.id}
                              className="flex items-center gap-2 p-1 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800"
                            >
                              <span className="w-4 text-center text-[10px] font-extrabold text-slate-400 dark:text-slate-500 tabular-nums">
                                {pIdx + 1}
                              </span>
                              <img
                                src={photo.dataUrl}
                                alt={photo.name}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-900"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                                  {photo.name}
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                                  {photo.width}×{photo.height} ·{' '}
                                  {formatBytes(photo.optimizedSize)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onRemoveTehsilPhoto(row.id, photo.id)
                                }
                                className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition shrink-0"
                                aria-label={`Remove ${photo.name}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Numeric Inputs */}
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label
                          htmlFor={`${row.id}-prev`}
                          className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 truncate"
                        >
                          Prev Year
                        </label>
                        <input
                          id={`${row.id}-prev`}
                          type="number"
                          min={0}
                          value={row.prevYearVal}
                          onChange={(e) =>
                            onUpdateTehsilValue(
                              row.id,
                              'prevYearVal',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-base sm:text-xs font-extrabold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`${row.id}-curr`}
                          className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 truncate"
                        >
                          Curr Prior
                        </label>
                        <input
                          id={`${row.id}-curr`}
                          type="number"
                          min={0}
                          value={row.currYearVal}
                          onChange={(e) =>
                            onUpdateTehsilValue(
                              row.id,
                              'currYearVal',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-base sm:text-xs font-extrabold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`${row.id}-today`}
                          className="block text-[11px] font-bold text-emerald-800 dark:text-emerald-400 mb-1 truncate"
                        >
                          Today ({row.manualOverride ? 'Manual' : 'Auto'})
                        </label>
                        <input
                          id={`${row.id}-today`}
                          type="number"
                          min={0}
                          disabled={!row.manualOverride}
                          value={row.effectiveTodayVal}
                          onChange={(e) =>
                            onUpdateTehsilValue(
                              row.id,
                              'todayVal',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50 disabled:bg-emerald-50/90 dark:disabled:bg-emerald-950/70 disabled:text-emerald-900 dark:disabled:text-emerald-300 px-2.5 py-2 text-base sm:text-xs font-black text-emerald-900 dark:text-emerald-300 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Auto vs Manual Override Toggle */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="inline-flex items-center gap-2 min-h-[36px] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={row.manualOverride}
                          onChange={(e) =>
                            onToggleTehsilManualOverride(
                              row.id,
                              e.target.checked
                            )
                          }
                          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                        />
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          Manual override {row.name} Today count
                        </span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* District Jhang Total Live Card */}
            <div className="mt-4 rounded-2xl bg-emerald-900 dark:bg-emerald-950 dark:border dark:border-emerald-800/80 text-white p-4">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-emerald-700/80 dark:border-emerald-800">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-200 block">
                    District Jhang Total
                  </span>
                  <span className="text-[11px] text-emerald-200/90 tabular-nums">
                    {totalPhotosCount} uploaded{' '}
                    {totalPhotosCount === 1 ? 'picture' : 'pictures'} across 4
                    Tehsils
                  </span>
                </div>
                <span className="text-2xl font-black text-amber-300 tabular-nums">
                  {summary.districtGrandTotal.toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2.5 text-center">
                <div>
                  <p className="text-[11px] text-emerald-200 font-semibold">
                    Prev Year
                  </p>
                  <p className="text-sm font-extrabold tabular-nums">
                    {summary.districtPrevYear.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-200 font-semibold">
                    Curr Prior
                  </p>
                  <p className="text-sm font-extrabold tabular-nums">
                    {summary.districtCurrYear.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-200 font-semibold">
                    Today ({dotDate})
                  </p>
                  <p className="text-sm font-black text-amber-300 tabular-nums">
                    {summary.districtToday.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Save & Roll Over Actions */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onSaveReport}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-extrabold transition whitespace-nowrap"
              >
                <Save className="w-4 h-4 shrink-0" />
                <span>Save Counts</span>
              </button>

              <button
                type="button"
                onClick={() => setRolloverConfirmOpen(true)}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-xs font-extrabold transition whitespace-nowrap"
              >
                <RotateCw className="w-4 h-4 shrink-0" />
                <span>Roll Over Day</span>
              </button>
            </div>

            <button
              type="button"
              disabled={firebaseSyncing}
              onClick={onSaveTehsilToFirebase}
              className="mt-2.5 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 disabled:opacity-60 text-white text-xs font-extrabold transition"
            >
              {firebaseSyncing ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-300 shrink-0" />
              ) : (
                <Database className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span>
                {firebaseSyncing
                  ? 'Saving Tehsil Data to Firebase...'
                  : 'Save Tehsil Data to Firebase (No Pictures)'}
              </span>
            </button>
          </section>

          {/* 2. Period Labels, Report Date & Headers */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-9 h-9 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                <PenLine className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                  2. Report Date &amp; Table Headers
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
                    htmlFor="tehsilDateInput"
                    className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Report Date
                  </label>
                  <input
                    id="tehsilDateInput"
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
                    htmlFor="tehsilInitiativeInput"
                    className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Top Center Header
                  </label>
                  <input
                    id="tehsilInitiativeInput"
                    type="text"
                    value={state.initiativeHeader}
                    onChange={(e) =>
                      onUpdateField('initiativeHeader', e.target.value)
                    }
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tehsilPrevLabelInput"
                    className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Previous Year Column Header
                  </label>
                  <input
                    id="tehsilPrevLabelInput"
                    type="text"
                    value={state.prevYearLabel}
                    onChange={(e) => onUpdateField('prevYearLabel', e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="tehsilCurrLabelInput"
                      className="block text-[11px] font-bold text-slate-500 dark:text-slate-400"
                    >
                      Current Year Prior Header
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
                    id="tehsilCurrLabelInput"
                    type="text"
                    value={state.currYearLabel}
                    onChange={(e) => {
                      onUpdateField('currYearLabel', e.target.value);
                      onUpdateField('currYearLabelAuto', false);
                    }}
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="tehsilDeptInput"
                  className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
                >
                  Department Name
                </label>
                <input
                  id="tehsilDeptInput"
                  type="text"
                  value={state.departmentName}
                  onChange={(e) => onUpdateField('departmentName', e.target.value)}
                  className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="tehsilTitleInput"
                  className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1"
                >
                  Report Title
                </label>
                <input
                  id="tehsilTitleInput"
                  type="text"
                  value={state.reportTitle}
                  onChange={(e) => onUpdateField('reportTitle', e.target.value)}
                  className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-base sm:text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-500"
                />
              </div>
            </div>
          </section>
        </aside>

        {/* Right Preview & Table Column */}
        <section
          className={`${
            mobileTab === 'preview' ? 'block' : 'hidden lg:block'
          } flex-1 min-w-0 w-full space-y-4 sm:space-y-5 lg:sticky lg:top-[76px]`}
        >
          {/* Desktop Main Toolbar */}
          <div className="hidden lg:block bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Tehsil-Wise Presentation Ready
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    2 + {photoSlides.length} Tehsil photo{' '}
                    {photoSlides.length === 1 ? 'slide' : 'slides'} (
                    {totalPhotosCount} pics)
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 truncate">
                  {getTehsilExportBaseFilename(state.reportDateIso)}.pptx
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={onExportPptx}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm shadow-sm transition whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                Export PPTX
              </button>

              <button
                type="button"
                onClick={onExportPdf}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs sm:text-sm shadow-sm transition whitespace-nowrap"
              >
                <FileDown className="w-4 h-4 shrink-0" />
                Export PDF
              </button>

              <button
                type="button"
                onClick={onSharePptx}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-extrabold text-xs sm:text-sm transition whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                Share PPTX
              </button>

              <button
                type="button"
                onClick={onSharePdf}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-extrabold text-xs sm:text-sm transition whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                Share PDF
              </button>
            </div>
          </div>

          {/* Live 16:9 Slide Preview Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-3.5 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2.5 py-1 rounded-xl bg-emerald-800 dark:bg-emerald-700 text-white text-xs font-extrabold shrink-0 tabular-nums">
                  Slide {currentSlideIndex + 1} of {totalSlidesCount}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 truncate">
                  {slideLabel}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={currentSlideIndex === 0}
                  onClick={() => setCurrentSlideIndex((i) => Math.max(0, i - 1))}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 hover:text-emerald-800 dark:hover:text-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  disabled={currentSlideIndex === totalSlidesCount - 1}
                  onClick={() =>
                    setCurrentSlideIndex((i) =>
                      Math.min(totalSlidesCount - 1, i + 1)
                    )
                  }
                  className="min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 hover:text-emerald-800 dark:hover:text-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              ref={outerRef}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const diff = touchStartX.current - endX;
                touchStartX.current = null;
                if (Math.abs(diff) > 45) {
                  if (diff > 0 && currentSlideIndex < totalSlidesCount - 1) {
                    setCurrentSlideIndex(currentSlideIndex + 1);
                  } else if (diff < 0 && currentSlideIndex > 0) {
                    setCurrentSlideIndex(currentSlideIndex - 1);
                  }
                }
              }}
              className="relative w-full aspect-video rounded-2xl overflow-hidden bg-white shadow-inner ring-1 ring-slate-200 dark:ring-slate-700 touch-pan-y"
            >
              <div
                className="slide-canvas-root bg-white overflow-hidden"
                style={{ transform: `scale(${stageScale})` }}
              >
                <TehsilSlideCanvas
                  slideIndex={currentSlideIndex}
                  state={state}
                  branding={branding}
                  photosMap={photosMap}
                />
              </div>
            </div>

            {/* Clickable Slide Strip */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Presentation Slides ({totalSlidesCount})
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Tap or swipe to preview
                </span>
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1.5 pt-0.5">
                {Array.from({ length: totalSlidesCount }).map((_, idx) => {
                  const isActive = currentSlideIndex === idx;
                  let sub = 'Title Slide';
                  if (idx === 1) sub = 'District Table';
                  else if (idx >= 2) {
                    const desc = photoSlides[idx - 2];
                    if (desc) {
                      sub = `${desc.tehsilName} (${desc.startIndex}–${desc.endIndex})`;
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={`shrink-0 min-h-[52px] w-36 rounded-xl p-2.5 text-left border-2 transition-all ${
                        isActive
                          ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-emerald-300 dark:hover:border-emerald-700'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-extrabold tabular-nums ${
                          isActive
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Slide {idx + 1}
                      </span>
                      <p
                        className={`text-[11px] font-semibold mt-0.5 truncate tabular-nums ${
                          isActive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {sub}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Native Responsive Tehsil-Wise & District Jhang Total Ledger */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Tehsil-Wise &amp; District Jhang Total Summary
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {dotDate} · {totalPhotosCount} uploaded pictures counted across
                  4 Tehsils
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[540px] border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-3 text-left font-bold">Tehsil</th>
                    <th className="py-3 px-3 text-right font-bold">
                      {state.prevYearLabel}
                    </th>
                    <th className="py-3 px-3 text-right font-bold">
                      {state.currYearLabel}
                    </th>
                    <th className="py-3 px-3 text-right font-bold text-emerald-800 dark:text-emerald-400">
                      Today ({dotDate})
                    </th>
                    <th className="py-3 px-3 text-right font-extrabold text-slate-900 dark:text-slate-100">
                      Tehsil Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {summary.rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-slate-100">
                        Tehsil {row.name}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        {row.prevYearVal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                        {row.currYearVal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/40 tabular-nums">
                        {row.effectiveTodayVal.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-amber-200 bg-amber-50/50 dark:bg-amber-950/30 tabular-nums">
                        {row.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-900 dark:bg-emerald-950 text-white font-black">
                    <td className="py-3.5 px-3">District Jhang Total</td>
                    <td className="py-3.5 px-3 text-right tabular-nums">
                      {summary.districtPrevYear.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums">
                      {summary.districtCurrYear.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right bg-emerald-800 dark:bg-emerald-900 tabular-nums">
                      {summary.districtToday.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right bg-amber-300 text-slate-950 tabular-nums">
                      {summary.districtGrandTotal.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.4)] px-2.5 pt-2 pb-safe">
        <div className="grid grid-cols-4 gap-1.5 max-w-xl mx-auto">
          <button
            type="button"
            onClick={onExportPptx}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-[10px] shadow-sm active:scale-95 transition whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export PPTX</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-[10px] shadow-sm active:scale-95 transition whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>Export PDF</span>
          </button>

          <button
            type="button"
            onClick={onSharePptx}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-extrabold text-[10px] active:scale-95 transition whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>Share PPTX</span>
          </button>

          <button
            type="button"
            onClick={onSharePdf}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-extrabold text-[10px] active:scale-95 transition whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
            <span>Share PDF</span>
          </button>
        </div>
      </div>

      {/* Rollover Confirmation Modal */}
      {rolloverConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setRolloverConfirmOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Roll Over Tehsil-Wise Counts?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              This adds today&apos;s count (+{summary.districtToday.toLocaleString()}{' '}
              across all 4 Tehsils) into Current Year Prior, clears today&apos;s
              Tehsil pictures, resets Today to <span className="font-bold text-slate-800 dark:text-slate-200">0</span>,
              and advances the date to the next day.
            </p>
            <div className="mt-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 p-3.5 text-xs space-y-1.5">
              {summary.rows.map((r) => (
                <div key={r.id} className="flex justify-between">
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">
                    Tehsil {r.name}:
                  </span>
                  <span className="font-extrabold text-emerald-800 dark:text-emerald-300 tabular-nums">
                    {r.currYearVal.toLocaleString()} +{' '}
                    {r.effectiveTodayVal.toLocaleString()} →{' '}
                    {(r.currYearVal + r.effectiveTodayVal).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setRolloverConfirmOpen(false)}
                className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRollOverDay();
                  setRolloverConfirmOpen(false);
                }}
                className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-extrabold text-sm transition"
              >
                Confirm Roll Over
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
