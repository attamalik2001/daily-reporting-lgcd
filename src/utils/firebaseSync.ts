import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  FitMode,
  GridLayoutKey,
  ReportState,
  TehsilPhotosMap,
  TehsilReportState,
} from '../types/report';
import { computeYesterdayPeriodLabel, getTodayIsoDate } from './dateHelpers';
import { computeTehsilSummary } from './tehsilHelpers';

export const DEFAULT_PORTAL_ID = 'lgcd_district_jhang';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_GRIDS: GridLayoutKey[] = ['4x2', '3x2', '2x2', '5x2'];
const VALID_FITS: FitMode[] = ['contain', 'cover'];

function clampCount(val: unknown): number {
  const n = Math.floor(Number(val) || 0);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(100000000, n);
}

function sanitizeStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : fallback;
  return s.slice(0, maxLen);
}

function sanitizeIsoDate(val: unknown): string {
  if (typeof val === 'string' && ISO_DATE_RE.test(val)) return val;
  return getTodayIsoDate();
}

function sanitizeGrid(val: unknown): GridLayoutKey {
  return VALID_GRIDS.includes(val as GridLayoutKey)
    ? (val as GridLayoutKey)
    : '4x2';
}

function sanitizeFit(val: unknown): FitMode {
  return VALID_FITS.includes(val as FitMode) ? (val as FitMode) : 'contain';
}

export interface FirebaseDailyHistoryEntry {
  id: string;
  portalId: string;
  reportType: 'single' | 'tehsil' | 'suthra';
  reportDateIso: string;
  title: string;
  lgOrDistrictName: string;
  prevYearVal: number;
  currYearVal: number;
  todayVal: number;
  grandTotal: number;
  tehsilBreakdownSummary: string;
  updatedAtLabel: string;
}

export interface CloudDailyReportPayload {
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
  todayCount: number;
  grandTotal: number;
  gridLayout: GridLayoutKey;
  fitMode: FitMode;
}

/**
 * Directly persists Daily Report numeric & header configuration to Firestore
 * without requiring user sign-in. NEVER stores uploaded daily photos or branding images.
 */
