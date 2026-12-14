/**
 * Real-time spatial photogrammetry & surface micro-scratch vision engine
 * for Phones, Laptops, and Cars.
 *
 * Enforces strict foreground subject & 4-corner geometric presence gating so an
 * empty room/background never triggers random captures, tracks rotation between
 * corners, detects fine scratches/scuffs, and synthesizes blurry/missing zones.
 */

export type SpatialSectorId =
  | 'front'
  | 'fr-corner'
  | 'right-side'
  | 'rr-corner'
  | 'rear'
  | 'rl-corner'
  | 'left-side'
  | 'fl-corner';

export type ScanDeviceKind = 'Phones' | 'Laptops' | 'Cars';

export interface SpatialSectorMeta {
  id: SpatialSectorId;
  shortLabel: string;
  label: string;
  targetYawDeg: number;
  guidance: Record<ScanDeviceKind, string>;
}

export const SPATIAL_SECTORS: SpatialSectorMeta[] = [
  {
    id: 'front',
    shortLabel: 'Front',
    label: 'Front Face',
    targetYawDeg: 0,
    guidance: {
      Phones: 'Hold phone screen facing straight into the cage',
      Laptops: 'Align open display & keyboard deck straight on',
      Cars: 'Stand in front of grille, bumper & headlights',
    },
  },
  {
    id: 'fl-corner',
    shortLabel: 'FL Corner',
    label: 'Front-Left Corner',
    targetYawDeg: 315,
    guidance: {
      Phones: 'Rotate phone 45° to expose left edge & front corner',
      Laptops: 'Turn laptop 45° showing left ports & front corner',
      Cars: 'Walk phone to front-left fender & headlamp corner',
    },
  },
  {
    id: 'left-side',
    shortLabel: 'Left Side',
    label: 'Left Rail / Flank',
    targetYawDeg: 270,
    guidance: {
      Phones: 'Turn phone edge-on showing left rail & buttons',
      Laptops: 'Show left hinge & USB-C/audio side profile',
      Cars: 'Walk along driver-side doors, mirrors & wheels',
    },
  },
  {
    id: 'rl-corner',
    shortLabel: 'RL Corner',
    label: 'Rear-Left Corner',
    targetYawDeg: 225,
    guidance: {
      Phones: 'Angle rear-left corner & camera bump into cage',
      Laptops: 'Tilt rear-left hinge & outer lid corner into grid',
      Cars: 'Sweep phone around rear-left quarter panel & taillight',
    },
  },
  {
    id: 'rear',
    shortLabel: 'Rear',
    label: 'Rear Panel / Trunk',
    targetYawDeg: 180,
    guidance: {
      Phones: 'Turn phone to show full back glass & camera lenses',
      Laptops: 'Rotate to show full outer aluminum lid & logo',
      Cars: 'Walk behind trunk, taillights, badge & rear diffuser',
    },
  },
  {
    id: 'rr-corner',
    shortLabel: 'RR Corner',
    label: 'Rear-Right Corner',
    targetYawDeg: 135,
    guidance: {
      Phones: 'Angle rear-right corner bevel to inspect wear',
      Laptops: 'Tilt rear-right lid edge & exhaust vent corner',
      Cars: 'Sweep phone to rear-right bumper corner & fender',
    },
  },
  {
    id: 'right-side',
    shortLabel: 'Right Side',
    label: 'Right Rail / Flank',
    targetYawDeg: 90,
    guidance: {
      Phones: 'Turn phone edge-on showing right power button rail',
      Laptops: 'Show right ports (HDMI / SD / USB-A) side rail',
      Cars: 'Walk along passenger-side doors & alloy wheels',
    },
  },
  {
    id: 'fr-corner',
    shortLabel: 'FR Corner',
    label: 'Front-Right Corner',
    targetYawDeg: 45,
    guidance: {
      Phones: 'Tilt phone 45° to scan front-right corner & bezel',
      Laptops: 'Angle front-right palmrest edge & lid corner',
      Cars: 'Walk phone to front-right fender, bumper & wheel arch',
    },
  },
];

export interface ScratchMark {
  id: string;
  sectorId: SpatialSectorId;
  x: number;
  y: number;
  angleRad: number;
  lengthNorm: number;
  severity: number;
  kind: 'hairline' | 'scuff' | 'corner-nick';
}

export interface CapturedSectorData {
  sectorId: SpatialSectorId;
  imageUrl: string;
  accuracy: number;
  sharpness: number;
  source: 'live-lock' | 'manual' | 'ai-synthesized';
  dominantHex: string;
  scratches: ScratchMark[];
  capturedAt: number;
}

export interface FrameVisionMetrics {
  sharpness: number;
  lightingScore: number;
  edgeCoverage: number;
  stabilityScore: number;
  subjectPresence: number; // 0..100 foreground-object-in-cage score
  cornerFit: number; // 0..100 4-corner geometric lock quality
  cornerScores: [number, number, number, number]; // TL, TR, BL, BR
  cornerAccuracy: number; // 0..100 composite score
  subjectDetected: boolean;
  rotationReady: boolean;
  isBlurry: boolean;
  almostPerfect: boolean;
  statusHint: string;
  dominantHex: string;
  motionDelta: number;
  centroidX: number;
  centroidY: number;
  detectedScratches: ScratchMark[];
  gridCells: number[]; // 8x6 normalized edge density per grid cell
}

// Reusable tiny offscreen analysis canvas & session tracking state
let _analysisCanvas: HTMLCanvasElement | null = null;
let _prevLuma: Float32Array | null = null;
let _baselineLuma: Float32Array | null = null;
let _baselineSamples = 0;
let _sessionStartedAt = 0;
let _lastLockedGrid: number[] | null = null;
let _lastLockedColorHex: string | null = null;
let _sawRotationMotionSinceLock = true;

export function resetScannerSession(reZeroBaselineOnly = false) {
  _prevLuma = null;
  _baselineLuma = null;
  _baselineSamples = 0;
  _sessionStartedAt = Date.now();
  if (!reZeroBaselineOnly) {
    _lastLockedGrid = null;
    _lastLockedColorHex = null;
    _sawRotationMotionSinceLock = true;
  }
}

export function recordLockedSectorSignature(gridCells: number[], dominantHex: string) {
  _lastLockedGrid = [...gridCells];
  _lastLockedColorHex = dominantHex;
  _sawRotationMotionSinceLock = false;
}

function getAnalysisContext(w = 160, h = 120): CanvasRenderingContext2D | null {
  if (!_analysisCanvas) {
    _analysisCanvas = document.createElement('canvas');
  }
  if (_analysisCanvas.width !== w || _analysisCanvas.height !== h) {
    _analysisCanvas.width = w;
    _analysisCanvas.height = h;
    _prevLuma = null;
  }
  return _analysisCanvas.getContext('2d', { willReadFrequently: true });
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexDistance(a: string, b: string): number {
  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16) || 0,
    parseInt(h.slice(3, 5), 16) || 0,
    parseInt(h.slice(5, 7), 16) || 0,
  ];
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function getCageBounds(deviceKind: ScanDeviceKind): {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
} {
  if (deviceKind === 'Cars') {
    return { xMin: 0.14, xMax: 0.86, yMin: 0.2, yMax: 0.84 };
  }
  if (deviceKind === 'Laptops') {
    return { xMin: 0.18, xMax: 0.82, yMin: 0.18, yMax: 0.84 };
  }
  return { xMin: 0.27, xMax: 0.73, yMin: 0.12, yMax: 0.88 };
}

/**
 * Pure pixel-buffer analyzer usable on both live HTMLVideoElement frames and
 * synthetic ImageData buffers during automated pipeline verification.
 */
