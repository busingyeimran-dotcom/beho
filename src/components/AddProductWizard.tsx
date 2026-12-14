import React, { useEffect, useRef, useState } from 'react';
import { BehoIcon, behoServerFetch } from './BehoBrand';
import {
  AlertCircle,
  Box,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Crosshair,
  Download,
  FileBox,
  Laptop,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  RotateCw,
  Scan,
  Smartphone,
  Sparkles,
  Tag,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  CraftedDetectedApp,
  PhoneProduct,
  formatUgx,
  normalizeShowroomProduct,
  resolveShowroomProductCategory,
} from '../data/catalog';
import {
  ImportedGlbInspection,
  compilePhysicalToGlb,
  composeCatalogDisplayPhoto,
  compressImageToDataUrl,
  inspectAndSnapshotImportedGlb,
  refineScanCapture,
  saveGlbToIndexedDB,
} from '../utils/glbScannerPipeline';
import {
  CapturedPhoneCuboidFace,
  CapturedSectorData,
  FrameVisionMetrics,
  PHONE_CUBOID_NET_META,
  PhoneCuboidFaceId,
  PhoneCuboidVisionMetrics,
  SPATIAL_SECTORS,
  ScanDeviceKind,
  SpatialSectorId,
  analyzeCameraGridFrame,
  analyzePhoneCuboidFrame,
  drawCoordinateGridOverlay,
  drawPhoneCuboidOverlay,
  extractCleanPhoneCuboidFace,
  recordLockedSectorSignature,
  recordPhoneCuboidLockedSignature,
  resetPhoneCuboidSession,
  resetScannerSession,
  synthesizeMissingAndBlurrySectors,
  synthesizeMissingPhoneCuboidNet,
} from '../utils/spatialScanVision';

interface AddProductWizardProps {
  categories: string[];
  onAddCategory: (category: string) => void;
  onPublishProduct: (product: PhoneProduct) => void;
  onShowToast: (msg: string) => void;
}

type ScreenshotKey = 'lockscreen' | 'homescreen' | 'settings' | 'apps';

interface CraftedApiPayload {
  deviceName: string;
  brand: string;
  modelCode?: string;
  category: string;
  condition?: 'Brand New' | 'Used · Grade A' | 'Used · Fair/Good';
  osFamily: 'oneui' | 'ios' | 'hios' | 'android' | 'windows' | 'car';
  osVersionLabel: string;
  chassisColor: string;
  backColor: string;
  accentColor: string;
  cameraIslandStyle?:
    | 'vertical-pill'
    | 's24-ultra'
    | 'iphone-square'
    | 'circular-ring'
    | 'bar-visor'
    | 'laptop'
    | 'car';
  cameraLensCount?: number;
  processor: string;
  ram: string;
  storage: string;
  display: string;
  battery: string;
  cameraSpec: string;
  mileageKm?: string;
  engineSpec?: string;
  yearModel?: string;
  estimatedPriceUgx: number;
  detectedApps: CraftedDetectedApp[];
  dockAppNames: string[];
  settingsItems: Array<{ label: string; value: string }>;
  wearNotes?: string[];
  refinementSummary?: string[];
}