export async function saveDailyReportToFirestore(
  state: ReportState,
  todayCount: number,
  grandTotal: number,
  configId: 'dailyReport' | 'suthraPunjabReport' = 'dailyReport'
): Promise<void> {
  const portalId = DEFAULT_PORTAL_ID;
  const path = `portals/${portalId}/configs/${configId}`;
  const ref = doc(db, 'portals', portalId, 'configs', configId);

  const payload = {
    portalId,
    initiativeHeader: sanitizeStr(state.initiativeHeader, 80, 'CM INITIATIVE'),
    departmentName: sanitizeStr(
      state.departmentName,
      120,
      'LG&CD DEPARTMENT DISTRICT JHANG'
    ),
    reportTitle: sanitizeStr(
      state.reportTitle,
      120,
      configId === 'suthraPunjabReport'
        ? 'DAILY SUTHRA PUNJAB REPORT'
        : 'STRAY DOGS CULLING'
    ),
    lgName: sanitizeStr(
      state.lgName,
      120,
      configId === 'suthraPunjabReport'
        ? 'District Jhang'
        : 'Local Govt. Tehsil Jhang'
    ),
    reportDateIso: sanitizeIsoDate(state.reportDateIso),
    prevYearLabel: sanitizeStr(
      state.prevYearLabel,
      80,
      '01.01.2025 to 31.12.2025'
    ),
    prevYearVal: clampCount(state.prevYearVal),
    currYearLabel: sanitizeStr(
      state.currYearLabel,
      80,
      computeYesterdayPeriodLabel(state.reportDateIso)
    ),
    currYearLabelAuto: Boolean(state.currYearLabelAuto),
    currYearVal: clampCount(state.currYearVal),
    manualOverride: Boolean(state.manualOverride),
    manualTodayVal: clampCount(state.manualTodayVal),
    todayCount: clampCount(todayCount),
    grandTotal: clampCount(grandTotal),
    gridLayout: sanitizeGrid(state.gridLayout),
    fitMode: sanitizeFit(state.fitMode),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Directly persists Tehsil-Wise (Jhang, Shorkot, Ahmad Pur Sial, 18-Hazari) and District Total
 * numeric & header data to Firestore without sign-in. NEVER stores pictures.
 */
export async function saveTehsilReportToFirestore(
  state: TehsilReportState,
  photosMap: TehsilPhotosMap
): Promise<void> {
  const portalId = DEFAULT_PORTAL_ID;
  const path = `portals/${portalId}/configs/tehsilReport`;
  const ref = doc(db, 'portals', portalId, 'configs', 'tehsilReport');
  const summary = computeTehsilSummary(state.tehsils, photosMap);

  const byId = (id: string) =>
    summary.rows.find((r) => r.id === id) || {
      prevYearVal: 0,
      currYearVal: 0,
      effectiveTodayVal: 0,
      manualOverride: false,
    };

  const jhang = byId('jhang');
  const shorkot = byId('shorkot');
  const ahmad = byId('ahmad-pur-sial');
  const hazari18 = byId('18-hazari');

  const payload = {
    portalId,
    initiativeHeader: sanitizeStr(state.initiativeHeader, 80, 'CM INITIATIVE'),
    departmentName: sanitizeStr(
      state.departmentName,
      120,
      'LG&CD DEPARTMENT DISTRICT JHANG'
    ),
    reportTitle: sanitizeStr(
      state.reportTitle,
      140,
      'STRAY DOGS CULLING — TEHSIL WISE REPORT'
    ),
    reportDateIso: sanitizeIsoDate(state.reportDateIso),
    prevYearLabel: sanitizeStr(
      state.prevYearLabel,
      80,
      '01.01.2025 to 31.12.2025'
    ),
    currYearLabel: sanitizeStr(
      state.currYearLabel,
      80,
      computeYesterdayPeriodLabel(state.reportDateIso)
    ),
    currYearLabelAuto: Boolean(state.currYearLabelAuto),
    gridLayout: sanitizeGrid(state.gridLayout),
    fitMode: sanitizeFit(state.fitMode),
    jhangPrevYear: clampCount(jhang.prevYearVal),
    jhangCurrYear: clampCount(jhang.currYearVal),
    jhangToday: clampCount(jhang.effectiveTodayVal),
    jhangManualOverride: Boolean(jhang.manualOverride),
    shorkotPrevYear: clampCount(shorkot.prevYearVal),
    shorkotCurrYear: clampCount(shorkot.currYearVal),
    shorkotToday: clampCount(shorkot.effectiveTodayVal),
    shorkotManualOverride: Boolean(shorkot.manualOverride),
    ahmadPurSialPrevYear: clampCount(ahmad.prevYearVal),
    ahmadPurSialCurrYear: clampCount(ahmad.currYearVal),
    ahmadPurSialToday: clampCount(ahmad.effectiveTodayVal),
    ahmadPurSialManualOverride: Boolean(ahmad.manualOverride),
    hazari18PrevYear: clampCount(hazari18.prevYearVal),
    hazari18CurrYear: clampCount(hazari18.currYearVal),
    hazari18Today: clampCount(hazari18.effectiveTodayVal),
    hazari18ManualOverride: Boolean(hazari18.manualOverride),
    districtPrevYear: clampCount(summary.districtPrevYear),
    districtCurrYear: clampCount(summary.districtCurrYear),
    districtToday: clampCount(summary.districtToday),
    districtGrandTotal: clampCount(summary.districtGrandTotal),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Directly saves a dated numeric summary snapshot to `/portals/lgcd_district_jhang/dailyHistory/{recordId}`.
 * NEVER stores pictures.
 */
export async function saveHistoryRecordToFirestore(params: {
  reportType: 'single' | 'tehsil' | 'suthra';
  reportDateIso: string;
  title: string;
  lgOrDistrictName: string;
  prevYearVal: number;
  currYearVal: number;
  todayVal: number;
  grandTotal: number;
  tehsilBreakdownSummary: string;
}): Promise<void> {
  const portalId = DEFAULT_PORTAL_ID;
  const safeDate = sanitizeIsoDate(params.reportDateIso);
  const recordId = `${params.reportType}_${safeDate}`;
  const path = `portals/${portalId}/dailyHistory/${recordId}`;
  const ref = doc(db, 'portals', portalId, 'dailyHistory', recordId);

  const mutableFields = {
    reportType: params.reportType,
    reportDateIso: safeDate,
    title: sanitizeStr(params.title, 140),
    lgOrDistrictName: sanitizeStr(params.lgOrDistrictName, 120),
    prevYearVal: clampCount(params.prevYearVal),
    currYearVal: clampCount(params.currYearVal),
    todayVal: clampCount(params.todayVal),
    grandTotal: clampCount(params.grandTotal),
    tehsilBreakdownSummary: sanitizeStr(params.tehsilBreakdownSummary, 300),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, mutableFields);
    } else {
      await setDoc(ref, {
        portalId,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteHistoryRecordFromFirestore(
  recordId: string
): Promise<void> {
  const portalId = DEFAULT_PORTAL_ID;
  const path = `portals/${portalId}/dailyHistory/${recordId}`;
  try {
    await deleteDoc(doc(db, 'portals', portalId, 'dailyHistory', recordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudReportsOnce(): Promise<{
  dailyConfig: CloudDailyReportPayload | null;
  tehsilConfig: Partial<TehsilReportState> | null;
  suthraConfig: CloudDailyReportPayload | null;
}> {
  const portalId = DEFAULT_PORTAL_ID;
  const dailyPath = `portals/${portalId}/configs/dailyReport`;
  const tehsilPath = `portals/${portalId}/configs/tehsilReport`;
  const suthraPath = `portals/${portalId}/configs/suthraPunjabReport`;

  let dailyConfig: CloudDailyReportPayload | null = null;
  let tehsilConfig: Partial<TehsilReportState> | null = null;
  let suthraConfig: CloudDailyReportPayload | null = null;

  try {
    const dailySnap = await getDoc(
      doc(db, 'portals', portalId, 'configs', 'dailyReport')
    );
    if (dailySnap.exists()) {
      const d = dailySnap.data();
      dailyConfig = {
        initiativeHeader: sanitizeStr(d.initiativeHeader, 80, 'CM INITIATIVE'),
        departmentName: sanitizeStr(
          d.departmentName,
          120,
          'LG&CD DEPARTMENT DISTRICT JHANG'
        ),
        reportTitle: sanitizeStr(d.reportTitle, 120, 'STRAY DOGS CULLING'),
        lgName: sanitizeStr(d.lgName, 120, 'Local Govt. Tehsil Jhang'),
        reportDateIso: sanitizeIsoDate(d.reportDateIso),
        prevYearLabel: sanitizeStr(d.prevYearLabel, 80),
        prevYearVal: clampCount(d.prevYearVal),
        currYearLabel: sanitizeStr(d.currYearLabel, 80),
        currYearLabelAuto: Boolean(d.currYearLabelAuto),
        currYearVal: clampCount(d.currYearVal),
        manualOverride: Boolean(d.manualOverride),
        manualTodayVal: clampCount(d.manualTodayVal),
        todayCount: clampCount(d.todayCount),
        grandTotal: clampCount(d.grandTotal),
        gridLayout: sanitizeGrid(d.gridLayout),
        fitMode: sanitizeFit(d.fitMode),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, dailyPath);
  }

  try {
    const suthraSnap = await getDoc(
      doc(db, 'portals', portalId, 'configs', 'suthraPunjabReport')
    );
    if (suthraSnap.exists()) {
      const d = suthraSnap.data();
      suthraConfig = {
        initiativeHeader: sanitizeStr(d.initiativeHeader, 80, 'CM INITIATIVE'),
        departmentName: sanitizeStr(
          d.departmentName,
          120,
          'LG&CD DEPARTMENT DISTRICT JHANG'
        ),
        reportTitle: sanitizeStr(
          d.reportTitle,
          120,
          'DAILY SUTHRA PUNJAB REPORT'
        ),
        lgName: sanitizeStr(d.lgName, 120, 'District Jhang'),
        reportDateIso: sanitizeIsoDate(d.reportDateIso),
        prevYearLabel: sanitizeStr(d.prevYearLabel, 80),
        prevYearVal: clampCount(d.prevYearVal),
        currYearLabel: sanitizeStr(d.currYearLabel, 80),
        currYearLabelAuto: Boolean(d.currYearLabelAuto),
        currYearVal: clampCount(d.currYearVal),
        manualOverride: Boolean(d.manualOverride),
        manualTodayVal: clampCount(d.manualTodayVal),
        todayCount: clampCount(d.todayCount),
        grandTotal: clampCount(d.grandTotal),
        gridLayout: sanitizeGrid(d.gridLayout),
        fitMode: sanitizeFit(d.fitMode),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, suthraPath);
  }

  try {
    const tehsilSnap = await getDoc(
      doc(db, 'portals', portalId, 'configs', 'tehsilReport')
    );
    if (tehsilSnap.exists()) {
      const d = tehsilSnap.data();
      tehsilConfig = {
        initiativeHeader: sanitizeStr(d.initiativeHeader, 80, 'CM INITIATIVE'),
        departmentName: sanitizeStr(
          d.departmentName,
          120,
          'LG&CD DEPARTMENT DISTRICT JHANG'
        ),
        reportTitle: sanitizeStr(
          d.reportTitle,
          140,
          'STRAY DOGS CULLING — TEHSIL WISE REPORT'
        ),
        reportDateIso: sanitizeIsoDate(d.reportDateIso),
        prevYearLabel: sanitizeStr(d.prevYearLabel, 80),
        currYearLabel: sanitizeStr(d.currYearLabel, 80),
        currYearLabelAuto: Boolean(d.currYearLabelAuto),
        gridLayout: sanitizeGrid(d.gridLayout),
        fitMode: sanitizeFit(d.fitMode),
        tehsils: [
          {
            id: 'jhang',
            name: 'Jhang',
            prevYearVal: clampCount(d.jhangPrevYear),
            currYearVal: clampCount(d.jhangCurrYear),
            todayVal: clampCount(d.jhangToday),
            manualOverride:
              Boolean(d.jhangManualOverride) || clampCount(d.jhangToday) > 0,
          },
          {
            id: 'shorkot',
            name: 'Shorkot',
            prevYearVal: clampCount(d.shorkotPrevYear),
            currYearVal: clampCount(d.shorkotCurrYear),
            todayVal: clampCount(d.shorkotToday),
            manualOverride:
              Boolean(d.shorkotManualOverride) || clampCount(d.shorkotToday) > 0,
          },
          {
            id: 'ahmad-pur-sial',
            name: 'Ahmad Pur Sial',
            prevYearVal: clampCount(d.ahmadPurSialPrevYear),
            currYearVal: clampCount(d.ahmadPurSialCurrYear),
            todayVal: clampCount(d.ahmadPurSialToday),
            manualOverride:
              Boolean(d.ahmadPurSialManualOverride) ||
              clampCount(d.ahmadPurSialToday) > 0,
          },
          {
            id: '18-hazari',
            name: '18-Hazari',
            prevYearVal: clampCount(d.hazari18PrevYear),
            currYearVal: clampCount(d.hazari18CurrYear),
            todayVal: clampCount(d.hazari18Today),
            manualOverride:
              Boolean(d.hazari18ManualOverride) ||
              clampCount(d.hazari18Today) > 0,
          },
        ],
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, tehsilPath);
  }

  return { dailyConfig, tehsilConfig, suthraConfig };
}

export function subscribeDailyHistory(
  onRecords: (records: FirebaseDailyHistoryEntry[]) => void,
  onErrorCallback?: (err: Error) => void
): () => void {
  const portalId = DEFAULT_PORTAL_ID;
  const path = `portals/${portalId}/dailyHistory`;
  const q = query(
    collection(db, 'portals', portalId, 'dailyHistory'),
    where('portalId', '==', portalId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: FirebaseDailyHistoryEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.updatedAt as Timestamp | undefined;
        let updatedAtLabel = 'Just now';
        if (ts && typeof ts.toDate === 'function') {
          updatedAtLabel = ts.toDate().toLocaleString();
        }
        return {
          id: docSnap.id,
          portalId: String(d.portalId || portalId),
          reportType:
            d.reportType === 'tehsil'
              ? 'tehsil'
              : d.reportType === 'suthra'
              ? 'suthra'
              : 'single',
          reportDateIso: sanitizeIsoDate(d.reportDateIso),
          title: sanitizeStr(d.title, 140),
          lgOrDistrictName: sanitizeStr(d.lgOrDistrictName, 120),
          prevYearVal: clampCount(d.prevYearVal),
          currYearVal: clampCount(d.currYearVal),
          todayVal: clampCount(d.todayVal),
          grandTotal: clampCount(d.grandTotal),
          tehsilBreakdownSummary: sanitizeStr(d.tehsilBreakdownSummary, 300),
          updatedAtLabel,
        };
      });

      list.sort((a, b) => b.reportDateIso.localeCompare(a.reportDateIso));
      onRecords(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onErrorCallback && wrapped instanceof Error) {
          onErrorCallback(wrapped);
        }
      }
    }
  );
}