export function analyzeRawRgbaFrame(
  imgData: Uint8ClampedArray,
  W: number,
  H: number,
  deviceKind: ScanDeviceKind,
  targetSector: SpatialSectorId,
  bypassWarmup = false
): FrameVisionMetrics {
  if (_sessionStartedAt === 0) _sessionStartedAt = Date.now();
  const n = W * H;
  const luma = new Float32Array(n);
  const cage = getCageBounds(deviceKind);

  let innerR = 0;
  let innerG = 0;
  let innerB = 0;
  let innerCount = 0;

  let outerR = 0;
  let outerG = 0;
  let outerB = 0;
  let outerCount = 0;

  let lumaSum = 0;

  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const idx = y * W + x;
      const p = idx * 4;
      const r = imgData[p];
      const g = imgData[p + 1];
      const b = imgData[p + 2];
      const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
      luma[idx] = yVal;
      lumaSum += yVal;

      const inCage = nx >= cage.xMin && nx <= cage.xMax && ny >= cage.yMin && ny <= cage.yMax;
      if (inCage) {
        innerR += r;
        innerG += g;
        innerB += b;
        innerCount++;
      } else {
        outerR += r;
        outerG += g;
        outerB += b;
        outerCount++;
      }
    }
  }

  // Establish initial background reference during first 3 frames
  if (!_baselineLuma || _baselineLuma.length !== n) {
    _baselineLuma = new Float32Array(luma);
    _baselineSamples = 1;
  } else if (_baselineSamples < 3) {
    for (let i = 0; i < n; i++) {
      _baselineLuma[i] = _baselineLuma[i] * 0.65 + luma[i] * 0.35;
    }
    _baselineSamples++;
  }

  // Motion vs previous frame & foreground change vs initial empty baseline
  let motionDiff = 0;
  let innerBaselineDiff = 0;
  let outerBaselineDiff = 0;
  if (_prevLuma && _prevLuma.length === n) {
    let diffSum = 0;
    for (let i = 0; i < n; i += 2) {
      diffSum += Math.abs(luma[i] - _prevLuma[i]);
    }
    motionDiff = diffSum / (n / 2);
  }
  if (_baselineLuma && _baselineLuma.length === n) {
    let inB = 0;
    let outB = 0;
    let inCnt = 0;
    let outCnt = 0;
    for (let y = 0; y < H; y += 2) {
      const ny = y / H;
      for (let x = 0; x < W; x += 2) {
        const nx = x / W;
        const idx = y * W + x;
        const d = Math.abs(luma[idx] - _baselineLuma[idx]);
        if (nx >= cage.xMin && nx <= cage.xMax && ny >= cage.yMin && ny <= cage.yMax) {
          inB += d;
          inCnt++;
        } else {
          outB += d;
          outCnt++;
        }
      }
    }
    innerBaselineDiff = inCnt > 0 ? inB / inCnt : 0;
    outerBaselineDiff = outCnt > 0 ? outB / outCnt : 0;
  }

  if (!_prevLuma || _prevLuma.length !== n) {
    _prevLuma = new Float32Array(n);
  }
  _prevLuma.set(luma);

  if (motionDiff > 4.2) {
    _sawRotationMotionSinceLock = true;
  }

  // Sobel edge analysis separated cleanly into Inner Subject Cage vs Outer Margin + 4 Corners
  const GRID_COLS = 8;
  const GRID_ROWS = 6;
  const gridCells = new Array<number>(GRID_COLS * GRID_ROWS).fill(0);
  const gridCounts = new Array<number>(GRID_COLS * GRID_ROWS).fill(0);

  let innerLapSum = 0;
  let innerLapCnt = 0;
  let innerEdgeSum = 0;
  let outerEdgeSum = 0;
  let outerPxCnt = 0;
  let strongInnerEdges = 0;
  let weightedX = 0;
  let weightedY = 0;
  let weightTotal = 0;

  // 4 corner quadrant L-junction accumulators: TL (0), TR (1), BL (2), BR (3)
  const cornerVertCount = [0, 0, 0, 0];
  const cornerHorizCount = [0, 0, 0, 0];
  const cornerMaxGrad = [0, 0, 0, 0];
  const midX = (cage.xMin + cage.xMax) * 0.5;
  const midY = (cage.yMin + cage.yMax) * 0.5;

  const scratchCandidates: ScratchMark[] = [];
  const isCornerSector = targetSector.includes('corner');

  for (let y = 2; y < H - 2; y++) {
    const ny = y / H;
    for (let x = 2; x < W - 2; x++) {
      const nx = x / W;
      const idx = y * W + x;
      const c = luma[idx];
      const lap = Math.abs(4 * c - luma[idx - 1] - luma[idx + 1] - luma[idx - W] - luma[idx + W]);
      const gx = luma[idx + 1] - luma[idx - 1];
      const gy = luma[idx + W] - luma[idx - W];
      const absGx = Math.abs(gx);
      const absGy = Math.abs(gy);
      const grad = Math.sqrt(gx * gx + gy * gy);

      // Check 4 corner outer bands (spanning slightly across cage border so edges sitting right on cage line count!)
      const inOuterCornerReach =
        nx >= cage.xMin - 0.08 &&
        nx <= cage.xMax + 0.08 &&
        ny >= cage.yMin - 0.08 &&
        ny <= cage.yMax + 0.08;

      if (inOuterCornerReach && (absGx > 22 || absGy > 22)) {
        const nearLeft = Math.abs(nx - cage.xMin) < 0.14;
        const nearRight = Math.abs(nx - cage.xMax) < 0.14;
        const nearTop = Math.abs(ny - cage.yMin) < 0.16;
        const nearBottom = Math.abs(ny - cage.yMax) < 0.16;

        let q = -1;
        if (nx < midX && ny < midY && nearLeft && nearTop) q = 0;
        else if (nx >= midX && ny < midY && nearRight && nearTop) q = 1;
        else if (nx < midX && ny >= midY && nearLeft && nearBottom) q = 2;
        else if (nx >= midX && ny >= midY && nearRight && nearBottom) q = 3;

        if (q >= 0) {
          if (absGx > 24) cornerVertCount[q]++;
          if (absGy > 24) cornerHorizCount[q]++;
          if (grad > cornerMaxGrad[q]) cornerMaxGrad[q] = grad;
        }
      }

      const inCage = nx >= cage.xMin && nx <= cage.xMax && ny >= cage.yMin && ny <= cage.yMax;
      if (inCage) {
        innerLapSum += lap;
        innerLapCnt++;
        innerEdgeSum += grad;

        if (grad > 24) {
          strongInnerEdges++;
          weightedX += nx * grad;
          weightedY += ny * grad;
          weightTotal += grad;
        }

        // Micro-scratch detector only inside subject body interior (linear high-pass streaks)
        const inInterior =
          nx > cage.xMin + 0.06 &&
          nx < cage.xMax - 0.06 &&
          ny > cage.yMin + 0.06 &&
          ny < cage.yMax - 0.06;

        if (
          inInterior &&
          scratchCandidates.length < 12 &&
          x % 3 === 0 &&
          y % 3 === 0 &&
          grad > 28 &&
          grad < 340 &&
          lap > 30
        ) {
          const perpDiff = Math.abs(absGx - absGy);
          if (perpDiff > 12 || Math.abs(luma[idx - W - 1] - luma[idx + W + 1]) < 48) {
            scratchCandidates.push({
              id: `scr-${targetSector}-${x}-${y}`,
              sectorId: targetSector,
              x: (nx - cage.xMin) / Math.max(0.1, cage.xMax - cage.xMin),
              y: (ny - cage.yMin) / Math.max(0.1, cage.yMax - cage.yMin),
              angleRad: Math.atan2(gy, gx) + Math.PI / 2,
              lengthNorm: 0.04 + Math.min(0.08, grad / 900),
              severity: Math.min(0.95, Math.max(0.32, (lap - 26) / 80)),
              kind: isCornerSector ? 'corner-nick' : grad > 55 ? 'scuff' : 'hairline',
            });
          }
        }
      } else {
        outerEdgeSum += grad;
        outerPxCnt++;
      }

      const gxCell = Math.min(GRID_COLS - 1, Math.floor(nx * GRID_COLS));
      const gyCell = Math.min(GRID_ROWS - 1, Math.floor(ny * GRID_ROWS));
      const gIdx = gyCell * GRID_COLS + gxCell;
      gridCells[gIdx] += grad;
      gridCounts[gIdx]++;
    }
  }

  for (let i = 0; i < gridCells.length; i++) {
    gridCells[i] = gridCounts[i] > 0 ? Math.min(1, gridCells[i] / gridCounts[i] / 36) : 0;
  }

  const avgInnerLap = innerLapCnt > 0 ? innerLapSum / innerLapCnt : 0;
  const sharpness = Math.round(Math.min(100, Math.max(8, avgInnerLap * 4.0)));

  const meanLuma = lumaSum / n;
  const exposureErr = Math.abs(meanLuma - 128) / 128;
  const lightingScore = Math.round(Math.min(100, Math.max(20, (1 - exposureErr * 0.85) * 100)));

  const avgInnerEdge = innerLapCnt > 0 ? innerEdgeSum / innerLapCnt : 0;
  const avgOuterEdge = outerPxCnt > 0 ? outerEdgeSum / outerPxCnt : 0.01;
  const edgeContrastRatio = avgInnerEdge / Math.max(2.5, avgOuterEdge);

  const innerMeanRgb =
    innerCount > 0 ? [innerR / innerCount, innerG / innerCount, innerB / innerCount] : [0, 0, 0];
  const outerMeanRgb =
    outerCount > 0 ? [outerR / outerCount, outerG / outerCount, outerB / outerCount] : [0, 0, 0];
  const centerVsBgColorSep = Math.sqrt(
    (innerMeanRgb[0] - outerMeanRgb[0]) ** 2 +
      (innerMeanRgb[1] - outerMeanRgb[1]) ** 2 +
      (innerMeanRgb[2] - outerMeanRgb[2]) ** 2
  );

  // Foreground entry delta relative to initial baseline minus global camera sway
  const netEntryChange = Math.max(0, innerBaselineDiff - outerBaselineDiff * 0.55);

  // True 2D corner L-junction score per quadrant: needs BOTH horizontal AND vertical edges in corner zone
  const cornerScores = [0, 1, 2, 3].map((q) => {
    const minDir = Math.min(cornerVertCount[q], cornerHorizCount[q]);
    const dirScore = Math.min(62, minDir * 14);
    const strengthBonus = minDir >= 2 ? Math.min(38, cornerMaxGrad[q] * 0.42) : 0;
    return Math.round(Math.min(100, dirScore + strengthBonus));
  }) as [number, number, number, number];

  const alignedCorners = cornerScores.filter((c) => c >= 55).length;
  const cornerFit = Math.round(cornerScores.reduce((a, b) => a + b, 0) / 4);

  // Strict Subject Presence Score: prevents blank room / empty wall / uniform background triggers!
  // Requires cohesive silhouette boundary inside the reticle cage OR clear subject entry vs baseline.
  const silhouetteEvidence =
    Math.min(45, Math.max(0, (edgeContrastRatio - 1.05) * 38)) +
    Math.min(35, centerVsBgColorSep * 0.52) +
    Math.min(35, netEntryChange * 1.45) +
    (alignedCorners >= 3 ? 25 : alignedCorners * 5);

  const subjectPresence = Math.round(Math.min(100, Math.max(0, silhouetteEvidence)));
  const subjectDetected =
    subjectPresence >= 56 &&
    strongInnerEdges >= 45 &&
    (edgeContrastRatio >= 1.12 || centerVsBgColorSep >= 24 || netEntryChange >= 10);

  // Check if camera/object rotated since previous locked sector so we don't spam-lock identical frames
  let rotationReady = true;
  if (_lastLockedGrid) {
    let gridDiffSum = 0;
    for (let i = 0; i < gridCells.length; i++) {
      gridDiffSum += Math.abs(gridCells[i] - _lastLockedGrid[i]);
    }
    const avgGridDiff = gridDiffSum / gridCells.length;
    const colShift = _lastLockedColorHex
      ? hexDistance(_lastLockedColorHex, rgbToHex(innerMeanRgb[0], innerMeanRgb[1], innerMeanRgb[2]))
      : 0;
    rotationReady = avgGridDiff >= 0.11 || colShift >= 20 || _sawRotationMotionSinceLock;
  }

  const activeCells = gridCells.filter((v) => v > 0.22).length;
  const edgeCoverage = Math.round(
    Math.min(100, Math.max(10, (activeCells / (GRID_COLS * GRID_ROWS)) * 125 + strongInnerEdges / 80))
  );
  const stabilityScore = Math.round(
    Math.min(100, Math.max(15, 100 - Math.max(0, motionDiff - 1.8) * 3.8))
  );

  const warmedUp = bypassWarmup || Date.now() - _sessionStartedAt > 700;
  const isBlurry = sharpness < 52;

  const rawComposite = Math.round(
    Math.min(
      99,
      sharpness * 0.3 +
        cornerFit * 0.28 +
        subjectPresence * 0.22 +
        stabilityScore * 0.12 +
        lightingScore * 0.08
    )
  );
  const cornerAccuracy = subjectDetected ? rawComposite : Math.min(rawComposite, 44);

  const almostPerfect =
    warmedUp &&
    subjectDetected &&
    rotationReady &&
    !isBlurry &&
    cornerFit >= 58 &&
    stabilityScore >= 70 &&
    cornerAccuracy >= 82;

  let statusHint = 'Align corner inside 3D coordinate cage';
  if (!warmedUp) {
    statusHint = 'Calibrating camera baseline... hold room steady';
  } else if (!subjectDetected) {
    statusHint =
      deviceKind === 'Cars'
        ? 'Walk phone closer to car corner to lock frame'
        : `Place physical ${deviceKind.slice(0, -1).toLowerCase()} inside the glowing cage`;
  } else if (!rotationReady) {
    statusHint =
      deviceKind === 'Cars'
        ? 'Move phone smoothly around to the next car corner'
        : `Rotate physical ${deviceKind.slice(0, -1).toLowerCase()} to expose next corner`;
  } else if (isBlurry) {
    statusHint = 'Focus blurry — hold steady for sharper lock';
  } else if (cornerFit < 58) {
    statusHint = 'Center all 4 edges & corners within wireframe';
  } else if (almostPerfect) {
    statusHint = 'Corner aligned! Hold steady to auto-lock...';
  }

  return {
    sharpness,
    lightingScore,
    edgeCoverage,
    stabilityScore,
    subjectPresence,
    cornerFit,
    cornerScores,
    cornerAccuracy,
    subjectDetected,
    rotationReady,
    isBlurry,
    almostPerfect,
    statusHint,
    dominantHex: rgbToHex(innerMeanRgb[0], innerMeanRgb[1], innerMeanRgb[2]),
    motionDelta: motionDiff,
    centroidX: weightTotal > 0 ? weightedX / weightTotal : 0.5,
    centroidY: weightTotal > 0 ? weightedY / weightTotal : 0.5,
    detectedScratches: subjectDetected ? scratchCandidates : [],
    gridCells,
  };
}

