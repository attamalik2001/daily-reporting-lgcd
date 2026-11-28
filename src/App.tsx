import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  ArrowLeft,
  Download,
  FileDown,
  Presentation,
  Share2,
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
import { ControlSidebar } from './components/ControlSidebar';
import { DashboardPage } from './components/DashboardPage';
import {
  ClearPhotosModal,
  ExportProgressModal,
  RolloverModal,
  SaveShareSheet,
} from './components/Modals';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PreviewWorkspace } from './components/PreviewWorkspace';
import { PrintSlides } from './components/PrintSlides';
import { PrintTehsilSlides } from './components/PrintTehsilSlides';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TehsilReportPage } from './components/TehsilReportPage';
import {
  AppPage,
  BRANDING_STORAGE_KEY,
  BrandingAssets,
  CONFIG_STORAGE_KEY,
  ExportIntent,
  FitMode,
  GRID_SPECS,
  GridLayoutKey,
  MobileTab,
  PhotoItem,
  ReadyExport,
  ReportState,
  TEHSIL_REPORT_STORAGE_KEY,
  TehsilId,
  TehsilPhotosMap,
  TehsilReportState,
  ToastItem,
} from './types/report';
import {
  addOneDayIso,
  computeYesterdayPeriodLabel,
  formatIsoToDotDate,
  getTodayIsoDate,
  yieldFrame,
} from './utils/dateHelpers';
import { buildPdfExport, buildPptxExport } from './utils/exporters';
import {
  buildTehsilPdfExport,
  buildTehsilPptxExport,
} from './utils/tehsilExporters';
import {
  buildTehsilPhotoSlides,
  computeTehsilSummary,
  createEmptyTehsilPhotosMap,
  createInitialTehsilState,
  getTotalTehsilPhotosCount,
} from './utils/tehsilHelpers';
import {
  compressBrandingImage,
  optimizeUploadedDailyPhoto,
  readBlobAsDataUrl,
} from './utils/imageProcessing';
import {
  loadBrandingFromIndexedDb,
  saveBrandingToIndexedDb,
} from './utils/brandingDb';
import {
  FirebaseDailyHistoryEntry,
  deleteHistoryRecordFromFirestore,
  loadCloudReportsOnce,
  saveDailyReportToFirestore,
  saveHistoryRecordToFirestore,
  saveTehsilReportToFirestore,
  subscribeDailyHistory,
} from './utils/firebaseSync';

