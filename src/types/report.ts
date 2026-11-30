export type GridLayoutKey = '4x2' | '3x2' | '2x2' | '5x2';
export type FitMode = 'contain' | 'cover';
export type ExportIntent = 'export' | 'share';
export type MobileTab = 'controls' | 'preview';
export type AppPage = 'dashboard' | 'report' | 'tehsil' | 'suthra';
export type TehsilId = 'jhang' | 'shorkot' | 'ahmad-pur-sial' | '18-hazari';

export interface TehsilRow {
  id: TehsilId;
  name: string;
  prevYearVal: number;
  currYearVal: number;
  todayVal: number;
  manualOverride: boolean;
}

export type TehsilPhotosMap = Record<TehsilId, PhotoItem[]>;

export interface TehsilReportState {
  initiativeHeader: string;
  departmentName: string;
  reportTitle: string;
  reportDateIso: string;
  prevYearLabel: string;
  currYearLabel: string;
  currYearLabelAuto: boolean;
  gridLayout: GridLayoutKey;
  fitMode: FitMode;
  tehsils: TehsilRow[];
}

export interface GridSpec {
  cols: number;
  rows: number;
  perSlide: number;
}

export const GRID_SPECS: Record<GridLayoutKey, GridSpec> = {
  '4x2': { cols: 4, rows: 2, perSlide: 8 },
  '3x2': { cols: 3, rows: 2, perSlide: 6 },
  '2x2': { cols: 2, rows: 2, perSlide: 4 },
  '5x2': { cols: 5, rows: 2, perSlide: 10 },
};

export const CONFIG_STORAGE_KEY = 'lgcd_jhang_report_config_v3';
export const BRANDING_STORAGE_KEY = 'lgcd_jhang_branding_v3';
export const TEHSIL_REPORT_STORAGE_KEY = 'lgcd_jhang_tehsil_report_v1';
export const SUTHRA_REPORT_STORAGE_KEY = 'lgcd_jhang_suthra_report_v1';

export const PPTX_MIME =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const PDF_MIME = 'application/pdf';

export interface PhotoItem {
  id: string;
  name: string;
  originalSize: number;
  optimizedSize: number;
  dataUrl: string;
  width: number;
  height: number;
}

export interface BrandingAssets {
  leftPortrait: string | null;
  centerEmblem: string | null;
  rightPortrait: string | null;
}

export interface ReportState {
  initiativeHeader: string;
  departmentName: string;
  reportTitle: string;
  lgName: string;
  reportDateIso: string;
  prevYearLabel: string;
  prevYearVal: number;
  currYearLabel: string;
  currYearLabelAuto: boolean;
  currYearVal: number;
  manualOverride: boolean;
  manualTodayVal: number;
  gridLayout: GridLayoutKey;
  fitMode: FitMode;
  branding: BrandingAssets;
}

export interface ReadyExport {
  blob: Blob;
  file: File;
  filename: string;
  mimeType: string;
  objectUrl: string;
  base64DataUrl: string;
  typeKey: 'pptx' | 'pdf';
  slideCount: number;
  intent: ExportIntent;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