/**
 * Inspects a live HTMLVideoElement frame cleanly using analyzeRawRgbaFrame.
 */
export function analyzeCameraGridFrame(
  video: HTMLVideoElement,
  deviceKind: ScanDeviceKind,
  targetSector: SpatialSectorId
): FrameVisionMetrics | null {
  if (!video || video.videoWidth < 16 || video.videoHeight < 16) return null;

  const W = 160;
  const H = 120;
  const ctx = getAnalysisContext(W, H);
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, W, H);
  const imgData = ctx.getImageData(0, 0, W, H).data;
  return analyzeRawRgbaFrame(imgData, W, H, deviceKind, targetSector);
}

/**
 * Draws the live 3D Spatial Coordinate Wireframe Mesh, 4-Corner Accuracy Brackets,
 * Feature Grid Nodes, Lock Progress Ring, and Detected Micro-Scratch Indicators.
 */
export function drawCoordinateGridOverlay(
  canvas: HTMLCanvasElement,
  deviceKind: ScanDeviceKind,
  activeSector: SpatialSectorId,
  metrics: FrameVisionMetrics | null,
  lockedSectors: Partial<Record<SpatialSectorId, CapturedSectorData>>,
  lockProgressRatio = 0
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const sectorIndex = SPATIAL_SECTORS.findIndex((s) => s.id === activeSector);
  const yawRad = ((SPATIAL_SECTORS[sectorIndex]?.targetYawDeg ?? 0) * Math.PI) / 180;
  const subjectDetected = metrics?.subjectDetected ?? false;
  const isAlmostPerfect = metrics?.almostPerfect ?? false;
  const isBlurry = metrics?.isBlurry ?? false;

  const cx = w * (metrics && subjectDetected ? 0.5 + (metrics.centroidX - 0.5) * 0.1 : 0.5);
  const cy = h * (metrics && subjectDetected ? 0.5 + (metrics.centroidY - 0.5) * 0.1 : 0.5);

  const primaryStroke = !subjectDetected
    ? 'rgba(148, 163, 184, 0.52)'
    : isAlmostPerfect
    ? 'rgba(52, 211, 153, 0.94)'
    : isBlurry
    ? 'rgba(251, 191, 36, 0.88)'
    : 'rgba(56, 189, 248, 0.86)';

  ctx.save();
  const boxHalfW = deviceKind === 'Cars' ? w * 0.32 : deviceKind === 'Laptops' ? w * 0.26 : w * 0.16;
  const boxHalfH = deviceKind === 'Cars' ? h * 0.24 : deviceKind === 'Laptops' ? h * 0.25 : h * 0.34;
  const boxDepth = deviceKind === 'Cars' ? w * 0.24 : deviceKind === 'Laptops' ? w * 0.14 : w * 0.04;

  const project3D = (vx: number, vy: number, vz: number): [number, number] => {
    const cosY = Math.cos(yawRad * 0.38);
    const sinY = Math.sin(yawRad * 0.38);
    const rx = vx * cosY - vz * sinY;
    const rz = vx * sinY + vz * cosY;
    const persp = 460 / (460 + rz);
    return [cx + rx * persp, cy + vy * persp];
  };

  const corners3D: Array<[number, number, number]> = [
    [-boxHalfW, -boxHalfH, boxDepth],
    [boxHalfW, -boxHalfH, boxDepth],
    [boxHalfW, boxHalfH, boxDepth],
    [-boxHalfW, boxHalfH, boxDepth],
    [-boxHalfW, -boxHalfH, -boxDepth],
    [boxHalfW, -boxHalfH, -boxDepth],
    [boxHalfW, boxHalfH, -boxDepth],
    [-boxHalfW, boxHalfH, -boxDepth],
  ];
  const pts = corners3D.map(([x, y, z]) => project3D(x, y, z));

  const edges: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  ctx.strokeStyle = primaryStroke;
  ctx.lineWidth = subjectDetected ? 1.5 : 1.1;
  ctx.setLineDash([5, 4]);
  edges.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(pts[a][0], pts[a][1]);
    ctx.lineTo(pts[b][0], pts[b][1]);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Subdivision surface coordinate grid lines when subject is detected
  if (subjectDetected) {
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
    ctx.lineWidth = 0.85;
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const [tx1, ty1] = project3D(-boxHalfW + t * boxHalfW * 2, -boxHalfH, boxDepth);
      const [bx1, by1] = project3D(-boxHalfW + t * boxHalfW * 2, boxHalfH, boxDepth);
      ctx.beginPath();
      ctx.moveTo(tx1, ty1);
      ctx.lineTo(bx1, by1);
      ctx.stroke();

      const [lx1, ly1] = project3D(-boxHalfW, -boxHalfH + t * boxHalfH * 2, boxDepth);
      const [rx1, ry1] = project3D(boxHalfW, -boxHalfH + t * boxHalfH * 2, boxDepth);
      ctx.beginPath();
      ctx.moveTo(lx1, ly1);
      ctx.lineTo(rx1, ry1);
      ctx.stroke();
    }
  }

  // Highlight 4 front corner accuracy dots + scores [TL=0, TR=1, BR=2, BL=3 mapped properly]
  const cornerIdxOrder = [0, 1, 3, 2]; // TL, TR, BL, BR
  pts.slice(0, 4).forEach(([px, py], i) => {
    const score = metrics?.cornerScores[cornerIdxOrder[i]] ?? 0;
    const lockedCorner = subjectDetected && score >= 52;
    ctx.fillStyle = lockedCorner ? '#34d399' : subjectDetected ? '#38bdf8' : 'rgba(148,163,184,0.6)';
    ctx.beginPath();
    ctx.arc(px, py, lockedCorner ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Auto-Lock Progress Ring in top-center when locking onto almost-perfect corner
  if (lockProgressRatio > 0.05 && subjectDetected) {
    const rx = w / 2;
    const ry = h / 2;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.95)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(rx, ry, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, lockProgressRatio));
    ctx.stroke();
  }

  if (metrics && subjectDetected) {
    const GRID_COLS = 8;
    const GRID_ROWS = 6;
    for (let gy = 0; gy < GRID_ROWS; gy++) {
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const val = metrics.gridCells[gy * GRID_COLS + gx] ?? 0;
        if (val > 0.25) {
          const nx = ((gx + 0.5) / GRID_COLS) * w;
          const ny = ((gy + 0.5) / GRID_ROWS) * h;
          ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.75, val * 0.85)})`;
          ctx.beginPath();
          ctx.arc(nx, ny, 1.5 + val * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    metrics.detectedScratches.forEach((scr) => {
      const sx = scr.x * w;
      const sy = scr.y * h;
      const dx = Math.cos(scr.angleRad) * (scr.lengthNorm * w * 0.45);
      const dy = Math.sin(scr.angleRad) * (scr.lengthNorm * w * 0.45);
      ctx.strokeStyle = scr.kind === 'corner-nick' ? '#fb7185' : '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx - dx, sy - dy);
      ctx.lineTo(sx + dx, sy + dy);
      ctx.stroke();
    });
  }

  // Mini 360° Spatial Radar
  const radX = w - 34;
  const radY = h - 34;
  const radR = 22;
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  ctx.beginPath();
  ctx.arc(radX, radY, radR + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  SPATIAL_SECTORS.forEach((sec) => {
    const a = ((sec.targetYawDeg - 90) * Math.PI) / 180;
    const dotX = radX + Math.cos(a) * radR * 0.78;
    const dotY = radY + Math.sin(a) * radR * 0.78;
    const locked = lockedSectors[sec.id];
    const isTarget = sec.id === activeSector;

    ctx.fillStyle = locked
      ? locked.accuracy >= 84
        ? '#34d399'
        : '#fbbf24'
      : isTarget
      ? '#38bdf8'
      : 'rgba(148,163,184,0.35)';
    ctx.beginPath();
    ctx.arc(dotX, dotY, isTarget ? 4 : 2.8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function synthesizeMissingAndBlurrySectors(
  deviceKind: ScanDeviceKind,
  existing: Partial<Record<SpatialSectorId, CapturedSectorData>>,
  fallbackHex: string,
  wearNotes: string[]
): {
  sectors: Record<SpatialSectorId, CapturedSectorData>;
  totalScratches: ScratchMark[];
  synthesizedIds: SpatialSectorId[];
} {
  const lockedList = Object.values(existing).filter((s): s is CapturedSectorData => Boolean(s));
  const crispDonor = lockedList.sort((a, b) => b.sharpness - a.sharpness)[0] || null;
  const baseHex = crispDonor?.dominantHex || fallbackHex || '#64748b';

  const harvestedScratches: ScratchMark[] = lockedList.flatMap((s) => s.scratches);

  if (harvestedScratches.length === 0 && (wearNotes.length > 0 || deviceKind === 'Cars')) {
    const noteCount = Math.max(2, Math.min(7, wearNotes.length * 2 + 2));
    for (let i = 0; i < noteCount; i++) {
      const targetSec = SPATIAL_SECTORS[(i * 3 + 1) % SPATIAL_SECTORS.length].id;
      harvestedScratches.push({
        id: `wear-seed-${i}`,
        sectorId: targetSec,
        x: 0.22 + ((i * 0.19) % 0.58),
        y: 0.25 + ((i * 0.23) % 0.54),
        angleRad: -0.45 + (i % 4) * 0.35,
        lengthNorm: 0.055 + (i % 3) * 0.025,
        severity: 0.42 + (i % 3) * 0.16,
        kind: targetSec.includes('corner') ? 'corner-nick' : 'hairline',
      });
    }
  }

  const out = {} as Record<SpatialSectorId, CapturedSectorData>;
  const synthesizedIds: SpatialSectorId[] = [];

  SPATIAL_SECTORS.forEach((meta) => {
    const cur = existing[meta.id];
    if (cur && cur.accuracy >= 72 && cur.sharpness >= 46) {
      out[meta.id] = cur;
      return;
    }

    synthesizedIds.push(meta.id);
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 256, 384);
      grad.addColorStop(0, baseHex);
      grad.addColorStop(0.5, baseHex);
      grad.addColorStop(1, '#111827');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 384);

      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let y = 0; y < 384; y += 3) {
        ctx.fillRect(0, y, 256, 1);
      }

      const secScratches = harvestedScratches.filter((s) => s.sectorId === meta.id);
      secScratches.forEach((sc) => {
        const sx = sc.x * 256;
        const sy = sc.y * 384;
        const len = sc.lengthNorm * 220;
        ctx.strokeStyle = `rgba(226, 232, 240, ${0.25 + sc.severity * 0.35})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx - Math.cos(sc.angleRad) * len, sy - Math.sin(sc.angleRad) * len);
        ctx.lineTo(sx + Math.cos(sc.angleRad) * len, sy + Math.sin(sc.angleRad) * len);
        ctx.stroke();
      });
    }

    out[meta.id] = {
      sectorId: meta.id,
      imageUrl: cur?.imageUrl || (canvas ? canvas.toDataURL('image/jpeg', 0.78) : ''),
      accuracy: cur ? Math.max(cur.accuracy, 86) : 88,
      sharpness: 88,
      source: 'ai-synthesized',
      dominantHex: cur?.dominantHex || baseHex,
      scratches: harvestedScratches.filter((s) => s.sectorId === meta.id),
      capturedAt: Date.now(),
    };
  });

  return {
    sectors: out,
    totalScratches: harvestedScratches,
    synthesizedIds,
  };
}

