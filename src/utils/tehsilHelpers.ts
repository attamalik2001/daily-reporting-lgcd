import {
  GRID_SPECS,
  GridLayoutKey,
  PhotoItem,
  TEHSIL_REPORT_STORAGE_KEY,
  TehsilId,
  TehsilPhotosMap,
  TehsilReportState,
  TehsilRow,
} from '../types/report';
import { computeYesterdayPeriodLabel, getTodayIsoDate } from './dateHelpers';

export const DEFAULT_TEHSILS: Array<{ id: TehsilId; name: string }> = [
  { id: 'jhang', name: 'Jhang' },
  { id: 'shorkot', name: 'Shorkot' },
  { id: 'ahmad-pur-sial', name: 'Ahmad Pur Sial' },
  { id: '18-hazari', name: '18-Hazari' },
];

export function createEmptyTehsilPhotosMap(): TehsilPhotosMap {
  return {
    jhang: [],
    shorkot: [],
    'ahmad-pur-sial': [],
    '18-hazari': [],
  };
}

export function getTotalTehsilPhotosCount(photosMap: TehsilPhotosMap): number {
  return DEFAULT_TEHSILS.reduce(
    (sum, item) => sum + (photosMap[item.id]?.length || 0),
    0
  );
}

export interface TehsilComputedRow extends TehsilRow {
  photoCount: number;
  effectiveTodayVal: number;
  total: number;
}

export interface TehsilComputedSummary {
  rows: TehsilComputedRow[];
  districtPrevYear: number;
  districtCurrYear: number;
  districtToday: number;
  districtPhotosCount: number;
  districtGrandTotal: number;
}

export function computeTehsilSummary(
  tehsils: TehsilRow[],
  photosMap: TehsilPhotosMap = createEmptyTehsilPhotosMap()
): TehsilComputedSummary {
  let districtPrevYear = 0;
  let districtCurrYear = 0;
  let districtToday = 0;
  let districtPhotosCount = 0;

  const rows: TehsilComputedRow[] = tehsils.map((t) => {
    const prev = Math.max(0, Number(t.prevYearVal) || 0);
    const curr = Math.max(0, Number(t.currYearVal) || 0);
    const photoCount = photosMap[t.id]?.length || 0;
    const effectiveTodayVal = t.manualOverride
      ? Math.max(0, Number(t.todayVal) || 0)
      : photoCount;
    const total = prev + curr + effectiveTodayVal;

    districtPrevYear += prev;
    districtCurrYear += curr;
    districtToday += effectiveTodayVal;
    districtPhotosCount += photoCount;

    return {
      ...t,
      prevYearVal: prev,
      currYearVal: curr,
      todayVal: effectiveTodayVal,
      photoCount,
      effectiveTodayVal,
      total,
    };
  });

  return {
    rows,
    districtPrevYear,
    districtCurrYear,
    districtToday,
    districtPhotosCount,
    districtGrandTotal: districtPrevYear + districtCurrYear + districtToday,
  };
}

export interface TehsilPhotoSlideDescriptor {
  slideNumber: number; // 1-based slide index in full deck (starts at 3)
  tehsilId: TehsilId;
  tehsilName: string;
  tehsilPageIndex: number; // 0-based page within this tehsil
  tehsilTotalPages: number;
  totalTehsilPhotos: number;
  startIndex: number; // 1-based index of first photo on this slide
  endIndex: number; // 1-based index of last photo on this slide
  photos: PhotoItem[];
}

export function buildTehsilPhotoSlides(
  tehsils: TehsilRow[],
  photosMap: TehsilPhotosMap,
  gridLayout: GridLayoutKey
): TehsilPhotoSlideDescriptor[] {
  const spec = GRID_SPECS[gridLayout] || GRID_SPECS['4x2'];
  const descriptors: TehsilPhotoSlideDescriptor[] = [];
  let slideNum = 3;

  for (const tehsil of tehsils) {
    const list = photosMap[tehsil.id] || [];
    if (list.length === 0) continue;

    const totalPages = Math.ceil(list.length / spec.perSlide);
    for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
      const start = pageIdx * spec.perSlide;
      const chunk = list.slice(start, start + spec.perSlide);
      descriptors.push({
        slideNumber: slideNum++,
        tehsilId: tehsil.id,
        tehsilName: tehsil.name,
        tehsilPageIndex: pageIdx,
        tehsilTotalPages: totalPages,
        totalTehsilPhotos: list.length,
        startIndex: start + 1,
        endIndex: start + chunk.length,
        photos: chunk,
      });
    }
  }

  return descriptors;
}

export function createInitialTehsilState(): TehsilReportState {
  const defaultIsoDate = getTodayIsoDate();
  const base: TehsilReportState = {
    initiativeHeader: 'CM INITIATIVE',
    departmentName: 'LG&CD DEPARTMENT DISTRICT JHANG',
    reportTitle: 'STRAY DOGS CULLING — TEHSIL WISE REPORT',
    reportDateIso: defaultIsoDate,
    prevYearLabel: '01.01.2025 to 31.12.2025',
    currYearLabel: computeYesterdayPeriodLabel(defaultIsoDate),
    currYearLabelAuto: true,
    gridLayout: '4x2',
    fitMode: 'contain',
    tehsils: DEFAULT_TEHSILS.map((item) => ({
      id: item.id,
      name: item.name,
      prevYearVal: item.id === 'jhang' ? 8342 : 0,
      currYearVal: item.id === 'jhang' ? 7442 : 0,
      todayVal: 0,
      manualOverride: false,
    })),
  };

  try {
    const raw = localStorage.getItem(TEHSIL_REPORT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.initiativeHeader !== undefined) {
        base.initiativeHeader = parsed.initiativeHeader;
      }
      if (parsed.departmentName !== undefined) {
        base.departmentName = parsed.departmentName;
      }
      if (parsed.reportTitle !== undefined) {
        base.reportTitle = parsed.reportTitle;
      }
      if (parsed.prevYearLabel !== undefined) {
        base.prevYearLabel = parsed.prevYearLabel;
      }
      if (parsed.gridLayout && GRID_SPECS[parsed.gridLayout as GridLayoutKey]) {
        base.gridLayout = parsed.gridLayout;
      }
      if (parsed.fitMode === 'contain' || parsed.fitMode === 'cover') {
        base.fitMode = parsed.fitMode;
      }
      if (Array.isArray(parsed.tehsils)) {
        base.tehsils = DEFAULT_TEHSILS.map((def) => {
          const found = parsed.tehsils.find(
            (r: Partial<TehsilRow>) => r && r.id === def.id
          );
          if (!found) {
            return {
              id: def.id,
              name: def.name,
              prevYearVal: def.id === 'jhang' ? 8342 : 0,
              currYearVal: def.id === 'jhang' ? 7442 : 0,
              todayVal: 0,
              manualOverride: false,
            };
          }
          return {
            id: def.id,
            name: def.name,
            prevYearVal: Math.max(0, Number(found.prevYearVal) || 0),
            currYearVal: Math.max(0, Number(found.currYearVal) || 0),
            todayVal: Math.max(0, Number(found.todayVal) || 0),
            manualOverride: Boolean(found.manualOverride),
          };
        });
      }
    }
  } catch (err) {
    console.warn('Tehsil report load warning:', err);
  }

  return base;
}