export const AddProductWizard: React.FC<AddProductWizardProps> = ({
  categories,
  onAddCategory,
  onPublishProduct,
  onShowToast,
}) => {
  const [formCategory, setFormCategory] = useState<string>('Phones');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [showNewCatInput, setShowNewCatInput] = useState(false);

  // 3D Source Mode: Live 3D Coordinate Grid Scanner OR Import .GLB from Device Memory
  const [sourceMode, setSourceMode] = useState<'camera' | 'import-glb'>('camera');

  // Live Coordinate Grid & Corner Scanner States
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const steadyFramesRef = useRef(0);
  const autoLockCooldownRef = useRef(0);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [autoLockEnabled, setAutoLockEnabled] = useState(true);
  const [activeSector, setActiveSector] = useState<SpatialSectorId>('front');
  const [liveMetrics, setLiveMetrics] = useState<FrameVisionMetrics | null>(null);
  const [sectorCaptures, setSectorCaptures] = useState<Partial<Record<SpatialSectorId, CapturedSectorData>>>({});
  // Phones-only 8-face Cuboid Net States
  const [activePhoneFace, setActivePhoneFace] = useState<PhoneCuboidFaceId>('front');
  const [phoneMetrics, setPhoneMetrics] = useState<PhoneCuboidVisionMetrics | null>(null);
  const [phoneCuboidFaces, setPhoneCuboidFaces] = useState<
    Partial<Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>>
  >({});

  // Imported .GLB States
  const [importedGlb, setImportedGlb] = useState<ImportedGlbInspection | null>(null);
  const [importingGlb, setImportingGlb] = useState(false);

  // OS / UI Screenshots from Device Memory
  const [screenshots, setScreenshots] = useState<Partial<Record<ScreenshotKey, string>>>({});

  // Basic Info & Car Auto-Fix Hints
  const [nameHint, setNameHint] = useState('');
  const [brandHint, setBrandHint] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [discountInput, setDiscountInput] = useState('10');
  const [carMileage, setCarMileage] = useState('');
  const [carEngine, setCarEngine] = useState('');
  const [carWearNotes, setCarWearNotes] = useState('');

  // Refinement & AI Crafting Pipeline States
  const [crafting, setCrafting] = useState(false);
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [craftError, setCraftError] = useState<string | null>(null);
  const [craftedDraft, setCraftedDraft] = useState<{
    apiData: CraftedApiPayload;
    catalogDisplayUrl: string;
    refinedBackUrl?: string;
    refinedFrontUrl?: string;
    sidePhotoUrl?: string;
    heroPhotoUrl?: string;
    glbBlobUrl?: string;
    glbFileName?: string;
    glbSizeKb?: number;
    glbBuffer?: ArrayBuffer;
    vertexCount?: number;
    triangleCount?: number;
    cornerAccuracies?: Record<string, number>;
    detectedScratchCount?: number;
    detectedCrackCount?: number;
  } | null>(null);

  const resolvedWizardCat = resolveShowroomProductCategory(
    {
      category: formCategory,
      name: `${nameHint} ${importedGlb?.glbFileName || ''}`,
      brand: brandHint,
    },
    formCategory
  );
  const normalizedCatKey: ScanDeviceKind =
    resolvedWizardCat === 'Cars'
      ? 'Cars'
      : resolvedWizardCat === 'Laptops'
      ? 'Laptops'
      : 'Phones';

  const activeSectorMeta =
    SPATIAL_SECTORS.find((s) => s.id === activeSector) ?? SPATIAL_SECTORS[0];
  const activePhoneFaceMeta =
    PHONE_CUBOID_NET_META.find((f) => f.id === activePhoneFace) ?? PHONE_CUBOID_NET_META[0];

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    resetScannerSession(false);
    resetPhoneCuboidSession(false);
    setCameraActive(false);
    setLiveMetrics(null);
    setPhoneMetrics(null);
    steadyFramesRef.current = 0;
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const captureCurrentSectorFromVideo = async (
    targetSec: SpatialSectorId,
    metricsSnapshot: FrameVisionMetrics | null,
    lockKind: 'live-lock' | 'manual'
  ) => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);

    const raw = canvas.toDataURL('image/jpeg', 0.85);
    const compressed = await compressImageToDataUrl(raw, 640, 0.82);

    const accuracy = metricsSnapshot?.cornerAccuracy ?? 86;
    const sharpness = metricsSnapshot?.sharpness ?? 78;
    const scratches = metricsSnapshot?.detectedScratches ?? [];
    const dominantHex = metricsSnapshot?.dominantHex ?? '#64748b';

    if (metricsSnapshot) {
      recordLockedSectorSignature(metricsSnapshot.gridCells, dominantHex);
    }

    setSectorCaptures((prev) => {
      const next: Partial<Record<SpatialSectorId, CapturedSectorData>> = {
        ...prev,
        [targetSec]: {
          sectorId: targetSec,
          imageUrl: compressed,
          accuracy: lockKind === 'live-lock' ? Math.max(85, accuracy) : accuracy,
          sharpness,
          source: lockKind,
          dominantHex,
          scratches,
          capturedAt: Date.now(),
        },
      };

      // Move reticle smoothly to next incomplete or low-accuracy corner
      const curIdx = SPATIAL_SECTORS.findIndex((s) => s.id === targetSec);
      for (let offset = 1; offset <= SPATIAL_SECTORS.length; offset++) {
        const candidate = SPATIAL_SECTORS[(curIdx + offset) % SPATIAL_SECTORS.length];
        const existing = next[candidate.id];
        if (!existing || existing.accuracy < 80) {
          setActiveSector(candidate.id);
          break;
        }
      }

      return next;
    });

    const label = SPATIAL_SECTORS.find((s) => s.id === targetSec)?.shortLabel || targetSec;
    const scratchText = scratches.length > 0 ? ` · ${scratches.length} scratch mark(s)` : '';
    onShowToast(`Locked ${label} (${Math.max(lockKind === 'live-lock' ? 85 : accuracy, 60)}%${scratchText})`);
  };

  const capturePhoneCuboidFaceFromVideo = async (
    targetFace: PhoneCuboidFaceId,
    metricsSnapshot: PhoneCuboidVisionMetrics | null,
    lockKind: 'live-lock' | 'manual'
  ) => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    if (metricsSnapshot?.fingersBlocking) {
      onShowToast(
        `Remove fingers off ${metricsSnapshot.blockingSides.join(' & ')} side(s) first — prolonging scan`
      );
      return;
    }

    // Background-stripped, edge-skin-suppressed cuboid face extraction
    const cleanTextureUrl = await extractCleanPhoneCuboidFace(video, targetFace, metricsSnapshot);
    if (!cleanTextureUrl) return;

    const accuracy = metricsSnapshot?.cornerAccuracy ?? 86;
    const sharpness = metricsSnapshot?.sharpness ?? 78;
    const scratches = metricsSnapshot?.detectedScratches ?? [];
    const cracks = targetFace === 'front' ? metricsSnapshot?.detectedCracks ?? [] : [];
    const dominantHex = metricsSnapshot?.dominantHex ?? '#64748b';

    if (metricsSnapshot) {
      recordPhoneCuboidLockedSignature(metricsSnapshot.gridCells, dominantHex);
    }

    setPhoneCuboidFaces((prev) => {
      const next: Partial<Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>> = {
        ...prev,
        [targetFace]: {
          faceId: targetFace,
          imageUrl: cleanTextureUrl,
          accuracy: lockKind === 'live-lock' ? Math.max(85, accuracy) : accuracy,
          sharpness,
          source: lockKind,
          dominantHex,
          scratches,
          cracks,
          capturedAt: Date.now(),
        },
      };

      const curIdx = PHONE_CUBOID_NET_META.findIndex((f) => f.id === targetFace);
      for (let offset = 1; offset <= PHONE_CUBOID_NET_META.length; offset++) {
        const candidate = PHONE_CUBOID_NET_META[(curIdx + offset) % PHONE_CUBOID_NET_META.length];
        const existing = next[candidate.id];
        if (!existing || existing.accuracy < 80) {
          setActivePhoneFace(candidate.id);
          break;
        }
      }
      return next;
    });

    const label = PHONE_CUBOID_NET_META.find((f) => f.id === targetFace)?.shortLabel || targetFace;
    const extras = [
      scratches.length > 0 ? `${scratches.length} scratch(es)` : '',
      cracks.length > 0 ? `${cracks.length} crack(s)` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    onShowToast(
      `Captured clean ${label} (${Math.max(lockKind === 'live-lock' ? 85 : accuracy, 65)}%${extras ? ` · ${extras}` : ''})`
    );
  };

  // Real-time ~9fps analyzer loop (Phones -> 8-Face Cuboid Net; Cars/Laptops -> 8-Corner Grid)
  useEffect(() => {
    if (!cameraActive) return;

    const timer = window.setInterval(() => {
      const video = videoRef.current;
      const overlay = overlayCanvasRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0) return;

      if (overlay && (overlay.width !== overlay.clientWidth || overlay.height !== overlay.clientHeight)) {
        overlay.width = Math.max(240, overlay.clientWidth);
        overlay.height = Math.max(150, overlay.clientHeight);
      }

      const now = Date.now();
      const requiredSteadyFrames = 5;

      if (normalizedCatKey === 'Phones') {
        const pm = analyzePhoneCuboidFrame(video, activePhoneFace);
        if (!pm) return;
        setPhoneMetrics(pm);

        const existing = phoneCuboidFaces[activePhoneFace];
        const needsBetter = !existing || existing.accuracy < 84;

        // Prolongs view strictly whenever fingers occlude edges, phone is blurry, or corners are unaligned
        if (autoLockEnabled && needsBetter && now > autoLockCooldownRef.current && pm.almostPerfect) {
          steadyFramesRef.current += 1;
        } else {
          steadyFramesRef.current = 0;
        }

        if (overlay) {
          drawPhoneCuboidOverlay(
            overlay,
            activePhoneFace,
            pm,
            phoneCuboidFaces,
            steadyFramesRef.current / requiredSteadyFrames
          );
        }

        if (autoLockEnabled && needsBetter && steadyFramesRef.current >= requiredSteadyFrames) {
          steadyFramesRef.current = 0;
          autoLockCooldownRef.current = now + 1300;
          void capturePhoneCuboidFaceFromVideo(activePhoneFace, pm, 'live-lock');
        }
        return;
      }

      // Cars & Laptops (Unchanged Coordinate Grid Pipeline)
      const metrics = analyzeCameraGridFrame(video, normalizedCatKey, activeSector);
      if (!metrics) return;
      setLiveMetrics(metrics);

      const existing = sectorCaptures[activeSector];
      const needsBetter = !existing || existing.accuracy < 84;

      if (autoLockEnabled && needsBetter && now > autoLockCooldownRef.current) {
        if (metrics.almostPerfect) {
          steadyFramesRef.current += 1;
        } else {
          steadyFramesRef.current = 0;
        }
      } else {
        steadyFramesRef.current = 0;
      }

      if (overlay) {
        drawCoordinateGridOverlay(
          overlay,
          normalizedCatKey,
          activeSector,
          metrics,
          sectorCaptures,
          steadyFramesRef.current / requiredSteadyFrames
        );
      }

      if (autoLockEnabled && needsBetter && steadyFramesRef.current >= requiredSteadyFrames) {
        steadyFramesRef.current = 0;
        autoLockCooldownRef.current = now + 1300;
        void captureCurrentSectorFromVideo(activeSector, metrics, 'live-lock');
      }
    }, 115);

    return () => window.clearInterval(timer);
  }, [
    cameraActive,
    activeSector,
    activePhoneFace,
    normalizedCatKey,
    autoLockEnabled,
    sectorCaptures,
    phoneCuboidFaces,
  ]);

  const startCamera = async () => {
    setCameraError(null);
    resetScannerSession(false);
    resetPhoneCuboidSession(false);
    steadyFramesRef.current = 0;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera unavailable here. Tap Auto-Map Corners or upload photos below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError(
        'Camera permission denied or unavailable. Use "Auto-Map Missing/Blurry" or upload corner photos below.'
      );
    }
  };

  const handleSectorFileUpload = async (sectorId: SpatialSectorId, file?: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 640, 0.82);
      setSectorCaptures((prev) => ({
        ...prev,
        [sectorId]: {
          sectorId,
          imageUrl: compressed,
          accuracy: 91,
          sharpness: 86,
          source: 'manual',
          dominantHex: prev[sectorId]?.dominantHex || '#64748b',
          scratches: prev[sectorId]?.scratches || [],
          capturedAt: Date.now(),
        },
      }));
      const label = SPATIAL_SECTORS.find((s) => s.id === sectorId)?.shortLabel || sectorId;
      onShowToast(`Mapped ${label} corner texture`);
    } catch {
      onShowToast('Could not read selected corner image');
    }
  };

  const handlePhoneCuboidFileUpload = async (faceId: PhoneCuboidFaceId, file?: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 640, 0.86);
      setPhoneCuboidFaces((prev) => ({
        ...prev,
        [faceId]: {
          faceId,
          imageUrl: compressed,
          accuracy: 91,
          sharpness: 86,
          source: 'manual',
          dominantHex: prev[faceId]?.dominantHex || '#64748b',
          scratches: prev[faceId]?.scratches || [],
          cracks: prev[faceId]?.cracks || [],
          capturedAt: Date.now(),
        },
      }));
      const label = PHONE_CUBOID_NET_META.find((f) => f.id === faceId)?.shortLabel || faceId;
      onShowToast(`Mapped clean ${label} cuboid face`);
    } catch {
      onShowToast('Could not read selected cuboid face photo');
    }
  };

  const handleAutoSynthesizeCorners = () => {
    const wearLines = carWearNotes
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (normalizedCatKey === 'Phones') {
      const { faces, totalScratches, totalCracks, synthesizedIds } = synthesizeMissingPhoneCuboidNet(
        phoneCuboidFaces,
        '#64748b',
        wearLines
      );
      setPhoneCuboidFaces(faces);
      onShowToast(
        `Mapped ${synthesizedIds.length} cuboid face(s) (${totalScratches.length} scratches · ${totalCracks.length} cracks preserved)`
      );
      return;
    }
    const { sectors, totalScratches, synthesizedIds } = synthesizeMissingAndBlurrySectors(
      normalizedCatKey,
      sectorCaptures,
      '#64748b',
      wearLines
    );
    setSectorCaptures(sectors);
    onShowToast(
      `Mapped ${synthesizedIds.length} blurry/missing corners realistically (${totalScratches.length} scratch traits preserved)`
    );
  };

  const handleScreenshotUpload = async (slot: ScreenshotKey, file?: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 600, 0.82);
      setScreenshots((prev) => ({ ...prev, [slot]: compressed }));
      onShowToast(`Loaded ${slot} screenshot`);
    } catch {
      onShowToast('Could not read screenshot file');
    }
  };

  const handleGlbFileImport = async (file?: File | null) => {
    if (!file) return;
    setImportingGlb(true);
    setCraftError(null);
    try {
      const parsed = await inspectAndSnapshotImportedGlb(file);
      setImportedGlb(parsed);
      if (!nameHint.trim()) {
        setNameHint(file.name.replace(/\.(glb|gltf)$/i, '').replace(/[_-]+/g, ' '));
      }
      onShowToast(`Imported ${parsed.glbFileName} (${parsed.meshCount} meshes, ${parsed.sizeKb} KB)`);
    } catch (err) {
      setCraftError(
        err instanceof Error ? `Invalid .glb file: ${err.message}` : 'Failed to parse .glb file.'
      );
    } finally {
      setImportingGlb(false);
    }
  };

  const handleCreateCategory = () => {
    const cleaned = customCategoryInput.trim();
    if (!cleaned) return;
    onAddCategory(cleaned);
    setFormCategory(cleaned);
    setCustomCategoryInput('');
    setShowNewCatInput(false);
    onShowToast(`Added category "${cleaned}"`);
  };

  const handleRunPipelineAndCraft = async () => {
    setCraftError(null);
    setCrafting(true);

    try {
      const isPhoneCuboid = normalizedCatKey === 'Phones';
      const hasAnyScan = isPhoneCuboid
        ? Object.values(phoneCuboidFaces).some(Boolean)
        : Object.values(sectorCaptures).some(Boolean);
      const hasAnyShot = Object.values(screenshots).some(Boolean);
      if (!hasAnyScan && !importedGlb && !hasAnyShot && !nameHint.trim()) {
        throw new Error(
          isPhoneCuboid
            ? 'Scan the 8-face phone cuboid net with camera, upload screenshots, enter a model hint, or import a .glb file first.'
            : 'Scan corners with camera, auto-map with device screenshots, enter a model hint, or import a .glb file first.'
        );
      }

      const wearLines = carWearNotes
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      let completedSectors: Partial<Record<SpatialSectorId, CapturedSectorData>> | undefined;
      let completedPhoneNet: Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace> | undefined;
      let totalScratches = [] as ReturnType<typeof synthesizeMissingAndBlurrySectors>['totalScratches'];
      let totalCracks = [] as ReturnType<typeof synthesizeMissingPhoneCuboidNet>['totalCracks'];
      let synthesizedIds: string[] = [];
      let cornerAccuracies: Record<string, number> = {};

      let rawBack: string | undefined;
      let rawFront: string | undefined;
      let rawSide: string | undefined;
      let rawHero: string | undefined;

      if (isPhoneCuboid) {
        setPipelineStage('Unfolding 8-face phone cuboid net, scratches & screen cracks...');
        const netResult = synthesizeMissingPhoneCuboidNet(phoneCuboidFaces, '#6c7486', wearLines);
        completedPhoneNet = netResult.faces;
        totalScratches = netResult.totalScratches;
        totalCracks = netResult.totalCracks;
        synthesizedIds = netResult.synthesizedIds;
        setPhoneCuboidFaces(completedPhoneNet);

        rawBack = completedPhoneNet.rear.imageUrl;
        rawFront = screenshots.lockscreen || completedPhoneNet.front.imageUrl || screenshots.homescreen;
        rawSide = completedPhoneNet['left-side'].imageUrl || completedPhoneNet['right-side'].imageUrl;
        rawHero = completedPhoneNet['upper-corners'].imageUrl || completedPhoneNet.rear.imageUrl;

        PHONE_CUBOID_NET_META.forEach((m) => {
          cornerAccuracies[m.id] = completedPhoneNet![m.id]?.accuracy ?? 86;
        });
      } else {
        setPipelineStage('Mapping 8-corner coordinates, wear scratches & rectifying textures...');
        const sectorResult = synthesizeMissingAndBlurrySectors(
          normalizedCatKey,
          sectorCaptures,
          '#6c7486',
          wearLines
        );
        completedSectors = sectorResult.sectors;
        totalScratches = sectorResult.totalScratches;
        synthesizedIds = sectorResult.synthesizedIds;
        setSectorCaptures(completedSectors);

        rawBack = completedSectors.rear?.imageUrl || completedSectors['rl-corner']?.imageUrl;
        rawFront = screenshots.lockscreen || completedSectors.front?.imageUrl || screenshots.homescreen;
        rawSide = completedSectors['left-side']?.imageUrl || completedSectors['right-side']?.imageUrl;
        rawHero =
          completedSectors['fr-corner']?.imageUrl ||
          completedSectors['fl-corner']?.imageUrl ||
          completedSectors.rear?.imageUrl;

        SPATIAL_SECTORS.forEach((sec) => {
          cornerAccuracies[sec.id] = completedSectors![sec.id]?.accuracy ?? 86;
        });
      }

      const refinedBackUrl = rawBack ? await refineScanCapture(rawBack, 512, 1024) : undefined;
      const refinedFrontUrl = rawFront ? await refineScanCapture(rawFront, 512, 1024) : undefined;

      // 2. Analyze spatial scan + screenshots + wear telemetry via server-side Gemini Vision
      setPipelineStage(
        isPhoneCuboid
          ? 'Extracting phone identity, crafting OS UI & checking glass cracks...'
          : 'Sculpting specs, logging micro-scratches & crafting UI...'
      );
      const res = await behoServerFetch('/api/craft-device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: formCategory,
          scanImages: {
            front: isPhoneCuboid ? completedPhoneNet?.front.imageUrl : completedSectors?.front?.imageUrl,
            rear: isPhoneCuboid ? completedPhoneNet?.rear.imageUrl : completedSectors?.rear?.imageUrl,
            side: rawSide,
            hero: rawHero,
          },
          screenshots,
          scanTelemetry: {
            cornerAccuracies,
            detectedScratchCount: totalScratches.length,
            detectedCrackCount: totalCracks.length,
            synthesizedCorners: synthesizedIds,
          },
          glbInfo: importedGlb
            ? {
                fileName: importedGlb.glbFileName,
                meshCount: importedGlb.meshCount,
                sizeKb: importedGlb.sizeKb,
              }
            : undefined,
          userHints: {
            name: nameHint.trim() || undefined,
            brand: brandHint.trim() || undefined,
            mileage: carMileage.trim() || undefined,
            engine: carEngine.trim() || undefined,
            conditionNotes: carWearNotes.trim() || undefined,
          },
        }),
      });

      const payload = await res.json();
      if (!res.ok || !payload.crafted) {
        throw new Error(payload.error || 'Server could not analyze device scans.');
      }

      const apiData = payload.crafted as CraftedApiPayload;

      // 3. Assemble & sculpt binary .GLB twin carrying captured textures + wear + 3D screen cracks
      setPipelineStage(
        importedGlb
          ? 'Calibrating imported .GLB shaders & showroom rig...'
          : isPhoneCuboid
          ? 'Wrapping original 8-face cuboid net onto .GLB + placing front UI & cracks...'
          : 'Assembling 8-corner sculpted .GLB with micro-scratch relief...'
      );

      let glbBlobUrl = importedGlb?.glbBlobUrl;
      let glbFileName = importedGlb?.glbFileName;
      let glbSizeKb = importedGlb?.sizeKb;
      let glbBuffer = importedGlb?.glbBuffer;
      let vertexCount = importedGlb?.vertexCount;
      let triangleCount = importedGlb?.triangleCount;

      if (!importedGlb) {
        const compiled = await compilePhysicalToGlb({
          deviceName: apiData.deviceName || nameHint || `${formCategory} Asset`,
          brand: apiData.brand || brandHint || 'OptiTech',
          category: apiData.category || formCategory,
          chassisColor:
            (isPhoneCuboid ? completedPhoneNet?.['left-side']?.dominantHex : undefined) ||
            apiData.chassisColor ||
            '#8d8578',
          backColor:
            (isPhoneCuboid ? completedPhoneNet?.rear?.dominantHex : undefined) ||
            apiData.backColor ||
            '#687182',
          cameraIslandStyle: apiData.cameraIslandStyle,
          cameraLensCount: apiData.cameraLensCount,
          backTextureUrl: isPhoneCuboid ? completedPhoneNet?.rear.imageUrl : refinedBackUrl,
          frontLockscreenUrl: screenshots.lockscreen || screenshots.homescreen || (!isPhoneCuboid ? refinedFrontUrl : undefined),
          sectorCaptures: completedSectors,
          phoneCuboidFaces: completedPhoneNet,
          detectedScratches: totalScratches,
          detectedCracks: isPhoneCuboid ? totalCracks : undefined,
          wearNotes: apiData.wearNotes || wearLines,
        });
        glbBlobUrl = compiled.glbBlobUrl;
        glbFileName = compiled.glbFileName;
        glbSizeKb = compiled.sizeKb;
        glbBuffer = compiled.glbBuffer;
        vertexCount = compiled.vertexCount;
        triangleCount = compiled.triangleCount;
      }

      // 4. Compose authentic 4:3 Catalog Display Cover
      setPipelineStage('Generating catalog display cover...');
      const heroPhoto =
        importedGlb?.snapshotDataUrl ||
        (isPhoneCuboid ? completedPhoneNet?.rear.imageUrl || completedPhoneNet?.front.imageUrl : rawHero) ||
        rawBack ||
        rawFront ||
        screenshots.homescreen ||
        screenshots.lockscreen;

      const catalogDisplayUrl = heroPhoto
        ? importedGlb?.snapshotDataUrl
          ? importedGlb.snapshotDataUrl
          : await composeCatalogDisplayPhoto(
              heroPhoto,
              rawBack && rawFront ? rawBack : undefined,
              (isPhoneCuboid ? completedPhoneNet?.['left-side']?.dominantHex : undefined) ||
                apiData.chassisColor ||
                '#64748b'
            )
        : '';

      if (!priceInput) {
        setPriceInput(String(apiData.estimatedPriceUgx || 1800000));
      }
      if (!nameHint.trim() && apiData.deviceName) {
        setNameHint(apiData.deviceName);
      }
      if (!brandHint.trim() && apiData.brand) {
        setBrandHint(apiData.brand);
      }

      setCraftedDraft({
        apiData,
        catalogDisplayUrl,
        refinedBackUrl: isPhoneCuboid ? completedPhoneNet?.rear.imageUrl : refinedBackUrl,
        refinedFrontUrl: isPhoneCuboid ? completedPhoneNet?.front.imageUrl : refinedFrontUrl,
        sidePhotoUrl: rawSide,
        heroPhotoUrl: rawHero,
        glbBlobUrl,
        glbFileName,
        glbSizeKb,
        glbBuffer,
        vertexCount,
        triangleCount,
        cornerAccuracies,
        detectedScratchCount: totalScratches.length,
        detectedCrackCount: totalCracks.length,
      });

      stopCamera();
      onShowToast(
        `Assembled ${apiData.deviceName} · ${glbSizeKb} KB .GLB (${totalScratches.length} wear marks${totalCracks.length > 0 ? `, ${totalCracks.length} 3D screen cracks` : ''})`
      );
    } catch (err) {
      setCraftError(err instanceof Error ? err.message : 'Device crafting pipeline failed.');
    } finally {
      setCrafting(false);
      setPipelineStage(null);
    }
  };

  const handlePublish = async () => {
    if (!craftedDraft) return;
    const { apiData } = craftedDraft;
    const finalName = nameHint.trim() || apiData.deviceName || `${formCategory} Model`;
    const finalBrand = brandHint.trim() || apiData.brand || 'OptiTech';
    const numericPrice = Math.max(50000, Number(priceInput) || apiData.estimatedPriceUgx || 1800000);
    const discount = Math.min(60, Math.max(0, Number(discountInput) || 10));
    const originalPrice = discount > 0 ? Math.round(numericPrice / (1 - discount / 100)) : numericPrice;
    const idSlug = `${finalName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;

    const glbStorageKey = craftedDraft.glbBuffer ? `glb-${idSlug}` : undefined;
    if (glbStorageKey && craftedDraft.glbBuffer) {
      await saveGlbToIndexedDB(glbStorageKey, craftedDraft.glbBuffer);
    }

    const mappedLayout: PhoneProduct['cameraLayout'] =
      normalizedCatKey === 'Cars'
        ? 'car'
        : normalizedCatKey === 'Laptops'
        ? 'laptop'
        : apiData.osFamily === 'ios' || apiData.cameraIslandStyle === 'iphone-square'
        ? 'iphone-11'
        : apiData.osFamily === 'hios' || apiData.cameraIslandStyle === 'circular-ring'
        ? 'tecno-camon20'
        : 's24-ultra';

    const finalWearNotes = [
      ...(apiData.wearNotes || []),
      ...(carWearNotes
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)),
      ...(craftedDraft.detectedScratchCount && craftedDraft.detectedScratchCount > 0
        ? [
            `${craftedDraft.detectedScratchCount} fine physical surface scratches/corner scuffs baked onto .GLB`,
          ]
        : []),
      ...(craftedDraft.detectedCrackCount && craftedDraft.detectedCrackCount > 0
        ? [
            `${craftedDraft.detectedCrackCount} front glass fracture crack(s) shown on 3D .GLB (clean in Virtual OS)`,
          ]
        : []),
    ].filter((v, i, a) => a.indexOf(v) === i);

    const product: PhoneProduct = {
      id: idSlug,
      name: finalName,
      brand: finalBrand,
      category: formCategory,
      condition:
        apiData.condition === 'Used · Grade A' || apiData.condition === 'Used · Fair/Good'
          ? apiData.condition
          : carWearNotes.trim() ||
            normalizedCatKey === 'Cars' ||
            (craftedDraft.detectedScratchCount ?? 0) > 0
          ? 'Used · Fair/Good'
          : 'Brand New',
      imageUrl: craftedDraft.catalogDisplayUrl || craftedDraft.heroPhotoUrl || screenshots.homescreen,
      storage:
        normalizedCatKey === 'Cars'
          ? carMileage.trim() || apiData.mileageKm || apiData.storage || '65,000 km'
          : apiData.storage || '256GB',
      ram:
        normalizedCatKey === 'Cars'
          ? carEngine.trim() || apiData.engineSpec || apiData.ram || '2.0L Turbo'
          : apiData.ram || '8GB RAM',
      priceUgx: numericPrice,
      originalPriceUgx: originalPrice,
      discountPercent: discount,
      chassisColor: apiData.chassisColor || '#7d8594',
      backColor: apiData.backColor || '#586070',
      accentColor: apiData.accentColor || '#38bdf8',
      hasSPen: finalName.toLowerCase().includes('ultra') && normalizedCatKey === 'Phones',
      cameraLayout: mappedLayout,
      processor: apiData.processor || 'Flagship Silicon',
      display: apiData.display || 'High-Resolution Panel',
      battery: apiData.battery || 'All-Day Power',
      cameraSpec: apiData.cameraSpec || 'Verified Optics',
      viewerCount: 1,
      avgSessionMinutes: 14.0,
      mileageKm:
        normalizedCatKey === 'Cars'
          ? carMileage.trim() || apiData.mileageKm || apiData.storage
          : undefined,
      wearNotes: finalWearNotes.length > 0 ? finalWearNotes : undefined,
      craftedUI: {
        osFamily:
          normalizedCatKey === 'Cars'
            ? 'car'
            : normalizedCatKey === 'Laptops'
            ? 'windows'
            : apiData.osFamily || 'oneui',
        osVersionLabel: apiData.osVersionLabel || 'Custom Crafted UI',
        modelCode: apiData.modelCode,
        lockscreenScreenshotUrl: screenshots.lockscreen,
        homeScreenshotUrl: screenshots.homescreen,
        settingsScreenshotUrl: screenshots.settings,
        appsScreenshotUrl: screenshots.apps,
        detectedApps: apiData.detectedApps || [],
        dockAppNames: apiData.dockAppNames || [],
        settingsItems: apiData.settingsItems || [],
        cameraIslandStyle: apiData.cameraIslandStyle,
        cameraLensCount: apiData.cameraLensCount,
        mileageKm: carMileage.trim() || apiData.mileageKm,
        engineSpec: carEngine.trim() || apiData.engineSpec,
        yearModel: apiData.yearModel,
        refinementSummary: apiData.refinementSummary,
      },
      scanAssets: {
        glbFileName: craftedDraft.glbFileName,
        glbSizeKb: craftedDraft.glbSizeKb,
        glbStorageKey,
        isImportedGlb: Boolean(importedGlb),
        meshCount: importedGlb?.meshCount,
        frontTextureUrl: screenshots.lockscreen || craftedDraft.refinedFrontUrl,
        backTextureUrl: craftedDraft.refinedBackUrl,
        sideTextureUrl: craftedDraft.sidePhotoUrl,
        heroPhotoUrl: craftedDraft.catalogDisplayUrl || craftedDraft.heroPhotoUrl,
        refinementSteps: apiData.refinementSummary,
        cornerAccuracies: craftedDraft.cornerAccuracies,
        detectedScratchCount: craftedDraft.detectedScratchCount,
      },
    };

    onPublishProduct(normalizeShowroomProduct(product));
  };

  const categoryIcon = (cat: string) => {
    const lower = cat.toLowerCase();
    if (lower.includes('car')) return Car;
    if (lower.includes('laptop')) return Laptop;
    if (lower.includes('phone')) return Smartphone;
    return Layers;
  };

  const shotSlots: Array<{ key: ScreenshotKey; label: string; desc: string }> =
    normalizedCatKey === 'Laptops'
      ? [
          { key: 'lockscreen', label: 'Windows Lockscreen', desc: 'Used on 3D .GLB screen when orbiting' },
          { key: 'homescreen', label: 'Windows Desktop', desc: 'Auto-themes Windows 11 desktop wallpaper' },
          { key: 'settings', label: 'System / About PC', desc: 'Extracts CPU, RAM, SSD & Windows build' },
          { key: 'apps', label: 'Installed Apps', desc: 'Crafts matching Windows 11 apps & taskbar' },
        ]
      : normalizedCatKey === 'Cars'
      ? [
          { key: 'homescreen', label: 'Cockpit / Infotainment', desc: 'Customizes MBUX / Toyota Cockpit screen' },
          { key: 'lockscreen', label: 'Cluster / Splash', desc: 'Optional 3D display / cluster view' },
          { key: 'settings', label: 'Odometer / Spec Sheet', desc: 'Auto-extracts mileage, trim & engine' },
          { key: 'apps', label: 'Scratches / Condition', desc: 'Auto-logs exterior wear & card badges' },
        ]
      : [
          { key: 'lockscreen', label: 'Lockscreen', desc: 'Displayed on 3D .GLB screen when orbiting' },
          { key: 'homescreen', label: 'Home Screen', desc: 'Wallpaper, clock & launcher dock layout' },
          { key: 'settings', label: 'Settings / About', desc: 'Detects model (e.g. S20), UI & specs' },
          { key: 'apps', label: 'Apps Drawer', desc: 'Crafts working interactive apps matching device' },
        ];

  const isPhoneCuboidMode = normalizedCatKey === 'Phones';
  const lockedCornersCount = isPhoneCuboidMode
    ? PHONE_CUBOID_NET_META.filter((f) => Boolean(phoneCuboidFaces[f.id])).length
    : SPATIAL_SECTORS.filter((s) => Boolean(sectorCaptures[s.id])).length;

  const totalDetectedScratches = isPhoneCuboidMode
    ? Object.values(phoneCuboidFaces).reduce((sum, f) => sum + (f?.scratches.length || 0), 0)
    : Object.values(sectorCaptures).reduce((sum, s) => sum + (s?.scratches.length || 0), 0);

  const totalDetectedCracks = isPhoneCuboidMode
    ? Object.values(phoneCuboidFaces).reduce((sum, f) => sum + (f?.cracks.length || 0), 0)
    : 0;

  return (
    <div className="space-y-3">
      {/* 1. Category Switcher & Custom Category Creator */}
      <div className="rounded-2xl bg-white dark:bg-[#0c1225] border border-slate-200 dark:border-white/12 shadow-sm dark:shadow-none p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>1. Select Product Category</span>
          </span>
          <button
            type="button"
            onClick={() => setShowNewCatInput((v) => !v)}
            className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-600 dark:hover:text-sky-200 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showNewCatInput ? 'Cancel' : 'New Category'}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {categories.map((cat) => {
            const Icon = categoryIcon(cat);
            const active = formCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFormCategory(cat);
                  setCraftedDraft(null);
                }}
                className={`py-2 px-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-indigo-600 dark:bg-indigo-600/35 border-indigo-600 dark:border-indigo-400 text-white shadow-[0_4px_14px_rgba(79,70,229,0.28)] dark:shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                    : 'bg-slate-50 dark:bg-[#070b18] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{cat}</span>
              </button>
            );
          })}
        </div>

        {showNewCatInput && (
          <div className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={customCategoryInput}
              onChange={(e) => setCustomCategoryInput(e.target.value)}
              placeholder="e.g. Tablets, Drones..."
              className="flex-1 rounded-xl bg-slate-50 dark:bg-[#070b18] border border-slate-300 dark:border-white/15 px-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
            />
            <button
              type="button"
              onClick={handleCreateCategory}
              className="px-3 py-1.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-bold"
            >
              Add
            </button>
          </div>
        )}
      </div>

      {/* 2. Live 3D Coordinate Grid & Corner Scanner OR Import .GLB */}
      <div className="rounded-2xl bg-white dark:bg-[#0c1225] border border-slate-200 dark:border-white/12 shadow-sm dark:shadow-none p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Box className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>2. {normalizedCatKey} 3D Spatial Sculptor</span>
          </span>
          <span className="text-[10px] font-semibold text-sky-700 dark:text-sky-300 tabular-nums">
            {sourceMode === 'camera'
              ? `${lockedCornersCount}/8 ${isPhoneCuboidMode ? 'Faces' : 'Corners'} · ${totalDetectedScratches} Scratches${totalDetectedCracks > 0 ? ` · ${totalDetectedCracks} Cracks` : ''}`
              : importedGlb
              ? `${importedGlb.sizeKb} KB Ready`
              : 'Ready to Import'}
          </span>
        </div>

        {/* Toggle: Live Coordinate Grid Scan vs Import .GLB */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#060914] border border-slate-200 dark:border-white/10 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setSourceMode('camera')}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              sourceMode === 'camera'
                ? 'bg-gradient-to-r from-[#3b82f6] to-[#4f46e5] text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{isPhoneCuboidMode ? '8-Face Cuboid Cam' : '3D Grid Cam Scan'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setSourceMode('import-glb');
            }}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              sourceMode === 'import-glb'
                ? 'bg-gradient-to-r from-[#3b82f6] to-[#4f46e5] text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileBox className="w-3.5 h-3.5" />
            <span>Import .GLB File</span>
          </button>
        </div>

        {sourceMode === 'camera' ? (
          <div className="space-y-2.5">
            {/* Motion Instruction Banner: Phones -> Horizontal + Vertical 8-Face Cuboid Net; Cars/Laptops untouched */}
            <div className="rounded-xl bg-sky-50 dark:bg-sky-500/[0.08] border border-sky-200 dark:border-sky-400/25 px-3 py-2 flex items-start gap-2">
              <RotateCw className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0 mt-0.5" />
              <div className="text-[10px] leading-snug text-slate-700 dark:text-slate-200">
                <span className="font-bold text-sky-800 dark:text-sky-200 block">
                  {normalizedCatKey === 'Cars'
                    ? 'Walk Around Car With Your Phone'
                    : isPhoneCuboidMode
                    ? 'Rotate Phone Horizontally & Vertically Across All 8 Cuboid Faces'
                    : `Rotate Physical ${normalizedCatKey.slice(0, -1)} Slowly Across Corners`}
                </span>
                {normalizedCatKey === 'Cars'
                  ? 'Keep the car stationary and walk your phone around front, rear, sides & all 4 corner fenders. Corners auto-lock once accuracy nears 85%+ and log micro-scratches.'
                  : isPhoneCuboidMode
                  ? 'Turn & tilt the phone vertically and horizontally like a cuboid box. Camera strips your hand & room background cleanly, pauses lock if fingers touch the sides, and captures original colors, scratches & screen cracks.'
                  : 'Turn the physical device slowly in camera view across edges & all 4 corners. Coordinate grid locks crisp corners automatically and captures small scratches.'}
              </div>
            </div>

            {/* Live Coordinate / Cuboid Camera Stage */}
            <div className="relative rounded-2xl overflow-hidden border border-sky-400/40 dark:border-sky-400/30 bg-[#050812] aspect-[16/10] flex flex-col items-center justify-center shadow-inner">
              {cameraActive ? (
                isPhoneCuboidMode ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <canvas
                      ref={overlayCanvasRef}
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    />

                    {/* Top Telemetry Bar (Phones Cuboid Mode) */}
                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 pointer-events-none">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[9.5px] font-bold truncate ${
                          phoneMetrics?.fingersBlocking
                            ? 'bg-rose-950/90 border-rose-400/70 text-rose-200'
                            : 'bg-black/75 border-white/10 text-sky-200'
                        }`}
                      >
                        {activePhoneFaceMeta.shortLabel}:{' '}
                        {phoneMetrics?.statusHint || activePhoneFaceMeta.guidance}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[9.5px] font-extrabold tabular-nums shrink-0 ${
                          phoneMetrics?.fingersBlocking
                            ? 'bg-rose-500/30 border-rose-400/75 text-rose-100'
                            : phoneMetrics?.almostPerfect
                            ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                            : !phoneMetrics?.subjectDetected
                            ? 'bg-slate-800/80 border-white/15 text-slate-300'
                            : phoneMetrics?.isBlurry
                            ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                            : 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                        }`}
                      >
                        {phoneMetrics?.fingersBlocking
                          ? 'Fingers!'
                          : phoneMetrics?.subjectDetected
                          ? `${phoneMetrics.cornerAccuracy}% Net`
                          : 'No Phone'}
                      </span>
                    </div>

                    {/* Explicit Finger-Removal Alert Pill Inside Viewport */}
                    {phoneMetrics?.fingersBlocking && (
                      <div className="absolute top-9 left-2 right-2 flex justify-center pointer-events-none">
                        <div className="px-2.5 py-1 rounded-lg bg-rose-600/90 border border-rose-300/80 text-[9.5px] font-extrabold text-white shadow-lg flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Remove your fingers off the {phoneMetrics.blockingSides.join(' & ')} side(s) — prolonging scan
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Bottom Live Controls (Phones Cuboid Mode) */}
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setAutoLockEnabled((v) => !v)}
                          className={`px-2 py-1 rounded-full border text-[9px] font-bold transition-colors ${
                            autoLockEnabled
                              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
                              : 'bg-black/70 border-white/15 text-slate-300'
                          }`}
                        >
                          {autoLockEnabled ? 'Auto ON' : 'Auto OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetPhoneCuboidSession(true);
                            onShowToast('Re-zeroed background baseline');
                          }}
                          title="Re-calibrate background"
                          className="px-2 py-1 rounded-full border border-white/15 bg-black/70 text-[9px] font-semibold text-slate-300 hover:text-white"
                        >
                          Reset Bg
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={!phoneMetrics?.subjectDetected || Boolean(phoneMetrics?.fingersBlocking)}
                        onClick={() =>
                          void capturePhoneCuboidFaceFromVideo(activePhoneFace, phoneMetrics, 'manual')
                        }
                        className="px-3 py-1.5 rounded-full bg-white disabled:opacity-45 text-slate-950 text-[10px] font-extrabold shadow-xl flex items-center gap-1 hover:scale-105 active:scale-95 transition-transform"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {phoneMetrics?.fingersBlocking
                            ? 'Clear Fingers'
                            : phoneMetrics?.subjectDetected
                            ? `Capture Clean (${phoneMetrics.cornerAccuracy}%)`
                            : 'Bring Phone'}
                        </span>
                      </button>

                      <span className="px-2 py-1 rounded-md bg-black/75 text-[9px] font-semibold text-amber-200 tabular-nums shrink-0">
                        BG Free
                      </span>
                    </div>
                  </>
                ) : (
                  /* Cars & Laptops Camera Stage (Unchanged) */
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <canvas
                      ref={overlayCanvasRef}
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    />

                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 pointer-events-none">
                      <span className="px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-[9.5px] font-bold text-sky-200 truncate">
                        {activeSectorMeta.shortLabel}:{' '}
                        {liveMetrics?.statusHint || activeSectorMeta.guidance[normalizedCatKey]}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[9.5px] font-extrabold tabular-nums shrink-0 ${
                          liveMetrics?.almostPerfect
                            ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                            : !liveMetrics?.subjectDetected
                            ? 'bg-slate-800/80 border-white/15 text-slate-300'
                            : liveMetrics?.isBlurry
                            ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                            : 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                        }`}
                      >
                        {liveMetrics?.subjectDetected
                          ? `${liveMetrics.cornerAccuracy}% Corner`
                          : 'No Subject'}
                      </span>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setAutoLockEnabled((v) => !v)}
                          className={`px-2 py-1 rounded-full border text-[9px] font-bold transition-colors ${
                            autoLockEnabled
                              ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
                              : 'bg-black/70 border-white/15 text-slate-300'
                          }`}
                        >
                          {autoLockEnabled ? 'Auto ON' : 'Auto OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetScannerSession(true);
                            onShowToast('Re-zeroed empty room baseline');
                          }}
                          title="Re-calibrate room background"
                          className="px-2 py-1 rounded-full border border-white/15 bg-black/70 text-[9px] font-semibold text-slate-300 hover:text-white"
                        >
                          Reset Bg
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={!liveMetrics?.subjectDetected}
                        onClick={() => void captureCurrentSectorFromVideo(activeSector, liveMetrics, 'manual')}
                        className="px-3 py-1.5 rounded-full bg-white disabled:opacity-45 text-slate-950 text-[10px] font-extrabold shadow-xl flex items-center gap-1 hover:scale-105 active:scale-95 transition-transform"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {liveMetrics?.subjectDetected
                            ? `Lock (${liveMetrics.cornerAccuracy}%)`
                            : 'Waiting Subject'}
                        </span>
                      </button>

                      <span className="px-2 py-1 rounded-md bg-black/75 text-[9px] font-semibold text-amber-200 tabular-nums shrink-0">
                        4C {liveMetrics ? `${liveMetrics.cornerFit}%` : '0%'}
                      </span>
                    </div>
                  </>
                )
              ) : (
                <div className="p-4 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-sky-500/15 border border-sky-400/35 flex items-center justify-center mx-auto">
                    <Scan className="w-5 h-5 text-sky-300" />
                  </div>
                  <div className="text-[11px] font-bold text-white">
                    {isPhoneCuboidMode
                      ? 'Phones 8-Face Cuboid Net & Background-Free Scanner'
                      : 'Live 3D Coordinate Grid & Scratch Mapper'}
                  </div>
                  <p className="text-[10px] text-slate-400 max-w-[270px] mx-auto leading-snug">
                    {isPhoneCuboidMode
                      ? 'Captures all 8 cuboid faces horizontally & vertically, warns if fingers touch sides, strips room background, and maps original colors, scratches & 3D screen cracks.'
                      : 'Detects corner accuracy in real time, auto-locks crisp edges, extracts hairline scratches, and synthesizes blurry zones.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#3b82f6] to-[#4f46e5] text-[11px] font-bold text-white shadow"
                    >
                      {isPhoneCuboidMode ? 'Start 8-Face Cuboid Scan' : 'Start Coordinate Scan'}
                    </button>
                    <button
                      type="button"
                      onClick={handleAutoSynthesizeCorners}
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[10.5px] font-semibold text-sky-200"
                    >
                      Auto-Map Without Camera
                    </button>
                  </div>
                  {cameraError && (
                    <div className="text-[10px] text-amber-300 pt-1">{cameraError}</div>
                  )}
                </div>
              )}
            </div>

            {isPhoneCuboidMode ? (
              /* PHONES-ONLY Unfolded 8-Face Cuboid Net Matrix */
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Unfolded 8-Face Phone Cuboid Net
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoSynthesizeCorners}
                    className="text-[10px] font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-600 dark:hover:text-sky-200 underline"
                  >
                    Auto-Fill Skipped Faces
                  </button>
                </div>

                {/* Unfolded 4-column Cuboid Net Cross Layout */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      null,
                      'top-edge',
                      'upper-corners',
                      null,
                      'left-side',
                      'front',
                      'right-side',
                      'rear',
                      null,
                      'bottom-edge',
                      'lower-corners',
                      null,
                    ] as Array<PhoneCuboidFaceId | null>
                  ).map((faceId, slotIdx) => {
                    if (!faceId) {
                      return (
                        <div
                          key={`empty-${slotIdx}`}
                          className="rounded-xl border border-dashed border-slate-200 dark:border-white/[0.05] bg-slate-50/70 dark:bg-white/[0.01] flex items-center justify-center text-[8px] text-slate-400 dark:text-slate-600 select-none"
                        >
                          {slotIdx === 0 ? 'V-Tilt' : slotIdx === 3 ? 'H-Spin' : slotIdx === 8 ? 'Bevel' : 'Net'}
                        </div>
                      );
                    }

                    const meta = PHONE_CUBOID_NET_META.find((m) => m.id === faceId)!;
                    const data = phoneCuboidFaces[faceId];
                    const isTarget = activePhoneFace === faceId;
                    const acc = data?.accuracy;
                    const scratchCount = data?.scratches.length || 0;
                    const crackCount = faceId === 'front' ? data?.cracks.length || 0 : 0;
                    const isSynth = data?.source === 'net-synthesized';

                    return (
                      <div
                        key={faceId}
                        onClick={() => setActivePhoneFace(faceId)}
                        className={`rounded-xl border p-1.5 transition-all cursor-pointer flex flex-col justify-between ${
                          isTarget
                            ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400/75 shadow-[0_0_10px_rgba(56,189,248,0.22)]'
                            : data
                            ? 'bg-emerald-50/60 dark:bg-[#081022] border-emerald-400/60 dark:border-emerald-400/35'
                            : 'bg-slate-50 dark:bg-[#070b18] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-0.5 mb-1">
                          <span className="text-[9px] font-bold text-slate-900 dark:text-white truncate">
                            {meta.shortLabel}
                          </span>
                          {acc !== undefined && (
                            <span
                              className={`text-[8px] font-extrabold tabular-nums ${
                                acc >= 84 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {acc}%
                            </span>
                          )}
                        </div>

                        {data?.imageUrl ? (
                          <div className="relative h-10 rounded-md overflow-hidden mb-1 bg-black">
                            <img
                              src={data.imageUrl}
                              alt={meta.label}
                              className="w-full h-full object-cover"
                            />
                            {isSynth && (
                              <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-indigo-950/85 text-[7px] font-bold text-sky-200">
                                Net-Fill
                              </span>
                            )}
                            {scratchCount > 0 && (
                              <span className="absolute top-0.5 left-0.5 px-1 rounded bg-amber-500/90 text-[7px] font-extrabold text-slate-950">
                                {scratchCount}s
                              </span>
                            )}
                            {crackCount > 0 && (
                              <span className="absolute top-0.5 right-0.5 px-1 rounded bg-rose-500/90 text-[7px] font-extrabold text-white">
                                {crackCount}c
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="h-10 rounded-md bg-white dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/12 flex items-center justify-center text-[8px] text-slate-500 dark:text-slate-400 text-center px-0.5 mb-1">
                            {isTarget ? 'Target' : 'Spin'}
                          </div>
                        )}

                        <label
                          onClick={(e) => e.stopPropagation()}
                          className="block w-full py-0.5 rounded bg-slate-200/70 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-center text-[8px] font-semibold text-sky-700 dark:text-sky-300 cursor-pointer"
                        >
                          {data ? 'Redo' : 'Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) => handlePhoneCuboidFileUpload(faceId, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Cars & Laptops 8-Corner & Face Spatial Accuracy Matrix (4x2 Compact Grid - Unchanged) */
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Corner & Surface Accuracy Grid
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoSynthesizeCorners}
                    className="text-[10px] font-semibold text-sky-700 dark:text-sky-300 hover:text-sky-600 dark:hover:text-sky-200 underline"
                  >
                    Auto-Refine Blurry / Missing
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {SPATIAL_SECTORS.map((sec) => {
                    const data = sectorCaptures[sec.id];
                    const isTarget = activeSector === sec.id;
                    const acc = data?.accuracy;
                    const scratchCount = data?.scratches.length || 0;
                    const isSynth = data?.source === 'ai-synthesized';

                    return (
                      <div
                        key={sec.id}
                        onClick={() => setActiveSector(sec.id)}
                        className={`rounded-xl border p-1.5 transition-all cursor-pointer flex flex-col justify-between ${
                          isTarget
                            ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400/75 shadow-[0_0_10px_rgba(56,189,248,0.22)]'
                            : data
                            ? 'bg-emerald-50/60 dark:bg-[#081022] border-emerald-400/60 dark:border-emerald-400/35'
                            : 'bg-slate-50 dark:bg-[#070b18] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-0.5 mb-1">
                          <span className="text-[9px] font-bold text-slate-900 dark:text-white truncate">
                            {sec.shortLabel}
                          </span>
                          {acc !== undefined && (
                            <span
                              className={`text-[8px] font-extrabold tabular-nums ${
                                acc >= 84
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {acc}%
                            </span>
                          )}
                        </div>

                        {data?.imageUrl ? (
                          <div className="relative h-10 rounded-md overflow-hidden mb-1 bg-black">
                            <img
                              src={data.imageUrl}
                              alt={sec.label}
                              className="w-full h-full object-cover"
                            />
                            {isSynth && (
                              <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-indigo-950/85 text-[7px] font-bold text-sky-200">
                                AI-Map
                              </span>
                            )}
                            {scratchCount > 0 && (
                              <span className="absolute top-0.5 left-0.5 px-1 rounded bg-amber-500/90 text-[7px] font-extrabold text-slate-950">
                                {scratchCount}s
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="h-10 rounded-md bg-white dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/12 flex items-center justify-center text-[8px] text-slate-500 dark:text-slate-400 text-center px-0.5 mb-1">
                            {isTarget ? 'Target' : 'Wait'}
                          </div>
                        )}

                        <label
                          onClick={(e) => e.stopPropagation()}
                          className="block w-full py-0.5 rounded bg-slate-200/70 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-center text-[8px] font-semibold text-sky-700 dark:text-sky-300 cursor-pointer"
                        >
                          {data ? 'Redo' : 'Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) => handleSectorFileUpload(sec.id, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Import Existing .GLB from Device Memory */
          <div className="space-y-2.5">
            <label className="block rounded-2xl border-2 border-dashed border-sky-400/50 dark:border-sky-400/40 bg-slate-50 dark:bg-[#070b18] hover:border-sky-500 dark:hover:border-sky-400/80 p-4 text-center cursor-pointer transition-all">
              {importingGlb ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <BehoIcon size={34} animatedGlow={true} />
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">Parsing .GLB & Rendering Studio Thumbnail...</span>
                </div>
              ) : importedGlb ? (
                <div className="flex items-center gap-3 text-left">
                  <img
                    src={importedGlb.snapshotDataUrl}
                    alt={importedGlb.glbFileName}
                    className="w-20 h-16 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{importedGlb.glbFileName}</div>
                    <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold mt-0.5">
                      {importedGlb.meshCount} meshes · {importedGlb.triangleCount.toLocaleString()} tris · {importedGlb.sizeKb} KB
                    </div>
                    <div className="text-[9.5px] text-sky-700 dark:text-sky-300 mt-1 underline">Tap to import another .GLB</div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 py-2">
                  <FileBox className="w-8 h-8 text-sky-600 dark:text-sky-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Import {normalizedCatKey.slice(0, -1)} .GLB from Storage
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 max-w-[260px] mx-auto">
                    Loads binary `.glb` directly into beho 3D Showroom & generates a real product display photo automatically.
                  </p>
                </div>
              )}
              <input
                type="file"
                accept=".glb,.gltf,model/gltf-binary"
                className="hidden"
                onChange={(e) => handleGlbFileImport(e.target.files?.[0])}
              />
            </label>
          </div>
        )}
      </div>

      {/* 3. Screenshots from Device Memory (Craft UI / 3D Lockscreen / Windows / Car Info) */}
      <div className="rounded-2xl bg-white dark:bg-[#0c1225] border border-slate-200 dark:border-white/12 shadow-sm dark:shadow-none p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Wand2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>
              3.{' '}
              {normalizedCatKey === 'Cars'
                ? 'Car Cockpit & Auto Info Fix'
                : normalizedCatKey === 'Laptops'
                ? 'Windows Screenshots for Auto-UI'
                : 'Device Screenshots (3D Lockscreen & Auto-UI)'}
            </span>
          </span>
        </div>

        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
          {normalizedCatKey === 'Cars'
            ? 'Upload infotainment screen / odometer sheet & notes. System auto-customizes the Car Card, Scratch Log & Cockpit UI.'
            : normalizedCatKey === 'Laptops'
            ? 'Upload screenshots from Windows memory to craft the virtual Windows 11 system & 3D screen automatically.'
            : 'Lockscreen goes onto the 3D .GLB screen when orbiting; Home, Settings & Apps craft your phone’s exact UI (e.g. Samsung S20 One UI).'}
        </p>

        <div className="grid grid-cols-2 gap-2">
          {shotSlots.map((slot) => {
            const shot = screenshots[slot.key];
            return (
              <label
                key={slot.key}
                className={`rounded-xl border p-2 cursor-pointer transition-all flex flex-col justify-between ${
                  shot
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-400/70 dark:border-indigo-400/60'
                    : 'bg-slate-50 dark:bg-[#070b18] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10.5px] font-bold text-slate-900 dark:text-white truncate">{slot.label}</span>
                  {shot && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                </div>

                {shot ? (
                  <div className="h-16 rounded-lg overflow-hidden bg-black mb-1 border border-slate-200 dark:border-white/10">
                    <img src={shot} alt={slot.label} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="h-16 rounded-lg bg-white dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/12 flex flex-col items-center justify-center p-1 text-center mb-1">
                    <Upload className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 mb-0.5" />
                    <span className="text-[8.5px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2">
                      {slot.desc}
                    </span>
                  </div>
                )}

                <span className="text-[9px] text-center text-sky-700 dark:text-sky-300 font-semibold">
                  {shot ? 'Change Screenshot' : 'Choose from Memory'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleScreenshotUpload(slot.key, e.target.files?.[0])}
                />
              </label>
            );
          })}
        </div>

        {/* Category-specific Info Overrides + Car Auto-Fix Fields */}
        <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-white/10">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[9.5px] text-slate-500 dark:text-slate-400 mb-1">
                Model Hint (Optional)
              </label>
              <input
                type="text"
                value={nameHint}
                onChange={(e) => setNameHint(e.target.value)}
                placeholder={
                  normalizedCatKey === 'Cars'
                    ? 'e.g. 2020 Subaru Forester'
                    : normalizedCatKey === 'Laptops'
                    ? 'e.g. HP EliteBook 840 G8'
                    : 'e.g. Samsung Galaxy S20'
                }
                className="w-full rounded-xl bg-slate-50 dark:bg-[#070b18] border border-slate-300 dark:border-white/12 px-2.5 py-1.5 text-[11px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-[9.5px] text-slate-500 dark:text-slate-400 mb-1">Brand (Optional)</label>
              <input
                type="text"
                value={brandHint}
                onChange={(e) => setBrandHint(e.target.value)}
                placeholder={
                  normalizedCatKey === 'Cars'
                    ? 'Toyota, Subaru...'
                    : normalizedCatKey === 'Laptops'
                    ? 'Dell, HP, Hike...'
                    : 'Samsung, Apple...'
                }
                className="w-full rounded-xl bg-slate-50 dark:bg-[#070b18] border border-slate-300 dark:border-white/12 px-2.5 py-1.5 text-[11px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
              />
            </div>
          </div>

          {normalizedCatKey === 'Cars' && (
            <div className="space-y-2 rounded-xl bg-amber-50/80 dark:bg-amber-500/[0.06] border border-amber-300/70 dark:border-amber-400/25 p-2.5">
              <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300">
                Car Auto-Fix Details (formats Car Card & Showroom)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={carMileage}
                  onChange={(e) => setCarMileage(e.target.value)}
                  placeholder="Mileage e.g. 72,000 km"
                  className="rounded-lg bg-white dark:bg-[#070b18] border border-slate-300 dark:border-white/12 px-2 py-1.5 text-[10.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                <input
                  type="text"
                  value={carEngine}
                  onChange={(e) => setCarEngine(e.target.value)}
                  placeholder="Engine e.g. 2.5L AWD"
                  className="rounded-lg bg-white dark:bg-[#070b18] border border-slate-300 dark:border-white/12 px-2 py-1.5 text-[10.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <input
                type="text"
                value={carWearNotes}
                onChange={(e) => setCarWearNotes(e.target.value)}
                placeholder="Scratches / Wear notes (auto-logged & mapped onto car .GLB)"
                className="w-full rounded-lg bg-white dark:bg-[#070b18] border border-slate-300 dark:border-white/12 px-2 py-1.5 text-[10.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          )}
        </div>

        {/* Error Alert */}
        {craftError && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-400/40 p-2.5 flex items-start gap-2 text-[11px] text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span>{craftError}</span>
          </div>
        )}

        {/* Primary Trigger: Assemble Sculpted .GLB & Auto-Craft UI */}
        <button
          type="button"
          disabled={crafting}
          onClick={handleRunPipelineAndCraft}
          className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#0ea5e9] disabled:opacity-60 text-xs font-bold text-white shadow-[0_6px_22px_rgba(59,130,246,0.35)] dark:shadow-[0_6px_22px_rgba(59,130,246,0.45)] hover:brightness-110 flex items-center justify-center gap-2 transition-all"
        >
          {crafting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="truncate">{pipelineStage || 'Sculpting .GLB & Crafting UI...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>
                {craftedDraft
                  ? 'Re-Assemble .GLB & Re-Craft UI'
                  : 'Sculpt & Assemble .GLB + Auto-Craft UI'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* 4. Crafted Virtual Twin Preview & Publish Controls */}
      {craftedDraft && (
        <div className="rounded-2xl bg-gradient-to-b from-white to-slate-50 dark:from-[#101a38] dark:to-[#090f22] border border-sky-400/60 dark:border-sky-400/40 p-3.5 space-y-3 shadow-lg dark:shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Sculpted .GLB + Virtual OS Ready</span>
            </div>
            {craftedDraft.glbBlobUrl && (
              <a
                href={craftedDraft.glbBlobUrl}
                download={craftedDraft.glbFileName || 'product.glb'}
                className="px-2.5 py-1 rounded-full bg-sky-50 dark:bg-white/10 hover:bg-sky-100 dark:hover:bg-white/20 border border-sky-200 dark:border-transparent text-[10px] font-semibold text-sky-700 dark:text-sky-200 flex items-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>.GLB ({craftedDraft.glbSizeKb} KB)</span>
              </a>
            )}
          </div>

          <div className="flex gap-3 items-center">
            {craftedDraft.catalogDisplayUrl ? (
              <div className="opti-media-stage w-24 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 shrink-0 bg-slate-900 dark:bg-black">
                <img
                  src={craftedDraft.catalogDisplayUrl}
                  alt={craftedDraft.apiData.deviceName}
                  className="opti-dark-card-img w-full h-full object-cover"
                />
              </div>
            ) : (
              <div
                className="w-24 h-20 rounded-xl border border-slate-200 dark:border-white/15 shrink-0 flex items-center justify-center"
                style={{ backgroundColor: craftedDraft.apiData.backColor }}
              >
                <Box className="w-6 h-6 text-white/80" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300 truncate">
                {craftedDraft.apiData.brand} · {craftedDraft.apiData.osVersionLabel}
              </div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                {nameHint.trim() || craftedDraft.apiData.deviceName}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 truncate">
                {craftedDraft.apiData.storage} · {craftedDraft.apiData.ram}
              </div>
              <div className="text-[9.5px] text-emerald-700 dark:text-emerald-300 truncate">
                {craftedDraft.apiData.detectedApps.length} apps crafted ·{' '}
                {craftedDraft.detectedScratchCount ?? 0} scratch marks mapped
              </div>
            </div>
          </div>

          {/* Refinement Steps Summary */}
          {craftedDraft.apiData.refinementSummary && craftedDraft.apiData.refinementSummary.length > 0 && (
            <div className="rounded-xl bg-slate-100/80 dark:bg-black/35 border border-slate-200 dark:border-white/10 p-2.5 space-y-1">
              {craftedDraft.apiData.refinementSummary.slice(0, 3).map((step, i) => (
                <div key={i} className="text-[10px] text-slate-700 dark:text-slate-200 flex items-start gap-1.5">
                  <RefreshCw className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}

          {/* Final Price & Discount Confirmation */}
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[9.5px] text-slate-500 dark:text-slate-400 mb-1">Showroom Price (UGX)</label>
              <input
                type="number"
                min={50000}
                step={50000}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-[#070b18] border border-slate-300 dark:border-white/15 px-2.5 py-1.5 text-xs font-bold text-[#b45309] dark:text-[#f4c84a] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[9.5px] text-slate-500 dark:text-slate-400 mb-1">Discount %</label>
              <input
                type="number"
                min={0}
                max={60}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-[#070b18] border border-slate-300 dark:border-white/15 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handlePublish}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-extrabold shadow-lg hover:brightness-105 flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>
              Publish {nameHint.trim() || craftedDraft.apiData.deviceName} ·{' '}
              {formatUgx(Number(priceInput) || craftedDraft.apiData.estimatedPriceUgx)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