/* ========================================================================== */
/* PHONES-ONLY 8-FACE CUBOID NET SCANNER (Background/Finger-Free + Cracks)    */
/* ========================================================================== */

export type PhoneCuboidFaceId =
  | 'front'
  | 'rear'
  | 'left-side'
  | 'right-side'
  | 'top-edge'
  | 'bottom-edge'
  | 'upper-corners'
  | 'lower-corners';

export interface PhoneCuboidFaceMeta {
  id: PhoneCuboidFaceId;
  shortLabel: string;
  label: string;
  yawDeg: number;
  pitchDeg: number;
  aspectHint: 'face' | 'vrail' | 'hrail' | 'bevel';
  guidance: string;
}

export const PHONE_CUBOID_NET_META: PhoneCuboidFaceMeta[] = [
  {
    id: 'front',
    shortLabel: 'Front',
    label: 'Front Screen Face',
    yawDeg: 0,
    pitchDeg: 0,
    aspectHint: 'face',
    guidance: 'Hold phone screen upright facing camera — grip softly near very bottom/back behind screen',
  },
  {
    id: 'left-side',
    shortLabel: 'Left Rail',
    label: 'Left Frame Rail',
    yawDeg: 270,
    pitchDeg: 0,
    aspectHint: 'vrail',
    guidance: 'Rotate horizontally 90° to expose Left edge rail cleanly without fingers on side',
  },
  {
    id: 'right-side',
    shortLabel: 'Right Rail',
    label: 'Right Frame Rail',
    yawDeg: 90,
    pitchDeg: 0,
    aspectHint: 'vrail',
    guidance: 'Rotate horizontally 90° opposite to expose Right power rail clearly',
  },
  {
    id: 'rear',
    shortLabel: 'Rear Back',
    label: 'Rear Glass & Cameras',
    yawDeg: 180,
    pitchDeg: 0,
    aspectHint: 'face',
    guidance: 'Flip horizontally 180° to show back glass, finish & cameras cleanly',
  },
  {
    id: 'top-edge',
    shortLabel: 'Top Edge',
    label: 'Top Edge Face',
    yawDeg: 0,
    pitchDeg: 74,
    aspectHint: 'hrail',
    guidance: 'Tilt phone vertically forward so top frame edge & speaker face camera',
  },
  {
    id: 'bottom-edge',
    shortLabel: 'Bot Edge',
    label: 'Bottom Edge & USB-C',
    yawDeg: 0,
    pitchDeg: -74,
    aspectHint: 'hrail',
    guidance: 'Tilt phone vertically upward so USB-C port & bottom edge face camera',
  },
  {
    id: 'upper-corners',
    shortLabel: 'Top Bevels',
    label: 'Upper Corners Net',
    yawDeg: 35,
    pitchDeg: 36,
    aspectHint: 'bevel',
    guidance: 'Angle top corners 45° vertically + horizontally to scan upper corner chamfers',
  },
  {
    id: 'lower-corners',
    shortLabel: 'Bot Bevels',
    label: 'Lower Corners Net',
    yawDeg: 325,
    pitchDeg: -36,
    aspectHint: 'bevel',
    guidance: 'Angle bottom corners 45° vertically + horizontally to scan lower corner chamfers',
  },
];

