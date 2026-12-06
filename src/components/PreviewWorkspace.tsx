import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Share2,
} from 'lucide-react';
import { GRID_SPECS, PhotoItem, ReportState } from '../types/report';
import { getExportBaseFilename } from '../utils/exporters';
import { SlideCanvas } from './SlideCanvas';

interface PreviewWorkspaceProps {
  visibleOnMobile: boolean;
  state: ReportState;
  photos: PhotoItem[];
  todayCount: number;
  grandTotal: number;
  photoSlidesCount: number;
  totalSlidesCount: number;
  currentSlideIndex: number;
  onSelectSlide: (idx: number) => void;
  onExportPptx: () => void;
  onExportPdf: () => void;
  onSharePptx: () => void;
  onSharePdf: () => void;
}

export const PreviewWorkspace: React.FC<PreviewWorkspaceProps> = ({
  visibleOnMobile,
  state,
  photos,
  todayCount,
  grandTotal,
  photoSlidesCount,
  totalSlidesCount,
  currentSlideIndex,
  onSelectSlide,
  onExportPptx,
  onExportPdf,
  onSharePptx,
  onSharePdf,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [stageScale, setStageScale] = useState(1);
  const touchStartX = useRef<number | null>(null);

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
  }, [visibleOnMobile, currentSlideIndex]);

  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];

  let slideLabel = 'Title Slide';
  if (currentSlideIndex === 1) slideLabel = 'Daily Report Table';
  else if (currentSlideIndex >= 2) {
    slideLabel = `Daily Photos (Page ${currentSlideIndex - 1} of ${photoSlidesCount})`;
  }

  return (
    <section
      className={`${
        visibleOnMobile ? 'block' : 'hidden lg:block'
      } flex-1 min-w-0 w-full space-y-4 sm:space-y-5 lg:sticky lg:top-[76px]`}
    >
      {/* Desktop Main Toolbar */}
      <div className="hidden lg:block bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Ready to Export &amp; Share
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                2 + {photoSlidesCount} photo{' '}
                {photoSlidesCount === 1 ? 'slide' : 'slides'} ({photos.length} pics)
              </span>
            </div>
            <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 truncate">
              {getExportBaseFilename(state.reportDateIso, state.reportTitle)}.pptx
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
              onClick={() => onSelectSlide(Math.max(0, currentSlideIndex - 1))}
              className="min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 hover:text-emerald-800 dark:hover:text-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={currentSlideIndex === totalSlidesCount - 1}
              onClick={() =>
                onSelectSlide(Math.min(totalSlidesCount - 1, currentSlideIndex + 1))
              }
              className="min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 hover:text-emerald-800 dark:hover:text-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 transition"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scaled 16:9 Stage with Mobile Touch Swipe Support (stays authentic white slide surface) */}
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
                onSelectSlide(currentSlideIndex + 1);
              } else if (diff < 0 && currentSlideIndex > 0) {
                onSelectSlide(currentSlideIndex - 1);
              }
            }
          }}
          className="relative w-full aspect-video rounded-2xl overflow-hidden bg-white shadow-inner ring-1 ring-slate-200 dark:ring-slate-700 touch-pan-y"
        >
          <div
            className="slide-canvas-root bg-white overflow-hidden"
            style={{ transform: `scale(${stageScale})` }}
          >
            <SlideCanvas
              slideIndex={currentSlideIndex}
              state={state}
              photos={photos}
              todayCount={todayCount}
              grandTotal={grandTotal}
            />
          </div>
        </div>

        {/* Clickable Slide Thumbnail Strip */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Presentation Slides
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Tap or swipe to preview
            </span>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-2 pt-0.5">
            {Array.from({ length: totalSlidesCount }).map((_, idx) => {
              const isActive = idx === currentSlideIndex;
              let sub = 'Title';
              if (idx === 1) sub = 'Report Table';
              else if (idx >= 2) {
                const pIdx = idx - 2;
                const start = pIdx * spec.perSlide + 1;
                const end = Math.min(photos.length, (pIdx + 1) * spec.perSlide);
                sub = `Pics ${start}–${end}`;
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectSlide(idx)}
                  className={`shrink-0 min-h-[52px] w-28 rounded-xl p-2 text-left border-2 transition-all ${
                    isActive
                      ? 'border-emerald-700 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-emerald-300 dark:hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-extrabold tabular-nums ${
                        isActive
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Slide {idx + 1}
                    </span>
                  </div>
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
    </section>
  );
};