function createInitialState(): ReportState {
  const defaultIsoDate = getTodayIsoDate();
  const base: ReportState = {
    initiativeHeader: 'CM INITIATIVE',
    departmentName: 'LG&CD DEPARTMENT DISTRICT JHANG',
    reportTitle: 'STRAY DOGS CULLING',
    lgName: 'Local Govt. Tehsil Jhang',
    reportDateIso: defaultIsoDate,
    prevYearLabel: '01.01.2025 to 31.12.2025',
    prevYearVal: 8342,
    currYearLabel: computeYesterdayPeriodLabel(defaultIsoDate),
    currYearLabelAuto: true,
    currYearVal: 7442,
    manualOverride: false,
    manualTodayVal: 0,
    gridLayout: '4x2',
    fitMode: 'contain',
    branding: {
      leftPortrait: null,
      centerEmblem: null,
      rightPortrait: null,
    },
  };

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.initiativeHeader !== undefined)
        base.initiativeHeader = parsed.initiativeHeader;
      if (parsed.departmentName !== undefined)
        base.departmentName = parsed.departmentName;
      if (parsed.reportTitle !== undefined) {
        base.reportTitle =
          String(parsed.reportTitle).trim().toUpperCase() === 'STRAY DOGS KILLING'
            ? 'STRAY DOGS CULLING'
            : parsed.reportTitle;
      }
      if (parsed.lgName !== undefined) base.lgName = parsed.lgName;
      if (parsed.prevYearLabel !== undefined)
        base.prevYearLabel = parsed.prevYearLabel;
      if (parsed.prevYearVal !== undefined)
        base.prevYearVal = Number(parsed.prevYearVal) || 0;
      if (parsed.currYearVal !== undefined)
        base.currYearVal = Number(parsed.currYearVal) || 0;
      if (parsed.gridLayout && GRID_SPECS[parsed.gridLayout as GridLayoutKey]) {
        base.gridLayout = parsed.gridLayout;
      }
      if (parsed.fitMode === 'contain' || parsed.fitMode === 'cover') {
        base.fitMode = parsed.fitMode;
      }
    }
  } catch (err) {
    console.warn('Config load warning:', err);
  }

  try {
    const rawBrand = localStorage.getItem(BRANDING_STORAGE_KEY);
    if (rawBrand) {
      const b = JSON.parse(rawBrand);
      base.branding = {
        leftPortrait: b.leftPortrait || null,
        centerEmblem: b.centerEmblem || null,
        rightPortrait: b.rightPortrait || null,
      };
    }
  } catch (err) {
    console.warn('Branding load warning:', err);
  }

  return base;
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [state, setState] = useState<ReportState>(() => createInitialState());
  const [tehsilState, setTehsilState] = useState<TehsilReportState>(() =>
    createInitialTehsilState()
  );
  const [tehsilPhotos, setTehsilPhotos] = useState<TehsilPhotosMap>(() =>
    createEmptyTehsilPhotosMap()
  );
  const [uploadingTehsilId, setUploadingTehsilId] = useState<TehsilId | null>(
    null
  );
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>('controls');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [exportProgress, setExportProgress] = useState<{
    visible: boolean;
    title: string;
    status: string;
    pct: number;
  }>({ visible: false, title: '', status: '', pct: 5 });

  const [readyExport, setReadyExport] = useState<ReadyExport | null>(null);
  const [highlightDownload, setHighlightDownload] = useState(false);
  const [rolloverOpen, setRolloverOpen] = useState(false);
  const [clearPhotosOpen, setClearPhotosOpen] = useState(false);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseSyncing, setFirebaseSyncing] = useState(false);
  const [cloudHistory, setCloudHistory] = useState<FirebaseDailyHistoryEntry[]>([]);
  const [lastCloudSyncLabel, setLastCloudSyncLabel] = useState<string | null>(
    null
  );

  const objectUrlTimerRef = useRef<number | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  useEffect(() => {
    let active = true;
    loadBrandingFromIndexedDb().then((saved) => {
      if (!active || !saved) return;
      setState((prev) => {
        const merged: BrandingAssets = {
          leftPortrait: prev.branding.leftPortrait || saved.leftPortrait || null,
          centerEmblem: prev.branding.centerEmblem || saved.centerEmblem || null,
          rightPortrait: prev.branding.rightPortrait || saved.rightPortrait || null,
        };
        if (
          merged.leftPortrait === prev.branding.leftPortrait &&
          merged.centerEmblem === prev.branding.centerEmblem &&
          merged.rightPortrait === prev.branding.rightPortrait
        ) {
          return prev;
        }
        try {
          localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore localStorage quota if IndexedDB holds it
        }
        return { ...prev, branding: merged };
      });
    });
    return () => {
      active = false;
      if (objectUrlTimerRef.current) {
        window.clearTimeout(objectUrlTimerRef.current);
      }
      if (activeObjectUrlRef.current) {
        try {
          URL.revokeObjectURL(activeObjectUrlRef.current);
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const todayCount = state.manualOverride
    ? Math.max(0, Number(state.manualTodayVal) || 0)
    : photos.length;

  const grandTotal =
    Math.max(0, Number(state.prevYearVal) || 0) +
    Math.max(0, Number(state.currYearVal) || 0) +
    todayCount;

  const photoSlidesCount = useMemo(() => {
    if (photos.length === 0) return 0;
    const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
    return Math.ceil(photos.length / spec.perSlide);
  }, [photos.length, state.gridLayout]);

  const totalSlidesCount = 2 + photoSlidesCount;

  useEffect(() => {
    if (currentSlideIndex >= totalSlidesCount) {
      setCurrentSlideIndex(Math.max(0, totalSlidesCount - 1));
    }
  }, [totalSlidesCount, currentSlideIndex]);

  const saveConfigToStorage = useCallback(
    (nextState: ReportState): boolean => {
      try {
        localStorage.setItem(
          CONFIG_STORAGE_KEY,
          JSON.stringify({
            initiativeHeader: nextState.initiativeHeader,
            departmentName: nextState.departmentName,
            reportTitle: nextState.reportTitle,
            lgName: nextState.lgName,
            prevYearLabel: nextState.prevYearLabel,
            prevYearVal: nextState.prevYearVal,
            currYearVal: nextState.currYearVal,
            gridLayout: nextState.gridLayout,
            fitMode: nextState.fitMode,
          })
        );
        return true;
      } catch (err) {
        console.error('Config save error:', err);
        showToast('Could not save settings to device storage.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const saveTehsilToStorage = useCallback(
    (nextTehsil: TehsilReportState): boolean => {
      try {
        localStorage.setItem(
          TEHSIL_REPORT_STORAGE_KEY,
          JSON.stringify(nextTehsil)
        );
        return true;
      } catch (err) {
        console.error('Tehsil report save error:', err);
        showToast('Could not save Tehsil-wise report to device storage.', 'error');
        return false;
      }
    },
    [showToast]
  );

  useEffect(() => {
    let unsubHistory: (() => void) | null = null;
    let active = true;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      if (unsubHistory) {
        unsubHistory();
        unsubHistory = null;
      }

      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setCloudHistory([]);
        return;
      }

      try {
        const { dailyConfig, tehsilConfig } = await loadCloudReportsOnce(
          user.uid
        );
        if (!active) return;

        if (dailyConfig) {
          setState((prev) => {
            const next: ReportState = {
              ...prev,
              initiativeHeader: dailyConfig.initiativeHeader,
              departmentName: dailyConfig.departmentName,
              reportTitle: dailyConfig.reportTitle,
              lgName: dailyConfig.lgName,
              reportDateIso: dailyConfig.reportDateIso,
              prevYearLabel: dailyConfig.prevYearLabel,
              prevYearVal: dailyConfig.prevYearVal,
              currYearLabel: dailyConfig.currYearLabel,
              currYearLabelAuto: dailyConfig.currYearLabelAuto,
              currYearVal: dailyConfig.currYearVal,
              manualOverride: dailyConfig.manualOverride,
              manualTodayVal: dailyConfig.manualTodayVal,
              gridLayout: dailyConfig.gridLayout,
              fitMode: dailyConfig.fitMode,
            };
            saveConfigToStorage(next);
            return next;
          });
        }

        if (tehsilConfig) {
          setTehsilState((prev) => {
            const next: TehsilReportState = {
              ...prev,
              ...tehsilConfig,
            };
            saveTehsilToStorage(next);
            return next;
          });
        }
      } catch (err) {
        console.warn('Cloud load warning:', err);
      }

      unsubHistory = subscribeDailyHistory(
        user.uid,
        (records) => {
          if (active) setCloudHistory(records);
        },
        (err) => {
          console.warn('History listener warning:', err);
        }
      );
    });

    return () => {
      active = false;
      unsubAuth();
      if (unsubHistory) unsubHistory();
    };
  }, [saveConfigToStorage, saveTehsilToStorage]);

  const ensureFirebaseUser = useCallback(async (): Promise<User | null> => {
    if (firebaseUser) return firebaseUser;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(
        `Signed in as ${cred.user.displayName || cred.user.email || 'User'}`,
        'success'
      );
      return cred.user;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code !== 'auth/popup-closed-by-user') {
        showToast('Google Sign-In could not complete. Please try again.', 'error');
      }
      return null;
    }
  }, [firebaseUser, showToast]);

  const handleGoogleSignIn = useCallback(async () => {
    await ensureFirebaseUser();
  }, [ensureFirebaseUser]);

  const handleGoogleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setCloudHistory([]);
      setLastCloudSyncLabel(null);
      showToast('Signed out from Firebase.', 'info');
    } catch {
      showToast('Could not sign out right now.', 'error');
    }
  }, [showToast]);

  const syncDailyOnlyToCloud = useCallback(
    async (
      uid: string,
      targetState: ReportState,
      targetTodayCount: number,
      targetGrandTotal: number
    ) => {
      await saveDailyReportToFirestore(
        uid,
        targetState,
        targetTodayCount,
        targetGrandTotal
      );
      await saveHistoryRecordToFirestore(uid, {
        reportType: 'single',
        reportDateIso: targetState.reportDateIso,
        title: targetState.reportTitle,
        lgOrDistrictName: targetState.lgName,
        prevYearVal: targetState.prevYearVal,
        currYearVal: targetState.currYearVal,
        todayVal: targetTodayCount,
        grandTotal: targetGrandTotal,
        tehsilBreakdownSummary: '',
      });
    },
    []
  );

  const syncTehsilOnlyToCloud = useCallback(
    async (
      uid: string,
      targetTehsilState: TehsilReportState,
      targetTehsilPhotos: TehsilPhotosMap
    ) => {
      const summary = computeTehsilSummary(
        targetTehsilState.tehsils,
        targetTehsilPhotos
      );
      const breakdown = summary.rows
        .map((r) => `${r.name}: ${r.effectiveTodayVal.toLocaleString()}`)
        .join(' · ');

      await saveTehsilReportToFirestore(
        uid,
        targetTehsilState,
        targetTehsilPhotos
      );
      await saveHistoryRecordToFirestore(uid, {
        reportType: 'tehsil',
        reportDateIso: targetTehsilState.reportDateIso,
        title: targetTehsilState.reportTitle,
        lgOrDistrictName: 'District Jhang (4 Tehsils)',
        prevYearVal: summary.districtPrevYear,
        currYearVal: summary.districtCurrYear,
        todayVal: summary.districtToday,
        grandTotal: summary.districtGrandTotal,
        tehsilBreakdownSummary: `${breakdown} (Today)`,
      });
    },
    []
  );

  const saveBrandingToStorage = useCallback(
    async (branding: BrandingAssets) => {
      let localOk = false;
      try {
        localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(branding));
        localOk = true;
      } catch (err) {
        console.warn('Branding localStorage quota warning:', err);
      }
      const idbOk = await saveBrandingToIndexedDb(branding);
      if (!localOk && !idbOk) {
        showToast(
          'Image applied for this session, but browser storage is full.',
          'warning'
        );
      }
    },
    [showToast]
  );

  const handleUpdateField = useCallback(
    <K extends keyof ReportState>(key: K, value: ReportState[K]) => {
      setState((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleGridLayoutChange = useCallback(
    (gridLayout: GridLayoutKey) => {
      setState((prev) => {
        const next = { ...prev, gridLayout };
        saveConfigToStorage(next);
        return next;
      });
    },
    [saveConfigToStorage]
  );

  const handleFitModeChange = useCallback(
    (fitMode: FitMode) => {
      setState((prev) => {
        const next = { ...prev, fitMode };
        saveConfigToStorage(next);
        return next;
      });
    },
    [saveConfigToStorage]
  );

  const handleReportDateChange = useCallback((iso: string) => {
    setState((prev) => ({
      ...prev,
      reportDateIso: iso,
      currYearLabel: prev.currYearLabelAuto
        ? computeYesterdayPeriodLabel(iso)
        : prev.currYearLabel,
    }));
  }, []);

  const handleSyncPeriod2Label = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currYearLabelAuto: true,
      currYearLabel: computeYesterdayPeriodLabel(prev.reportDateIso),
    }));
    showToast('Synced Current Year Prior to yesterday.', 'info');
  }, [showToast]);

  const handleToggleManualOverride = useCallback(
    (checked: boolean) => {
      setState((prev) => ({
        ...prev,
        manualOverride: checked,
        manualTodayVal: checked ? photos.length : prev.manualTodayVal,
      }));
    },
    [photos.length]
  );

  const handleUploadPhotos = useCallback(
    async (fileList: FileList | null) => {
      const files = Array.from(fileList || []).filter(
        (f) => f.type && f.type.startsWith('image/')
      );
      if (files.length === 0) {
        showToast('Please select valid image files (JPG, PNG, WEBP).', 'warning');
        return;
      }

      const newlyAdded: PhotoItem[] = [];
      for (let i = 0; i < files.length; i++) {
        setUploadStatus(
          `Optimizing photo ${i + 1} of ${files.length} for mobile...`
        );
        try {
          const optimized = await optimizeUploadedDailyPhoto(files[i]);
          newlyAdded.push(optimized);
        } catch (err) {
          console.warn('Skipped unreadable photo:', files[i].name, err);
        }
        if (i % 2 === 1) await yieldFrame();
      }

      setUploadStatus(null);
      if (newlyAdded.length > 0) {
        setPhotos((prev) => {
          const updated = [...prev, ...newlyAdded];
          const effectiveCount = state.manualOverride
            ? state.manualTodayVal
            : updated.length;
          showToast(
            `Added ${newlyAdded.length} ${
              newlyAdded.length === 1 ? 'picture' : 'pictures'
            }! Today's count: ${effectiveCount}.`,
            'success'
          );
          return updated;
        });
      }
    },
    [showToast, state.manualOverride, state.manualTodayVal]
  );

  const handleRemovePhoto = useCallback((id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleRemoveDuplicates = useCallback(() => {
    const seen = new Set<string>();
    const unique: PhotoItem[] = [];
    let removed = 0;
    for (const p of photos) {
      const key = `${p.name}::${p.originalSize}`;
      if (seen.has(key)) removed++;
      else {
        seen.add(key);
        unique.push(p);
      }
    }
    if (removed === 0) {
      showToast('No exact duplicate files found.', 'info');
    } else {
      setPhotos(unique);
      showToast(
        `Removed ${removed} duplicate ${removed === 1 ? 'photo' : 'photos'}.`,
        'success'
      );
    }
  }, [photos, showToast]);

  const handleConfirmClearPhotos = useCallback(() => {
    setPhotos([]);
    setCurrentSlideIndex(0);
    setClearPhotosOpen(false);
    showToast('All daily photos cleared.', 'info');
  }, [showToast]);

  const handleUploadBranding = useCallback(
    async (key: keyof BrandingAssets, file: File | undefined) => {
      if (!file) return;
      const labels: Record<keyof BrandingAssets, string> = {
        leftPortrait: 'Left Portrait',
        centerEmblem: 'Punjab Emblem',
        rightPortrait: 'Right Portrait',
      };
      try {
        const isPortrait = key === 'leftPortrait' || key === 'rightPortrait';
        const compressed = await compressBrandingImage(file, 420, isPortrait);
        setState((prev) => {
          const nextBranding = { ...prev.branding, [key]: compressed };
          void saveBrandingToStorage(nextBranding);
          return { ...prev, branding: nextBranding };
        });
        showToast(`${labels[key]} saved permanently on this device!`, 'success');
      } catch {
        showToast(`Could not load ${labels[key]}.`, 'error');
      }
    },
    [saveBrandingToStorage, showToast]
  );

  const handleResetBranding = useCallback(
    (key: keyof BrandingAssets) => {
      const labels: Record<keyof BrandingAssets, string> = {
        leftPortrait: 'Left Portrait',
        centerEmblem: 'Punjab Emblem',
        rightPortrait: 'Right Portrait',
      };
      setState((prev) => {
        const nextBranding = { ...prev.branding, [key]: null };
        saveBrandingToStorage(nextBranding);
        return { ...prev, branding: nextBranding };
      });
      showToast(`${labels[key]} reset to default.`, 'info');
    },
    [saveBrandingToStorage, showToast]
  );

  const handleSaveOnly = useCallback(() => {
    if (saveConfigToStorage(state)) {
      showToast('Settings and counts saved!', 'success');
    }
    if (firebaseUser) {
      void syncDailyOnlyToCloud(
        firebaseUser.uid,
        state,
        todayCount,
        grandTotal
      ).then(() => setLastCloudSyncLabel(new Date().toLocaleTimeString()));
    }
    setRolloverOpen(false);
  }, [
    firebaseUser,
    grandTotal,
    saveConfigToStorage,
    showToast,
    state,
    syncDailyOnlyToCloud,
    todayCount,
  ]);

  const handleRollOverConfirm = useCallback(() => {
    const todayC = todayCount;
    const nextIso = addOneDayIso(state.reportDateIso);
    const nextState: ReportState = {
      ...state,
      currYearVal: (Number(state.currYearVal) || 0) + todayC,
      manualOverride: false,
      manualTodayVal: 0,
      reportDateIso: nextIso,
      currYearLabelAuto: true,
      currYearLabel: computeYesterdayPeriodLabel(nextIso),
    };
    setState(nextState);
    saveConfigToStorage(nextState);
    showToast(
      `Rolled over +${todayC} into Current Year total (${nextState.currYearVal})!`,
      'success'
    );
    if (firebaseUser) {
      const nextGrandTotal =
        (Number(nextState.prevYearVal) || 0) +
        (Number(nextState.currYearVal) || 0);
      void syncDailyOnlyToCloud(
        firebaseUser.uid,
        nextState,
        0,
        nextGrandTotal
      ).then(() => setLastCloudSyncLabel(new Date().toLocaleTimeString()));
    }
    setPhotos([]);
    setCurrentSlideIndex(0);
    setRolloverOpen(false);
  }, [
    firebaseUser,
    saveConfigToStorage,
    showToast,
    state,
    syncDailyOnlyToCloud,
    todayCount,
  ]);

  const handleUpdateTehsilField = useCallback(
    <K extends keyof TehsilReportState>(
      key: K,
      value: TehsilReportState[K]
    ) => {
      setTehsilState((prev) => {
        const next = { ...prev, [key]: value };
        saveTehsilToStorage(next);
        return next;
      });
    },
    [saveTehsilToStorage]
  );

  const handleUpdateTehsilValue = useCallback(
    (
      tehsilId: TehsilId,
      field: 'prevYearVal' | 'currYearVal' | 'todayVal',
      value: number
    ) => {
      const cleanVal = Math.max(0, Number(value) || 0);
      setTehsilState((prev) => {
        const next: TehsilReportState = {
          ...prev,
          tehsils: prev.tehsils.map((t) =>
            t.id === tehsilId ? { ...t, [field]: cleanVal } : t
          ),
        };
        saveTehsilToStorage(next);
        return next;
      });
    },
    [saveTehsilToStorage]
  );

  const handleToggleTehsilManualOverride = useCallback(
    (tehsilId: TehsilId, checked: boolean) => {
      setTehsilState((prev) => {
        const photoLen = tehsilPhotos[tehsilId]?.length || 0;
        const next: TehsilReportState = {
          ...prev,
          tehsils: prev.tehsils.map((t) =>
            t.id === tehsilId
              ? {
                  ...t,
                  manualOverride: checked,
                  todayVal: checked ? photoLen : t.todayVal,
                }
              : t
          ),
        };
        saveTehsilToStorage(next);
        return next;
      });
    },
    [saveTehsilToStorage, tehsilPhotos]
  );

  const handleUploadTehsilPhotos = useCallback(
    async (tehsilId: TehsilId, fileList: FileList | null) => {
      const files = Array.from(fileList || []).filter(
        (f) => f.type && f.type.startsWith('image/')
      );
      if (files.length === 0) {
        showToast('Please select valid image files (JPG, PNG, WEBP).', 'warning');
        return;
      }

      const tehsilName =
        tehsilState.tehsils.find((t) => t.id === tehsilId)?.name || tehsilId;
      setUploadingTehsilId(tehsilId);

      const newlyAdded: PhotoItem[] = [];
      for (let i = 0; i < files.length; i++) {
        setUploadStatus(
          `Optimizing ${tehsilName} photo ${i + 1} of ${files.length}...`
        );
        try {
          const optimized = await optimizeUploadedDailyPhoto(files[i]);
          newlyAdded.push(optimized);
        } catch (err) {
          console.warn('Skipped unreadable photo:', files[i].name, err);
        }
        if (i % 2 === 1) await yieldFrame();
      }

      setUploadStatus(null);
      setUploadingTehsilId(null);

      if (newlyAdded.length > 0) {
        setTehsilPhotos((prev) => {
          const updatedList = [...(prev[tehsilId] || []), ...newlyAdded];
          showToast(
            `Added ${newlyAdded.length} ${
              newlyAdded.length === 1 ? 'picture' : 'pictures'
            } to Tehsil ${tehsilName}! Total: ${updatedList.length}.`,
            'success'
          );
          return { ...prev, [tehsilId]: updatedList };
        });
      }
    },
    [showToast, tehsilState.tehsils]
  );

  const handleRemoveTehsilPhoto = useCallback(
    (tehsilId: TehsilId, photoId: string) => {
      setTehsilPhotos((prev) => ({
        ...prev,
        [tehsilId]: (prev[tehsilId] || []).filter((p) => p.id !== photoId),
      }));
    },
    []
  );

  const handleRemoveTehsilDuplicates = useCallback(
    (tehsilId: TehsilId) => {
      const list = tehsilPhotos[tehsilId] || [];
      const seen = new Set<string>();
      const unique: PhotoItem[] = [];
      let removed = 0;
      for (const p of list) {
        const key = `${p.name}::${p.originalSize}`;
        if (seen.has(key)) removed++;
        else {
          seen.add(key);
          unique.push(p);
        }
      }
      if (removed === 0) {
        showToast('No duplicate pictures found for this Tehsil.', 'info');
      } else {
        setTehsilPhotos((prev) => ({ ...prev, [tehsilId]: unique }));
        showToast(
          `Removed ${removed} duplicate ${removed === 1 ? 'photo' : 'photos'}.`,
          'success'
        );
      }
    },
    [showToast, tehsilPhotos]
  );

  const handleClearTehsilPhotos = useCallback(
    (tehsilId: TehsilId) => {
      const tehsilName =
        tehsilState.tehsils.find((t) => t.id === tehsilId)?.name || tehsilId;
      setTehsilPhotos((prev) => ({ ...prev, [tehsilId]: [] }));
      showToast(`Cleared pictures for Tehsil ${tehsilName}.`, 'info');
    },
    [showToast, tehsilState.tehsils]
  );

  const handleTehsilDateChange = useCallback(
    (iso: string) => {
      setTehsilState((prev) => {
        const next: TehsilReportState = {
          ...prev,
          reportDateIso: iso,
          currYearLabel: prev.currYearLabelAuto
            ? computeYesterdayPeriodLabel(iso)
            : prev.currYearLabel,
        };
        saveTehsilToStorage(next);
        return next;
      });
    },
    [saveTehsilToStorage]
  );

  const handleSyncTehsilPeriod2Label = useCallback(() => {
    setTehsilState((prev) => {
      const next: TehsilReportState = {
        ...prev,
        currYearLabelAuto: true,
        currYearLabel: computeYesterdayPeriodLabel(prev.reportDateIso),
      };
      saveTehsilToStorage(next);
      return next;
    });
    showToast('Synced Current Year Prior to yesterday.', 'info');
  }, [saveTehsilToStorage, showToast]);

  const handleSyncJhangFromDaily = useCallback(() => {
    if (photos.length > 0) {
      setTehsilPhotos((prev) => ({ ...prev, jhang: [...photos] }));
    }
    setTehsilState((prev) => {
      const next: TehsilReportState = {
        ...prev,
        tehsils: prev.tehsils.map((t) =>
          t.id === 'jhang'
            ? {
                ...t,
                prevYearVal: Math.max(0, Number(state.prevYearVal) || 0),
                currYearVal: Math.max(0, Number(state.currYearVal) || 0),
                todayVal: todayCount,
                manualOverride: photos.length === 0 ? state.manualOverride : false,
              }
            : t
        ),
      };
      saveTehsilToStorage(next);
      return next;
    });
    showToast(
      photos.length > 0
        ? `Synced Tehsil Jhang (${photos.length} pictures & counts) from Daily Report!`
        : `Synced Tehsil Jhang counts (Today: ${todayCount}) from Daily Report!`,
      'success'
    );
  }, [
    photos,
    saveTehsilToStorage,
    showToast,
    state.currYearVal,
    state.manualOverride,
    state.prevYearVal,
    todayCount,
  ]);

  const handleSaveTehsilReport = useCallback(() => {
    if (saveTehsilToStorage(tehsilState)) {
      showToast('Tehsil-wise report counts saved!', 'success');
    }
    if (firebaseUser) {
      void syncTehsilOnlyToCloud(
        firebaseUser.uid,
        tehsilState,
        tehsilPhotos
      ).then(() => setLastCloudSyncLabel(new Date().toLocaleTimeString()));
    }
  }, [
    firebaseUser,
    saveTehsilToStorage,
    showToast,
    syncTehsilOnlyToCloud,
    tehsilPhotos,
    tehsilState,
  ]);

  const handleRollOverTehsilDay = useCallback(() => {
    const summary = computeTehsilSummary(tehsilState.tehsils, tehsilPhotos);
    const nextIso = addOneDayIso(tehsilState.reportDateIso);
    const next: TehsilReportState = {
      ...tehsilState,
      reportDateIso: nextIso,
      currYearLabelAuto: true,
      currYearLabel: computeYesterdayPeriodLabel(nextIso),
      tehsils: tehsilState.tehsils.map((t) => {
        const rowSum = summary.rows.find((r) => r.id === t.id);
        const tVal = rowSum ? rowSum.effectiveTodayVal : 0;
        return {
          ...t,
          currYearVal: (Number(t.currYearVal) || 0) + tVal,
          todayVal: 0,
          manualOverride: false,
        };
      }),
    };
    const emptyPhotos = createEmptyTehsilPhotosMap();
    setTehsilState(next);
    saveTehsilToStorage(next);
    setTehsilPhotos(emptyPhotos);
    showToast(
      `Rolled over +${summary.districtToday.toLocaleString()} across District Jhang!`,
      'success'
    );
    if (firebaseUser) {
      void syncTehsilOnlyToCloud(firebaseUser.uid, next, emptyPhotos).then(() =>
        setLastCloudSyncLabel(new Date().toLocaleTimeString())
      );
    }
  }, [
    firebaseUser,
    saveTehsilToStorage,
    showToast,
    syncTehsilOnlyToCloud,
    tehsilPhotos,
    tehsilState,
  ]);

  const handleSaveDailyToFirebase = useCallback(async () => {
    const user = await ensureFirebaseUser();
    if (!user) return;
    setFirebaseSyncing(true);
    try {
      saveConfigToStorage(state);
      await syncDailyOnlyToCloud(user.uid, state, todayCount, grandTotal);
      setLastCloudSyncLabel(new Date().toLocaleTimeString());
      showToast(
        'Daily Report data saved to Firebase (pictures excluded)!',
        'success'
      );
    } catch {
      showToast('Failed to save Daily Report data to Firebase.', 'error');
    } finally {
      setFirebaseSyncing(false);
    }
  }, [
    ensureFirebaseUser,
    grandTotal,
    saveConfigToStorage,
    showToast,
    state,
    syncDailyOnlyToCloud,
    todayCount,
  ]);

  const handleSaveTehsilToFirebase = useCallback(async () => {
    const user = await ensureFirebaseUser();
    if (!user) return;
    setFirebaseSyncing(true);
    try {
      saveTehsilToStorage(tehsilState);
      await syncTehsilOnlyToCloud(user.uid, tehsilState, tehsilPhotos);
      setLastCloudSyncLabel(new Date().toLocaleTimeString());
      showToast(
        'Tehsil-Wise data saved to Firebase (pictures excluded)!',
        'success'
      );
    } catch {
      showToast('Failed to save Tehsil-Wise data to Firebase.', 'error');
    } finally {
      setFirebaseSyncing(false);
    }
  }, [
    ensureFirebaseUser,
    saveTehsilToStorage,
    showToast,
    syncTehsilOnlyToCloud,
    tehsilPhotos,
    tehsilState,
  ]);

  const handleSaveAllToFirebase = useCallback(async () => {
    const user = await ensureFirebaseUser();
    if (!user) return;
    setFirebaseSyncing(true);
    try {
      saveConfigToStorage(state);
      saveTehsilToStorage(tehsilState);
      await Promise.all([
        syncDailyOnlyToCloud(user.uid, state, todayCount, grandTotal),
        syncTehsilOnlyToCloud(user.uid, tehsilState, tehsilPhotos),
      ]);
      setLastCloudSyncLabel(new Date().toLocaleTimeString());
      showToast(
        'Daily & Tehsil-Wise data saved to Firebase (pictures excluded)!',
        'success'
      );
    } catch {
      showToast('Failed to save data to Firebase.', 'error');
    } finally {
      setFirebaseSyncing(false);
    }
  }, [
    ensureFirebaseUser,
    grandTotal,
    saveConfigToStorage,
    saveTehsilToStorage,
    showToast,
    state,
    syncDailyOnlyToCloud,
    syncTehsilOnlyToCloud,
    tehsilPhotos,
    tehsilState,
    todayCount,
  ]);

  const handleDeleteHistoryEntry = useCallback(
    async (recordId: string) => {
      if (!firebaseUser) return;
      try {
        await deleteHistoryRecordFromFirestore(firebaseUser.uid, recordId);
        showToast('Removed record from Firebase.', 'info');
      } catch {
        showToast('Could not delete record.', 'error');
      }
    },
    [firebaseUser, showToast]
  );

  const handleRestoreHistoryEntry = useCallback(
    (entry: FirebaseDailyHistoryEntry) => {
      if (entry.reportType === 'tehsil') {
        setTehsilState((prev) => {
          const next: TehsilReportState = {
            ...prev,
            reportDateIso: entry.reportDateIso,
            reportTitle: entry.title || prev.reportTitle,
            currYearLabel: prev.currYearLabelAuto
              ? computeYesterdayPeriodLabel(entry.reportDateIso)
              : prev.currYearLabel,
          };
          saveTehsilToStorage(next);
          return next;
        });
        setActivePage('tehsil');
        showToast(
          `Loaded Tehsil-Wise date ${formatIsoToDotDate(entry.reportDateIso)}.`,
          'info'
        );
      } else {
        setState((prev) => {
          const next: ReportState = {
            ...prev,
            reportDateIso: entry.reportDateIso,
            reportTitle: entry.title || prev.reportTitle,
            lgName: entry.lgOrDistrictName || prev.lgName,
            prevYearVal: entry.prevYearVal,
            currYearVal: entry.currYearVal,
            manualOverride: entry.todayVal > 0 && photos.length === 0,
            manualTodayVal: entry.todayVal,
            currYearLabel: prev.currYearLabelAuto
              ? computeYesterdayPeriodLabel(entry.reportDateIso)
              : prev.currYearLabel,
          };
          saveConfigToStorage(next);
          return next;
        });
        setActivePage('report');
        showToast(
          `Loaded Daily Report counts for ${formatIsoToDotDate(
            entry.reportDateIso
          )}.`,
          'success'
        );
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [photos.length, saveConfigToStorage, saveTehsilToStorage, showToast]
  );

  const prepareAndOpenSheet = useCallback(
    async (
      rawBlob: Blob,
      filename: string,
      mimeType: string,
      intent: ExportIntent,
      customSlideCount?: number
    ) => {
      const typeKey = filename.toLowerCase().endsWith('.pdf') ? 'pdf' : 'pptx';
      const typedBlob = new Blob([rawBlob], { type: mimeType });

      if (objectUrlTimerRef.current) {
        window.clearTimeout(objectUrlTimerRef.current);
        objectUrlTimerRef.current = null;
      }
      if (activeObjectUrlRef.current) {
        try {
          URL.revokeObjectURL(activeObjectUrlRef.current);
        } catch {
          // ignore
        }
      }

      const objectUrl = URL.createObjectURL(typedBlob);
      activeObjectUrlRef.current = objectUrl;

      const fileObj = new File([typedBlob], filename, {
        type: mimeType,
        lastModified: Date.now(),
      });

      let base64DataUrl = '';
      try {
        base64DataUrl = await readBlobAsDataUrl(typedBlob);
      } catch (err) {
        console.warn('Base64 DataURL conversion warning:', err);
      }

      objectUrlTimerRef.current = window.setTimeout(() => {
        if (activeObjectUrlRef.current === objectUrl) {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {
            // ignore
          }
          activeObjectUrlRef.current = null;
        }
      }, 10 * 60 * 1000);

      setHighlightDownload(false);
      setReadyExport({
        blob: typedBlob,
        file: fileObj,
        filename,
        mimeType,
        objectUrl,
        base64DataUrl,
        typeKey,
        slideCount: customSlideCount ?? totalSlidesCount,
        intent,
      });
    },
    [totalSlidesCount]
  );

  const runPptxExport = useCallback(
    async (intent: ExportIntent) => {
      setExportProgress({
        visible: true,
        title: 'Building PowerPoint (.pptx)',
        status: 'Initializing 16:9 widescreen slides...',
        pct: 6,
      });
      try {
        const result = await buildPptxExport(state, photos, (status, pct) => {
          setExportProgress({
            visible: true,
            title: 'Building PowerPoint (.pptx)',
            status,
            pct,
          });
        });
        setExportProgress((prev) => ({
          ...prev,
          status: 'Preparing mobile Save & Share sheet...',
          pct: 97,
        }));
        await yieldFrame();
        setExportProgress((prev) => ({ ...prev, visible: false }));
        await prepareAndOpenSheet(
          result.blob,
          result.filename,
          result.mimeType,
          intent
        );
      } catch (err) {
        console.error('PPTX Build Error:', err);
        setExportProgress((prev) => ({ ...prev, visible: false }));
        showToast('Error building PowerPoint file. Please try again.', 'error');
      }
    },
    [photos, prepareAndOpenSheet, showToast, state]
  );

  const runPdfExport = useCallback(
    async (intent: ExportIntent) => {
      setExportProgress({
        visible: true,
        title: 'Building Vector PDF (.pdf)',
        status: 'Creating 16:9 widescreen document...',
        pct: 6,
      });
      try {
        const result = await buildPdfExport(state, photos, (status, pct) => {
          setExportProgress({
            visible: true,
            title: 'Building Vector PDF (.pdf)',
            status,
            pct,
          });
        });
        setExportProgress((prev) => ({ ...prev, visible: false }));
        await prepareAndOpenSheet(
          result.blob,
          result.filename,
          result.mimeType,
          intent
        );
      } catch (err) {
        console.error('PDF Build Error:', err);
        setExportProgress((prev) => ({ ...prev, visible: false }));
        showToast('Error building PDF file. Please try again.', 'error');
      }
    },
    [photos, prepareAndOpenSheet, showToast, state]
  );

  const tehsilTotalSlidesCount = useMemo(() => {
    const pSlides = buildTehsilPhotoSlides(
      tehsilState.tehsils,
      tehsilPhotos,
      tehsilState.gridLayout
    );
    return 2 + pSlides.length;
  }, [tehsilPhotos, tehsilState.gridLayout, tehsilState.tehsils]);

  const tehsilTotalPhotosCount = useMemo(
    () => getTotalTehsilPhotosCount(tehsilPhotos),
    [tehsilPhotos]
  );

  const runTehsilPptxExport = useCallback(
    async (intent: ExportIntent) => {
      setExportProgress({
        visible: true,
        title: 'Building Tehsil-Wise PowerPoint (.pptx)',
        status: 'Initializing 16:9 Tehsil-Wise slides...',
        pct: 10,
      });
      try {
        const result = await buildTehsilPptxExport(
          tehsilState,
          state.branding,
          tehsilPhotos,
          (status, pct) => {
            setExportProgress({
              visible: true,
              title: 'Building Tehsil-Wise PowerPoint (.pptx)',
              status,
              pct,
            });
          }
        );
        setExportProgress((prev) => ({ ...prev, visible: false }));
        await prepareAndOpenSheet(
          result.blob,
          result.filename,
          result.mimeType,
          intent,
          tehsilTotalSlidesCount
        );
      } catch (err) {
        console.error('Tehsil PPTX Build Error:', err);
        setExportProgress((prev) => ({ ...prev, visible: false }));
        showToast('Error building Tehsil-Wise PowerPoint file.', 'error');
      }
    },
    [
      prepareAndOpenSheet,
      showToast,
      state.branding,
      tehsilPhotos,
      tehsilState,
      tehsilTotalSlidesCount,
    ]
  );

  const runTehsilPdfExport = useCallback(
    async (intent: ExportIntent) => {
      setExportProgress({
        visible: true,
        title: 'Building Tehsil-Wise Vector PDF (.pdf)',
        status: 'Creating 16:9 Tehsil-Wise PDF...',
        pct: 10,
      });
      try {
        const result = await buildTehsilPdfExport(
          tehsilState,
          state.branding,
          tehsilPhotos,
          (status, pct) => {
            setExportProgress({
              visible: true,
              title: 'Building Tehsil-Wise Vector PDF (.pdf)',
              status,
              pct,
            });
          }
        );
        setExportProgress((prev) => ({ ...prev, visible: false }));
        await prepareAndOpenSheet(
          result.blob,
          result.filename,
          result.mimeType,
          intent,
          tehsilTotalSlidesCount
        );
      } catch (err) {
        console.error('Tehsil PDF Build Error:', err);
        setExportProgress((prev) => ({ ...prev, visible: false }));
        showToast('Error building Tehsil-Wise PDF file.', 'error');
      }
    },
    [
      prepareAndOpenSheet,
      showToast,
      state.branding,
      tehsilPhotos,
      tehsilState,
      tehsilTotalSlidesCount,
    ]
  );

  const handleNativeShare = useCallback(() => {
    if (!readyExport) return;
    const { file, filename } = readyExport;
    const dotDate = formatIsoToDotDate(
      activePage === 'tehsil' ? tehsilState.reportDateIso : state.reportDateIso
    );
    const shareData: ShareData = {
      files: [file],
      title: filename,
      text:
        activePage === 'tehsil'
          ? `Tehsil-Wise Daily Report - LG&CD District Jhang (${dotDate})`
          : `Daily Report - LG&CD District Jhang (${dotDate})`,
    };

    let canShareFiles = false;
    try {
      canShareFiles = Boolean(
        typeof navigator.share === 'function' &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [file] })
      );
    } catch {
      canShareFiles = false;
    }

    if (!canShareFiles) {
      showToast(
        'Direct file sharing is not supported on this browser. Tap "Save to Mobile Downloads" below.',
        'warning'
      );
      setHighlightDownload(true);
      window.setTimeout(() => setHighlightDownload(false), 2200);
      return;
    }

    navigator
      .share(shareData)
      .then(() => {
        showToast('Shared successfully!', 'success');
      })
      .catch((err) => {
        if (err && err.name === 'AbortError') return;
        console.warn('Web Share error:', err);
        showToast(
          'Share sheet could not open here. Try "Save to Mobile Downloads" or "Alternative Save".',
          'warning'
        );
      });
  }, [
    activePage,
    readyExport,
    showToast,
    state.reportDateIso,
    tehsilState.reportDateIso,
  ]);

  const handlePrintPdf = useCallback(() => {
    window.print();
  }, []);

  const toastStyles: Record<ToastItem['type'], string> = {
    success: 'bg-emerald-700 text-white border-emerald-500',
    info: 'bg-slate-800 text-white border-slate-600',
    warning: 'bg-amber-600 text-white border-amber-400',
    error: 'bg-rose-600 text-white border-rose-400',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
      {/* Toast Notification Stack */}
      <div className="fixed top-4 right-4 left-4 sm:left-auto z-[70] flex flex-col gap-2 sm:max-w-sm w-auto pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-bold transition-all ${toastStyles[t.type]}`}
          >
            <span className="flex-1">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Compact Sticky Top Header (Single Row, Clean Typographic Metadata) */}
      <header className="sticky top-0 z-30 bg-[#064e3b] text-white border-b-2 border-amber-400/80 shadow-md">
        <div className="max-w-[1680px] mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {activePage !== 'dashboard' ? (
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-extrabold transition whitespace-nowrap shrink-0"
                aria-label="Back to Dashboard"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="hidden xs:inline sm:inline">Dashboard</span>
              </button>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-white/10 border border-amber-300/40 flex items-center justify-center shrink-0">
                <Presentation className="w-4 h-4 text-amber-300" />
              </div>
            )}
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
              {activePage === 'dashboard'
                ? 'LG&CD District Jhang'
                : activePage === 'tehsil'
                ? 'Tehsil-Wise Daily Report'
                : 'LG&CD District Jhang Daily Report'}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activePage === 'report' && (
              <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-emerald-100 tabular-nums whitespace-nowrap">
                <span>{photos.length} Pics</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">{totalSlidesCount} Slides</span>
              </div>
            )}
            {activePage === 'tehsil' && (
              <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-emerald-100 tabular-nums whitespace-nowrap">
                <span>{tehsilTotalPhotosCount} Pics</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">
                  {tehsilTotalSlidesCount} Slides
                </span>
              </div>
            )}
            <PWAInstallButton
              onInstalled={() =>
                showToast('App installed on your device!', 'success')
              }
            />
          </div>
        </div>
      </header>

      {activePage === 'dashboard' ? (
        <DashboardPage
          state={state}
          tehsilState={tehsilState}
          tehsilPhotos={tehsilPhotos}
          photos={photos}
          todayCount={todayCount}
          grandTotal={grandTotal}
          photoSlidesCount={photoSlidesCount}
          totalSlidesCount={totalSlidesCount}
          onOpenReport={(initialTab) => {
            if (initialTab) setMobileTab(initialTab);
            setActivePage('report');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenTehsilReport={() => {
            setActivePage('tehsil');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          firebaseUserEmail={firebaseUser?.email ?? null}
          firebaseUserName={firebaseUser?.displayName ?? null}
          authReady={authReady}
          firebaseSyncing={firebaseSyncing}
          lastCloudSyncLabel={lastCloudSyncLabel}
          cloudHistory={cloudHistory}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          onSaveAllToFirebase={handleSaveAllToFirebase}
          onRestoreHistoryEntry={handleRestoreHistoryEntry}
          onDeleteHistoryEntry={handleDeleteHistoryEntry}
        />
      ) : activePage === 'tehsil' ? (
        <TehsilReportPage
          state={tehsilState}
          branding={state.branding}
          photosMap={tehsilPhotos}
          uploadingTehsilId={uploadingTehsilId}
          uploadStatus={uploadStatus}
          jhangDailyTodayCount={todayCount}
          jhangDailyPhotosCount={photos.length}
          onUpdateField={handleUpdateTehsilField}
          onUpdateTehsilValue={handleUpdateTehsilValue}
          onToggleTehsilManualOverride={handleToggleTehsilManualOverride}
          onUploadTehsilPhotos={handleUploadTehsilPhotos}
          onRemoveTehsilPhoto={handleRemoveTehsilPhoto}
          onRemoveTehsilDuplicates={handleRemoveTehsilDuplicates}
          onClearTehsilPhotos={handleClearTehsilPhotos}
          onReportDateChange={handleTehsilDateChange}
          onSyncPeriod2Label={handleSyncTehsilPeriod2Label}
          onSyncJhangFromDaily={handleSyncJhangFromDaily}
          onSaveReport={handleSaveTehsilReport}
          onRollOverDay={handleRollOverTehsilDay}
          onExportPptx={() => runTehsilPptxExport('export')}
          onExportPdf={() => runTehsilPdfExport('export')}
          onSharePptx={() => runTehsilPptxExport('share')}
          onSharePdf={() => runTehsilPdfExport('share')}
          firebaseSignedIn={Boolean(firebaseUser)}
          firebaseSyncing={firebaseSyncing}
          onSaveTehsilToFirebase={handleSaveTehsilToFirebase}
        />
      ) : (
        <>
          {/* Mobile View Switcher (in scroll flow so sticky chrome stays compact on small screens) */}
          <div className="lg:hidden px-3.5 pt-3">
            <div className="grid grid-cols-2 gap-1.5 bg-slate-200/80 p-1 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setMobileTab('controls')}
                className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold transition whitespace-nowrap ${
                  mobileTab === 'controls'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. Upload &amp; Setup
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('preview')}
                className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-extrabold transition whitespace-nowrap tabular-nums ${
                  mobileTab === 'preview'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Slide Preview ({totalSlidesCount})
              </button>
            </div>
          </div>

          {/* Main Workspace */}
          <main className="max-w-[1680px] mx-auto px-3.5 sm:px-6 pt-3 sm:pt-5 pb-28 lg:pb-8 flex flex-col lg:flex-row gap-5 items-start">
            <ControlSidebar
              visibleOnMobile={mobileTab === 'controls'}
              state={state}
              photos={photos}
              todayCount={todayCount}
              grandTotal={grandTotal}
              uploadStatus={uploadStatus}
              onUploadPhotos={handleUploadPhotos}
              onRemovePhoto={handleRemovePhoto}
              onRemoveDuplicates={handleRemoveDuplicates}
              onRequestClearPhotos={() => setClearPhotosOpen(true)}
              onGridLayoutChange={handleGridLayoutChange}
              onFitModeChange={handleFitModeChange}
              onUpdateField={handleUpdateField}
              onReportDateChange={handleReportDateChange}
              onSyncPeriod2Label={handleSyncPeriod2Label}
              onToggleManualOverride={handleToggleManualOverride}
              onOpenRollover={() => setRolloverOpen(true)}
              onUploadBranding={handleUploadBranding}
              onResetBranding={handleResetBranding}
              firebaseSignedIn={Boolean(firebaseUser)}
              firebaseSyncing={firebaseSyncing}
              onSaveDailyToFirebase={handleSaveDailyToFirebase}
            />

            <PreviewWorkspace
              visibleOnMobile={mobileTab === 'preview'}
              state={state}
              photos={photos}
              todayCount={todayCount}
              grandTotal={grandTotal}
              photoSlidesCount={photoSlidesCount}
              totalSlidesCount={totalSlidesCount}
              currentSlideIndex={currentSlideIndex}
              onSelectSlide={setCurrentSlideIndex}
              onExportPptx={() => runPptxExport('export')}
              onExportPdf={() => runPdfExport('export')}
              onSharePptx={() => runPptxExport('share')}
              onSharePdf={() => runPdfExport('share')}
            />
          </main>

          {/* Sticky Mobile Bottom Action Bar */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-xl border-t border-slate-200 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] px-2.5 pt-2 pb-safe">
            <div className="grid grid-cols-4 gap-1.5 max-w-xl mx-auto">
              <button
                type="button"
                onClick={() => runPptxExport('export')}
                className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-emerald-700 text-white font-extrabold text-[10px] shadow-sm active:scale-95 transition whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Export PPTX</span>
              </button>

              <button
                type="button"
                onClick={() => runPdfExport('export')}
                className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-amber-600 text-white font-extrabold text-[10px] shadow-sm active:scale-95 transition whitespace-nowrap"
              >
                <FileDown className="w-4 h-4 shrink-0" />
                <span>Export PDF</span>
              </button>

              <button
                type="button"
                onClick={() => runPptxExport('share')}
                className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-300 font-extrabold text-[10px] active:scale-95 transition whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Share PPTX</span>
              </button>

              <button
                type="button"
                onClick={() => runPdfExport('share')}
                className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl bg-slate-100 text-slate-900 border border-slate-300 font-extrabold text-[10px] active:scale-95 transition whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 text-slate-700 shrink-0" />
                <span>Share PDF</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modals & Bottom Sheets */}
      <ExportProgressModal
        visible={exportProgress.visible}
        title={exportProgress.title}
        status={exportProgress.status}
        pct={exportProgress.pct}
      />

      <SaveShareSheet
        readyExport={readyExport}
        highlightDownload={highlightDownload}
        onClose={() => setReadyExport(null)}
        onNativeShare={handleNativeShare}
        onDirectDownloadClick={() =>
          showToast('Saving file to your Downloads folder...', 'success')
        }
        onDataUrlDownloadClick={() =>
          showToast('Starting alternative WebView download...', 'info')
        }
        onPrintPdf={handlePrintPdf}
      />

      <RolloverModal
        visible={rolloverOpen}
        currYearVal={Number(state.currYearVal) || 0}
        todayCount={todayCount}
        onClose={() => setRolloverOpen(false)}
        onSaveOnly={handleSaveOnly}
        onRollOverConfirm={handleRollOverConfirm}
      />

      <ClearPhotosModal
        visible={clearPhotosOpen}
        onCancel={() => setClearPhotosOpen(false)}
        onConfirm={handleConfirmClearPhotos}
      />

      {/* Dedicated Print Container for "Print / Save as PDF" */}
      {activePage === 'tehsil' ? (
        <PrintTehsilSlides
          state={tehsilState}
          branding={state.branding}
          photosMap={tehsilPhotos}
        />
      ) : (
        <PrintSlides
          state={state}
          photos={photos}
          todayCount={todayCount}
          grandTotal={grandTotal}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