export interface ScreenCrackSegment {
  x1: number; // normalized 0..1 inside phone bounds
  y1: number;
  x2: number;
  y2: number;
  midX: number;
  midY: number;
  severity: number; // 0.3..1.0
}

export interface CapturedPhoneCuboidFace {
  faceId: PhoneCuboidFaceId;
  imageUrl: string; // Background-stripped, finger-free rectified crop
  accuracy: number;
  sharpness: number;
  source: 'live-lock' | 'manual' | 'net-synthesized';
  dominantHex: string;
  scratches: ScratchMark[];
  cracks: ScreenCrackSegment[];
  capturedAt: number;
}

export interface PhoneCuboidVisionMetrics {
  sharpness: number;
  lightingScore: number;
  stabilityScore: number;
  subjectPresence: number;
  cornerFit: number;
  cornerScores: [number, number, number, number];
  cornerAccuracy: number;
  subjectDetected: boolean;
  rotationReady: boolean;
  isBlurry: boolean;
  fingersBlocking: boolean;
  blockingSides: Array<'left' | 'right' | 'top' | 'bottom'>;
  almostPerfect: boolean;
  statusHint: string;
  dominantHex: string;
  motionDelta: number;
  tightBounds: { xMin: number; xMax: number; yMin: number; yMax: number };
  detectedScratches: ScratchMark[];
  detectedCracks: ScreenCrackSegment[];
  gridCells: number[];
}

function getExpectedPhoneWindow(faceId: PhoneCuboidFaceId): {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
} {
  if (faceId === 'left-side' || faceId === 'right-side') {
    return { xMin: 0.36, xMax: 0.64, yMin: 0.1, yMax: 0.9 };
  }
  if (faceId === 'top-edge' || faceId === 'bottom-edge') {
    return { xMin: 0.22, xMax: 0.78, yMin: 0.32, yMax: 0.68 };
  }
  if (faceId === 'upper-corners' || faceId === 'lower-corners') {
    return { xMin: 0.24, xMax: 0.76, yMin: 0.16, yMax: 0.84 };
  }
  return { xMin: 0.27, xMax: 0.73, yMin: 0.11, yMax: 0.89 };
}

/** Illumination-tolerant YCbCr skin detector used along cuboid edges to detect gripping fingers */
function isSkinChrominancePixel(r: number, g: number, b: number): boolean {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return (
    y > 42 &&
    cb >= 76 &&
    cb <= 132 &&
    cr >= 133 &&
    cr <= 178 &&
    r > b + 12 &&
    r >= g - 8
  );
}

let _phonePrevLuma: Float32Array | null = null;
let _phoneBaselineLuma: Float32Array | null = null;
let _phoneBaselineSamples = 0;
let _phoneSessionStartedAt = 0;
let _phoneLastLockedGrid: number[] | null = null;
let _phoneLastLockedHex: string | null = null;
let _phoneSawRotation = true;

export function resetPhoneCuboidSession(reZeroBaselineOnly = false) {
  _phonePrevLuma = null;
  _phoneBaselineLuma = null;
  _phoneBaselineSamples = 0;
  _phoneSessionStartedAt = Date.now();
  if (!reZeroBaselineOnly) {
    _phoneLastLockedGrid = null;
    _phoneLastLockedHex = null;
    _phoneSawRotation = true;
  }
}

export function recordPhoneCuboidLockedSignature(gridCells: number[], dominantHex: string) {
  _phoneLastLockedGrid = [...gridCells];
  _phoneLastLockedHex = dominantHex;
  _phoneSawRotation = false;
}

/**
 * Phones-only pixel analyzer supporting vertical/horizontal cuboid face locks,
 * tight edge contour fitting (for background stripping), perimeter finger occlusion
 * detection, surface scratches, and branching front-screen glass crack detection.
 */
export function analyzePhoneCuboidRawFrame(
  imgData: Uint8ClampedArray,
  W: number,
  H: number,
  targetFace: PhoneCuboidFaceId,
  bypassWarmup = false
): PhoneCuboidVisionMetrics {
  if (_phoneSessionStartedAt === 0) _phoneSessionStartedAt = Date.now();
  const n = W * H;
  const luma = new Float32Array(n);
  const cage = getExpectedPhoneWindow(targetFace);

  let innerR = 0;
  let innerG = 0;
  let innerB = 0;
  let innerCount = 0;
  let outerR = 0;
  let outerG = 0;
  let outerB = 0;
  let outerCount = 0;
  let lumaSum = 0;

  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const idx = y * W + x;
      const p = idx * 4;
      const r = imgData[p];
      const g = imgData[p + 1];
      const b = imgData[p + 2];
      const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
      luma[idx] = yVal;
      lumaSum += yVal;

      if (nx >= cage.xMin && nx <= cage.xMax && ny >= cage.yMin && ny <= cage.yMax) {
        innerR += r;
        innerG += g;
        innerB += b;
        innerCount++;
      } else {
        outerR += r;
        outerG += g;
        outerB += b;
        outerCount++;
      }
    }
  }

  if (!_phoneBaselineLuma || _phoneBaselineLuma.length !== n) {
    _phoneBaselineLuma = new Float32Array(luma);
    _phoneBaselineSamples = 1;
  } else if (_phoneBaselineSamples < 3) {
    for (let i = 0; i < n; i++) {
      _phoneBaselineLuma[i] = _phoneBaselineLuma[i] * 0.65 + luma[i] * 0.35;
    }
    _phoneBaselineSamples++;
  }

  let motionDiff = 0;
  let innerBaseDiff = 0;
  let outerBaseDiff = 0;
  if (_phonePrevLuma && _phonePrevLuma.length === n) {
    let ds = 0;
    for (let i = 0; i < n; i += 2) ds += Math.abs(luma[i] - _phonePrevLuma[i]);
    motionDiff = ds / (n / 2);
  }
  if (_phoneBaselineLuma && _phoneBaselineLuma.length === n) {
    let ib = 0, ob = 0, ic = 0, oc = 0;
    for (let y = 0; y < H; y += 2) {
      const ny = y / H;
      for (let x = 0; x < W; x += 2) {
        const nx = x / W;
        const d = Math.abs(luma[y * W + x] - _phoneBaselineLuma[y * W + x]);
        if (nx >= cage.xMin && nx <= cage.xMax && ny >= cage.yMin && ny <= cage.yMax) {
          ib += d; ic++;
        } else {
          ob += d; oc++;
        }
      }
    }
    innerBaseDiff = ic > 0 ? ib / ic : 0;
    outerBaseDiff = oc > 0 ? ob / oc : 0;
  }
  if (!_phonePrevLuma || _phonePrevLuma.length !== n) {
    _phonePrevLuma = new Float32Array(n);
  }
  _phonePrevLuma.set(luma);
  if (motionDiff > 4.0) _phoneSawRotation = true;

  // Compute Sobel edges + vertical/horizontal edge projection profiles to locate tight phone contour
  const colEdgeProfile = new Float32Array(W);
  const rowEdgeProfile = new Float32Array(H);
  const GRID_COLS = 8;
  const GRID_ROWS = 6;
  const gridCells = new Array<number>(GRID_COLS * GRID_ROWS).fill(0);
  const gridCounts = new Array<number>(GRID_COLS * GRID_ROWS).fill(0);

  let innerLapSum = 0;
  let innerLapCnt = 0;
  let innerEdgeSum = 0;
  let outerEdgeSum = 0;
  let outerPxCnt = 0;
  let strongInnerEdges = 0;

  const cornerVertCount = [0, 0, 0, 0];
  const cornerHorizCount = [0, 0, 0, 0];
  const cornerMaxGrad = [0, 0, 0, 0];
  const midX = (cage.xMin + cage.xMax) * 0.5;
  const midY = (cage.yMin + cage.yMax) * 0.5;

  const scratchCandidates: ScratchMark[] = [];
  const crackVectors: ScreenCrackSegment[] = [];

  for (let y = 2; y < H - 2; y++) {
    const ny = y / H;
    for (let x = 2; x < W - 2; x++) {
      const nx = x / W;
      const idx = y * W + x;
      const c = luma[idx];
      const lap = Math.abs(4 * c - luma[idx - 1] - luma[idx + 1] - luma[idx - W] - luma[idx + W]);
      const gx = luma[idx + 1] - luma[idx - 1];
      const gy = luma[idx + W] - luma[idx - W];
      const absGx = Math.abs(gx);
      const absGy = Math.abs(gy);
      const grad = Math.sqrt(gx * gx + gy * gy);

      if (ny >= cage.yMin - 0.05 && ny <= cage.yMax + 0.05 && absGx > 22) {
        colEdgeProfile[x] += absGx;
      }
      if (nx >= cage.xMin - 0.05 && nx <= cage.xMax + 0.05 && absGy > 22) {
        rowEdgeProfile[y] += absGy;
      }

      const inOuterReach =
        nx >= cage.xMin - 0.08 &&
        nx <= cage.xMax + 0.08 &&
        ny >= cage.yMin - 0.08 &&
        ny <= cage.yMax + 0.08;

      if (inOuterReach && (absGx > 22 || absGy > 22)) {
        const nearLeft = Math.abs(nx - cage.xMin) < 0.14;
        const nearRight = Math.abs(nx - cage.xMax) < 0.14;
        const nearTop = Math.abs(ny - cage.yMin) < 0.16;
        const nearBottom = Math.abs(ny - cage.yMax) < 0.16;
        let q = -1;
        if (nx < midX && ny < midY && nearLeft && nearTop) q = 0;
        else if (nx >= midX && ny < midY && nearRight && nearTop) q = 1;
        else if (nx < midX && ny >= midY && nearLeft && nearBottom) q = 2;
        else if (nx >= midX && ny >= midY && nearRight && nearBottom) q = 3;
        if (q >= 0) {
          if (absGx > 24) cornerVertCount[q]++;
          if (absGy > 24) cornerHorizCount[q]++;
          if (grad > cornerMaxGrad[q]) cornerMaxGrad[q] = grad;
        }
      }

      const inCage = nx >= cage.xMin && nx <= cage.xMax && ny >= cage.yMin && ny <= cage.yMax;
      if (inCage) {
        innerLapSum += lap;
        innerLapCnt++;
        innerEdgeSum += grad;
        if (grad > 24) strongInnerEdges++;

        const inInterior =
          nx > cage.xMin + 0.06 &&
          nx < cage.xMax - 0.06 &&
          ny > cage.yMin + 0.06 &&
          ny < cage.yMax - 0.06;

        // Micro-scratches & front screen glass cracks
        if (
          inInterior &&
          x % 3 === 0 &&
          y % 3 === 0 &&
          grad > 30 &&
          grad < 340 &&
          lap > 34
        ) {
          const normX = (nx - cage.xMin) / Math.max(0.1, cage.xMax - cage.xMin);
          const normY = (ny - cage.yMin) / Math.max(0.1, cage.yMax - cage.yMin);
          const angle = Math.atan2(gy, gx) + Math.PI / 2;

          // Long diagonal jagged luminance discontinuity on Front face -> glass fracture crack
          if (
            targetFace === 'front' &&
            crackVectors.length < 7 &&
            lap > 52 &&
            Math.abs(absGx - absGy) > 16
          ) {
            const len = 0.09 + Math.min(0.16, lap / 500);
            const dx = Math.cos(angle) * len;
            const dy = Math.sin(angle) * len;
            crackVectors.push({
              x1: Math.max(0.05, Math.min(0.95, normX - dx * 0.5)),
              y1: Math.max(0.05, Math.min(0.95, normY - dy * 0.5)),
              midX: Math.max(0.05, Math.min(0.95, normX + 0.018)),
              midY: Math.max(0.05, Math.min(0.95, normY - 0.014)),
              x2: Math.max(0.05, Math.min(0.95, normX + dx * 0.5)),
              y2: Math.max(0.05, Math.min(0.95, normY + dy * 0.5)),
              severity: Math.min(1, lap / 110),
            });
          } else if (scratchCandidates.length < 12) {
            scratchCandidates.push({
              id: `pscr-${targetFace}-${x}-${y}`,
              sectorId: targetFace === 'rear' || targetFace === 'front' || targetFace === 'left-side' || targetFace === 'right-side' ? targetFace : 'fl-corner',
              x: normX,
              y: normY,
              angleRad: angle,
              lengthNorm: 0.04 + Math.min(0.08, grad / 900),
              severity: Math.min(0.95, Math.max(0.32, (lap - 28) / 80)),
              kind: targetFace.includes('corners') ? 'corner-nick' : grad > 65 ? 'scuff' : 'hairline',
            });
          }
        }
      } else {
        outerEdgeSum += grad;
        outerPxCnt++;
      }

      const gxCell = Math.min(GRID_COLS - 1, Math.floor(nx * GRID_COLS));
      const gyCell = Math.min(GRID_ROWS - 1, Math.floor(ny * GRID_ROWS));
      const gIdx = gyCell * GRID_COLS + gxCell;
      gridCells[gIdx] += grad;
      gridCounts[gIdx]++;
    }
  }

  for (let i = 0; i < gridCells.length; i++) {
    gridCells[i] = gridCounts[i] > 0 ? Math.min(1, gridCells[i] / gridCounts[i] / 36) : 0;
  }

  // Locate tight phone bounding edges around expected cuboid window (to strip room background cleanly)
  const findPeakEdge = (arr: Float32Array, fromRatio: number, toRatio: number, size: number, fallbackRatio: number) => {
    const start = Math.max(2, Math.floor(fromRatio * size));
    const end = Math.min(size - 3, Math.ceil(toRatio * size));
    let bestIdx = Math.round(fallbackRatio * size);
    let bestVal = -1;
    for (let i = start; i <= end; i++) {
      if (arr[i] > bestVal) {
        bestVal = arr[i];
        bestIdx = i;
      }
    }
    return bestVal > 450 ? bestIdx / size : fallbackRatio;
  };

  const tightXMin = findPeakEdge(colEdgeProfile, Math.max(0.08, cage.xMin - 0.1), midX - 0.06, W, cage.xMin);
  const tightXMax = findPeakEdge(colEdgeProfile, midX + 0.06, Math.min(0.92, cage.xMax + 0.1), W, cage.xMax);
  const tightYMin = findPeakEdge(rowEdgeProfile, Math.max(0.05, cage.yMin - 0.08), midY - 0.08, H, cage.yMin);
  const tightYMax = findPeakEdge(rowEdgeProfile, midY + 0.08, Math.min(0.95, cage.yMax + 0.08), H, cage.yMax);

  // Check perimeter skin bridging (fingers gripping left/right/top/bottom rails crossing outer edge into phone rim)
  const bandCheck = (side: 'left' | 'right' | 'top' | 'bottom') => {
    let bridgeSkin = 0;
    let total = 0;
    const xStart =
      side === 'left'
        ? Math.max(2, Math.floor((tightXMin - 0.05) * W))
        : side === 'right'
        ? Math.max(2, Math.floor((tightXMax - 0.04) * W))
        : Math.floor((tightXMin + 0.05) * W);
    const xEnd =
      side === 'left'
        ? Math.min(W - 3, Math.ceil((tightXMin + 0.045) * W))
        : side === 'right'
        ? Math.min(W - 3, Math.ceil((tightXMax + 0.05) * W))
        : Math.ceil((tightXMax - 0.05) * W);
    const yStart =
      side === 'top'
        ? Math.max(2, Math.floor((tightYMin - 0.05) * H))
        : side === 'bottom'
        ? Math.max(2, Math.floor((tightYMax - 0.045) * H))
        : Math.floor((tightYMin + 0.05) * H);
    const yEnd =
      side === 'top'
        ? Math.min(H - 3, Math.ceil((tightYMin + 0.045) * H))
        : side === 'bottom'
        ? Math.min(H - 3, Math.ceil((tightYMax + 0.05) * H))
        : Math.ceil((tightYMax - 0.05) * H);

    for (let y = yStart; y <= yEnd; y += 2) {
      for (let x = xStart; x <= xEnd; x += 2) {
        const p = (y * W + x) * 4;
        if (isSkinChrominancePixel(imgData[p], imgData[p + 1], imgData[p + 2])) {
          bridgeSkin++;
        }
        total++;
      }
    }
    return total > 0 ? bridgeSkin / total : 0;
  };

  const leftSkin = bandCheck('left');
  const rightSkin = bandCheck('right');
  const topSkin = bandCheck('top');
  const bottomSkin = bandCheck('bottom');

  const blockingSides: Array<'left' | 'right' | 'top' | 'bottom'> = [];
  if (leftSkin > 0.16) blockingSides.push('left');
  if (rightSkin > 0.16) blockingSides.push('right');
  if (topSkin > 0.18) blockingSides.push('top');
  if (bottomSkin > 0.22) blockingSides.push('bottom');
  const fingersBlocking = blockingSides.length > 0;

  const avgInnerLap = innerLapCnt > 0 ? innerLapSum / innerLapCnt : 0;
  const sharpness = Math.round(Math.min(100, Math.max(8, avgInnerLap * 4.0)));
  const meanLuma = lumaSum / n;
  const lightingScore = Math.round(Math.min(100, Math.max(20, (1 - (Math.abs(meanLuma - 128) / 128) * 0.85) * 100)));

  const avgInnerEdge = innerLapCnt > 0 ? innerEdgeSum / innerLapCnt : 0;
  const avgOuterEdge = outerPxCnt > 0 ? outerEdgeSum / outerPxCnt : 0.01;
  const edgeContrastRatio = avgInnerEdge / Math.max(2.5, avgOuterEdge);

  const innerMeanRgb = innerCount > 0 ? [innerR / innerCount, innerG / innerCount, innerB / innerCount] : [0, 0, 0];
  const outerMeanRgb = outerCount > 0 ? [outerR / outerCount, outerG / outerCount, outerB / outerCount] : [0, 0, 0];
  const centerVsBgColorSep = Math.sqrt(
    (innerMeanRgb[0] - outerMeanRgb[0]) ** 2 +
      (innerMeanRgb[1] - outerMeanRgb[1]) ** 2 +
      (innerMeanRgb[2] - outerMeanRgb[2]) ** 2
  );
  const netEntryChange = Math.max(0, innerBaseDiff - outerBaseDiff * 0.55);

  const cornerScores = [0, 1, 2, 3].map((q) => {
    const minDir = Math.min(cornerVertCount[q], cornerHorizCount[q]);
    const dirScore = Math.min(62, minDir * 14);
    const strengthBonus = minDir >= 2 ? Math.min(38, cornerMaxGrad[q] * 0.42) : 0;
    return Math.round(Math.min(100, dirScore + strengthBonus));
  }) as [number, number, number, number];
  const alignedCorners = cornerScores.filter((c) => c >= 55).length;
  const cornerFit = Math.round(cornerScores.reduce((a, b) => a + b, 0) / 4);

  const silhouetteEvidence =
    Math.min(45, Math.max(0, (edgeContrastRatio - 1.05) * 38)) +
    Math.min(35, centerVsBgColorSep * 0.52) +
    Math.min(35, netEntryChange * 1.45) +
    (alignedCorners >= 3 ? 25 : alignedCorners * 5);

  const subjectPresence = Math.round(Math.min(100, Math.max(0, silhouetteEvidence)));
  const subjectDetected =
    subjectPresence >= 56 &&
    strongInnerEdges >= 42 &&
    (edgeContrastRatio >= 1.12 || centerVsBgColorSep >= 24 || netEntryChange >= 10);

  let rotationReady = true;
  if (_phoneLastLockedGrid) {
    let gridDiffSum = 0;
    for (let i = 0; i < gridCells.length; i++) {
      gridDiffSum += Math.abs(gridCells[i] - _phoneLastLockedGrid[i]);
    }
    const colShift = _phoneLastLockedHex
      ? hexDistance(_phoneLastLockedHex, rgbToHex(innerMeanRgb[0], innerMeanRgb[1], innerMeanRgb[2]))
      : 0;
    rotationReady = gridDiffSum / gridCells.length >= 0.11 || colShift >= 20 || _phoneSawRotation;
  }

  const stabilityScore = Math.round(Math.min(100, Math.max(15, 100 - Math.max(0, motionDiff - 1.8) * 3.8)));
  const warmedUp = bypassWarmup || Date.now() - _phoneSessionStartedAt > 700;
  const isBlurry = sharpness < 52;

  const rawComposite = Math.round(
    Math.min(
      99,
      sharpness * 0.3 +
        cornerFit * 0.28 +
        subjectPresence * 0.22 +
        stabilityScore * 0.12 +
        lightingScore * 0.08
    )
  );
  // Penalize score directly when fingers occlude any phone side so scanning prolongs cleanly!
  const occlusionPenalty = fingersBlocking ? blockingSides.length * 14 : 0;
  const cornerAccuracy = subjectDetected
    ? Math.max(18, rawComposite - occlusionPenalty)
    : Math.min(rawComposite, 44);

  const almostPerfect =
    warmedUp &&
    subjectDetected &&
    rotationReady &&
    !isBlurry &&
    !fingersBlocking &&
    cornerFit >= 58 &&
    stabilityScore >= 70 &&
    cornerAccuracy >= 83;

  let statusHint = 'Align phone cuboid face cleanly inside wireframe';
  if (!warmedUp) {
    statusHint = 'Calibrating background baseline... hold room steady';
  } else if (!subjectDetected) {
    statusHint = 'Bring physical phone inside the glowing cuboid frame';
  } else if (fingersBlocking) {
    statusHint = `Remove your fingers off the ${blockingSides.join(' & ')} side(s) of the phone`;
  } else if (!rotationReady) {
    statusHint = 'Rotate phone horizontally or vertically to next cuboid face';
  } else if (isBlurry) {
    statusHint = 'Prolonging view — hold phone steadier for crisp focus';
  } else if (cornerFit < 58) {
    statusHint = 'Prolonging — align all 4 corners cleanly inside the reticle';
  } else if (almostPerfect) {
    statusHint = 'Clean face! Hold steady to strip background & lock...';
  }

  return {
    sharpness,
    lightingScore,
    stabilityScore,
    subjectPresence,
    cornerFit,
    cornerScores,
    cornerAccuracy,
    subjectDetected,
    rotationReady,
    isBlurry,
    fingersBlocking,
    blockingSides,
    almostPerfect,
    statusHint,
    dominantHex: rgbToHex(innerMeanRgb[0], innerMeanRgb[1], innerMeanRgb[2]),
    motionDelta: motionDiff,
    tightBounds: { xMin: tightXMin, xMax: tightXMax, yMin: tightYMin, yMax: tightYMax },
    detectedScratches: subjectDetected ? scratchCandidates : [],
    detectedCracks: subjectDetected && targetFace === 'front' ? crackVectors : [],
    gridCells,
  };
}

export function analyzePhoneCuboidFrame(
  video: HTMLVideoElement,
  targetFace: PhoneCuboidFaceId
): PhoneCuboidVisionMetrics | null {
  if (!video || video.videoWidth < 16 || video.videoHeight < 16) return null;
  const W = 160;
  const H = 120;
  const ctx = getAnalysisContext(W, H);
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, W, H);
  const imgData = ctx.getImageData(0, 0, W, H).data;
  return analyzePhoneCuboidRawFrame(imgData, W, H, targetFace);
}

/**
 * Crops tightly to the detected physical phone silhouette (`tightBounds`),
 * strips outer room background & edge skin/finger bleed, and exports a clean
 * cuboid-net UV texture preserving original colors, wear, scratches, and cracks.
 */
export async function extractCleanPhoneCuboidFace(
  video: HTMLVideoElement,
  faceId: PhoneCuboidFaceId,
  metrics: PhoneCuboidVisionMetrics | null
): Promise<string> {
  const vw = Math.max(160, video.videoWidth);
  const vh = Math.max(120, video.videoHeight);

  const meta = PHONE_CUBOID_NET_META.find((m) => m.id === faceId) ?? PHONE_CUBOID_NET_META[0];
  const [outW, outH] =
    meta.aspectHint === 'vrail'
      ? [160, 1024]
      : meta.aspectHint === 'hrail'
      ? [512, 160]
      : meta.aspectHint === 'bevel'
      ? [384, 384]
      : [512, 1024];

  const fallbackWindow = getExpectedPhoneWindow(faceId);
  const bounds = metrics?.tightBounds || fallbackWindow;

  const sx = Math.max(0, Math.round(bounds.xMin * vw));
  const sy = Math.max(0, Math.round(bounds.yMin * vh));
  const sw = Math.max(40, Math.min(vw - sx, Math.round((bounds.xMax - bounds.xMin) * vw)));
  const sh = Math.max(40, Math.min(vh - sy, Math.round((bounds.yMax - bounds.yMin) * vh)));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Fill margin with clean sampled device chassis color (zero background room leak)
  ctx.fillStyle = metrics?.dominantHex || '#3f4654';
  ctx.fillRect(0, 0, outW, outH);

  // Clip to rounded physical phone/rail silhouette so background corners are excluded
  const radius = meta.aspectHint === 'face' ? 38 : meta.aspectHint === 'bevel' ? 30 : 14;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, outW, outH, radius);
  ctx.clip();
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH);

  // De-skin & suppress any tiny residual fingertip pixels on outer 4% border strip
  const pxData = ctx.getImageData(0, 0, outW, outH);
  const d = pxData.data;
  const baseHex = metrics?.dominantHex || '#475569';
  const br = parseInt(baseHex.slice(1, 3), 16) || 70;
  const bg = parseInt(baseHex.slice(3, 5), 16) || 80;
  const bb = parseInt(baseHex.slice(5, 7), 16) || 95;

  const borderX = Math.max(4, Math.round(outW * 0.055));
  const borderY = Math.max(4, Math.round(outH * 0.04));
  for (let y = 0; y < outH; y++) {
    const onYBorder = y < borderY || y > outH - borderY;
    for (let x = 0; x < outW; x++) {
      if (!onYBorder && x >= borderX && x <= outW - borderX) continue;
      const idx = (y * outW + x) * 4;
      if (isSkinChrominancePixel(d[idx], d[idx + 1], d[idx + 2])) {
        d[idx] = Math.round(d[idx] * 0.2 + br * 0.8);
        d[idx + 1] = Math.round(d[idx + 1] * 0.2 + bg * 0.8);
        d[idx + 2] = Math.round(d[idx + 2] * 0.2 + bb * 0.8);
      }
    }
  }
  ctx.putImageData(pxData, 0, 0);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.88);
}

/**
 * Draws a true 3D horizontally + vertically tilting cuboid wireframe overlay
 * matching the phone's 8-face cuboid net, flagging any finger-blocked edges in red
 * and highlighting detected front glass cracks & tight subject extraction bounds.
 */
export function drawPhoneCuboidOverlay(
  canvas: HTMLCanvasElement,
  activeFace: PhoneCuboidFaceId,
  metrics: PhoneCuboidVisionMetrics | null,
  lockedFaces: Partial<Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>>,
  lockProgressRatio = 0
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const meta = PHONE_CUBOID_NET_META.find((m) => m.id === activeFace) ?? PHONE_CUBOID_NET_META[0];
  const yawRad = (meta.yawDeg * Math.PI) / 180;
  const pitchRad = (meta.pitchDeg * Math.PI) / 180;
  const subjectDetected = metrics?.subjectDetected ?? false;
  const fingersBlocking = metrics?.fingersBlocking ?? false;
  const almostPerfect = metrics?.almostPerfect ?? false;

  const cx = w * 0.5;
  const cy = h * 0.5;

  const strokeColor = !subjectDetected
    ? 'rgba(148, 163, 184, 0.55)'
    : fingersBlocking
    ? 'rgba(251, 113, 133, 0.95)'
    : almostPerfect
    ? 'rgba(52, 211, 153, 0.96)'
    : 'rgba(56, 189, 248, 0.88)';

  ctx.save();
  // True physical cuboid phone proportions rotated both horizontally & vertically
  const bhW = w * 0.14;
  const bhH = h * 0.34;
  const bhD = w * 0.025;

  const project = (vx: number, vy: number, vz: number): [number, number] => {
    // Pitch around X first (vertical tilt for top/bottom edges), then yaw around Y
    const cosP = Math.cos(pitchRad * 0.65);
    const sinP = Math.sin(pitchRad * 0.65);
    const py = vy * cosP - vz * sinP;
    const pz0 = vy * sinP + vz * cosP;

    const cosY = Math.cos(yawRad * 0.55);
    const sinY = Math.sin(yawRad * 0.55);
    const rx = vx * cosY - pz0 * sinY;
    const rz = vx * sinY + pz0 * cosY;
    const persp = 460 / (460 + rz);
    return [cx + rx * persp, cy + py * persp];
  };

  const corners3D: Array<[number, number, number]> = [
    [-bhW, -bhH, bhD],
    [bhW, -bhH, bhD],
    [bhW, bhH, bhD],
    [-bhW, bhH, bhD],
    [-bhW, -bhH, -bhD],
    [bhW, -bhH, -bhD],
    [bhW, bhH, -bhD],
    [-bhW, bhH, -bhD],
  ];
  const pts = corners3D.map(([x, y, z]) => project(x, y, z));
  const edges: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = subjectDetected ? 1.65 : 1.1;
  ctx.setLineDash(fingersBlocking ? [] : [5, 4]);
  edges.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(pts[a][0], pts[a][1]);
    ctx.lineTo(pts[b][0], pts[b][1]);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Tight extracted crop rectangle showing background removal boundary
  if (metrics && subjectDetected) {
    const tb = metrics.tightBounds;
    const rx = tb.xMin * w;
    const ry = tb.yMin * h;
    const rw = (tb.xMax - tb.xMin) * w;
    const rh = (tb.yMax - tb.yMin) * h;

    ctx.strokeStyle = fingersBlocking ? 'rgba(251,113,133,0.75)' : 'rgba(52,211,153,0.45)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(rx, ry, rw, rh);

    // Highlight finger-blocked edges explicitly in red/rose so user knows which side to clear
    if (fingersBlocking) {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 4;
      metrics.blockingSides.forEach((side) => {
        ctx.beginPath();
        if (side === 'left') {
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx, ry + rh);
        } else if (side === 'right') {
          ctx.moveTo(rx + rw, ry);
          ctx.lineTo(rx + rw, ry + rh);
        } else if (side === 'top') {
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + rw, ry);
        } else {
          ctx.moveTo(rx, ry + rh);
          ctx.lineTo(rx + rw, ry + rh);
        }
        ctx.stroke();
      });
    }

    // Highlight detected scratches & screen cracks inside tight phone contour
    metrics.detectedScratches.forEach((scr) => {
      const sx = rx + scr.x * rw;
      const sy = ry + scr.y * rh;
      const dx = Math.cos(scr.angleRad) * (scr.lengthNorm * rw * 0.45);
      const dy = Math.sin(scr.angleRad) * (scr.lengthNorm * rh * 0.45);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - dx, sy - dy);
      ctx.lineTo(sx + dx, sy + dy);
      ctx.stroke();
    });

    metrics.detectedCracks.forEach((cr) => {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rx + cr.x1 * rw, ry + cr.y1 * rh);
      ctx.lineTo(rx + cr.midX * rw, ry + cr.midY * rh);
      ctx.lineTo(rx + cr.x2 * rw, ry + cr.y2 * rh);
      ctx.stroke();
    });
  }

  // Steady Hold Progress Ring
  if (lockProgressRatio > 0.05 && subjectDetected && !fingersBlocking) {
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.96)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, lockProgressRatio));
    ctx.stroke();
  }

  // Mini 8-face Net Status Indicator bottom-right
  const startX = w - 66;
  const startY = h - 42;
  PHONE_CUBOID_NET_META.forEach((m, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const locked = lockedFaces[m.id];
    const isActive = m.id === activeFace;
    ctx.fillStyle = locked
      ? '#34d399'
      : isActive
      ? fingersBlocking
        ? '#fb7185'
        : '#38bdf8'
      : 'rgba(148,163,184,0.35)';
    ctx.fillRect(startX + col * 14, startY + row * 14, 10, 10);
  });

  ctx.restore();
}

export function synthesizeMissingPhoneCuboidNet(
  existing: Partial<Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>>,
  fallbackHex: string,
  wearNotes: string[]
): {
  faces: Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>;
  totalScratches: ScratchMark[];
  totalCracks: ScreenCrackSegment[];
  synthesizedIds: PhoneCuboidFaceId[];
} {
  const lockedList = Object.values(existing).filter((f): f is CapturedPhoneCuboidFace => Boolean(f));
  const crispDonor = lockedList.sort((a, b) => b.sharpness - a.sharpness)[0] || null;
  const baseHex = crispDonor?.dominantHex || fallbackHex || '#6b7280';

  const harvestedScratches = lockedList.flatMap((f) => f.scratches);
  const harvestedCracks = lockedList.flatMap((f) => f.cracks);

  // If seller typed crack notes without capturing live crack frame, add authentic subtle hairline fracture
  if (
    harvestedCracks.length === 0 &&
    wearNotes.some((n) => /crack|shatter|fracture/i.test(n))
  ) {
    harvestedCracks.push({
      x1: 0.14,
      y1: 0.22,
      midX: 0.36,
      midY: 0.34,
      x2: 0.58,
      y2: 0.52,
      severity: 0.8,
    });
  }

  const out = {} as Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>;
  const synthesizedIds: PhoneCuboidFaceId[] = [];

  PHONE_CUBOID_NET_META.forEach((meta) => {
    const cur = existing[meta.id];
    if (cur && cur.accuracy >= 72 && cur.sharpness >= 46) {
      out[meta.id] = cur;
      return;
    }

    synthesizedIds.push(meta.id);
    const [cw, ch] =
      meta.aspectHint === 'vrail'
        ? [128, 512]
        : meta.aspectHint === 'hrail'
        ? [512, 128]
        : meta.aspectHint === 'bevel'
        ? [256, 256]
        : [256, 512];

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Sample color directly from adjacent captured real faces of the physical phone
      const donorHex =
        (meta.id === 'left-side' || meta.id === 'right-side' || meta.id === 'top-edge' || meta.id === 'bottom-edge')
          ? existing.rear?.dominantHex || existing['left-side']?.dominantHex || baseHex
          : baseHex;
      const g = ctx.createLinearGradient(0, 0, cw, ch);
      g.addColorStop(0, donorHex);
      g.addColorStop(0.5, donorHex);
      g.addColorStop(1, '#111827');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
    }

    out[meta.id] = {
      faceId: meta.id,
      imageUrl: cur?.imageUrl || (canvas ? canvas.toDataURL('image/jpeg', 0.8) : ''),
      accuracy: cur ? Math.max(cur.accuracy, 85) : 86,
      sharpness: 86,
      source: 'net-synthesized',
      dominantHex: cur?.dominantHex || baseHex,
      scratches: cur?.scratches || [],
      cracks: cur?.cracks || [],
      capturedAt: Date.now(),
    };
  });

  return {
    faces: out,
    totalScratches: harvestedScratches,
    totalCracks: harvestedCracks,
    synthesizedIds,
  };
}

