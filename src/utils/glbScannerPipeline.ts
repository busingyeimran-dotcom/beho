import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildDetailedCarModel } from '../components/ShowroomCarBuilder';
import {
  CapturedPhoneCuboidFace,
  CapturedSectorData,
  PhoneCuboidFaceId,
  ScratchMark,
  ScreenCrackSegment,
  SpatialSectorId,
} from './spatialScanVision';

export interface GlbCompileInput {
  deviceName: string;
  brand: string;
  category: string;
  chassisColor: string;
  backColor: string;
  cameraIslandStyle?: string;
  cameraLensCount?: number;
  backTextureUrl?: string;
  frontLockscreenUrl?: string;
  sectorCaptures?: Partial<Record<SpatialSectorId, CapturedSectorData>>;
  phoneCuboidFaces?: Partial<Record<PhoneCuboidFaceId, CapturedPhoneCuboidFace>>;
  detectedScratches?: ScratchMark[];
  detectedCracks?: ScreenCrackSegment[];
  wearNotes?: string[];
}

export interface GlbCompileResult {
  glbBlobUrl: string;
  glbFileName: string;
  sizeKb: number;
  vertexCount: number;
  triangleCount: number;
  glbBuffer: ArrayBuffer;
}

export interface ImportedGlbInspection {
  fileName: string;
  glbFileName: string;
  sizeKb: number;
  meshCount: number;
  vertexCount: number;
  triangleCount: number;
  snapshotDataUrl: string;
  glbBlobUrl: string;
  glbBuffer: ArrayBuffer;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function normalizeShapeUVs(geo: THREE.BufferGeometry, w: number, h: number) {
  const uvAttr = geo.attributes.uv;
  const posAttr = geo.attributes.position;
  if (!uvAttr || !posAttr) return;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvAttr.setXY(i, (px + w / 2) / w, (py + h / 2) / h);
  }
  uvAttr.needsUpdate = true;
}

/**
 * Compresses any uploaded File, Blob, or data URL into a clean compact JPEG data URL
 * so Gemini Vision payloads are fast and browser storage remains lightweight.
 */
export async function compressImageToDataUrl(
  source: File | string,
  maxWidth = 640,
  quality = 0.8
): Promise<string> {
  let srcUrl = '';
  let revokeAfter = false;

  if (typeof source === 'string') {
    srcUrl = source;
  } else {
    srcUrl = URL.createObjectURL(source);
    revokeAfter = true;
  }

  try {
    const img = await loadImage(srcUrl);
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return srcUrl;
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    if (revokeAfter && srcUrl) URL.revokeObjectURL(srcUrl);
  }
}

/**
 * Refines and rectifies a raw camera scan frame into a studio-balanced UV texture
 * (normalizing glare, cropping cleanly onto device aspect ratio).
 */
export async function refineScanCapture(
  sourceDataUrl: string,
  targetW = 512,
  targetH = 1024
): Promise<string> {
  const img = await loadImage(sourceDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return sourceDataUrl;

  ctx.fillStyle = '#0c101b';
  ctx.fillRect(0, 0, targetW, targetH);

  ctx.filter = 'contrast(1.06) saturate(1.05) brightness(0.97)';
  const imgRatio = img.width / img.height;
  const targetRatio = targetW / targetH;
  let drawW = targetW;
  let drawH = targetH;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > targetRatio) {
    drawH = targetH;
    drawW = targetH * imgRatio;
    offsetX = (targetW - drawW) / 2;
  } else {
    drawW = targetW;
    drawH = targetW / imgRatio;
    offsetY = (targetH - drawH) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.filter = 'none';

  const edgeShade = ctx.createRadialGradient(
    targetW / 2,
    targetH / 2,
    targetW * 0.34,
    targetW / 2,
    targetH / 2,
    targetH * 0.65
  );
  edgeShade.addColorStop(0, 'rgba(0,0,0,0)');
  edgeShade.addColorStop(1, 'rgba(5,7,12,0.28)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, targetW, targetH);

  return canvas.toDataURL('image/jpeg', 0.82);
}

/**
 * Generates a balanced 4:3 catalog display picture from captured scan angles.
 */
export async function composeCatalogDisplayPhoto(
  heroUrl: string,
  backUrl?: string,
  chassisHex = '#7c8596'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return heroUrl;

  const bg = ctx.createRadialGradient(320, 210, 40, 320, 240, 420);
  bg.addColorStop(0, `${chassisHex}44`);
  bg.addColorStop(0.55, '#0b1020');
  bg.addColorStop(1, '#04060d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 480);

  const heroImg = await loadImage(heroUrl);

  if (backUrl && backUrl !== heroUrl) {
    const backImg = await loadImage(backUrl);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.roundRect(138, 46, 174, 384, 18);
    ctx.clip();
    ctx.drawImage(backImg, 138, 46, 174, 384);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 28;
    ctx.beginPath();
    ctx.roundRect(326, 36, 184, 404, 18);
    ctx.clip();
    ctx.drawImage(heroImg, 326, 36, 184, 404);
    ctx.restore();
  } else {
    const scale = Math.min(540 / heroImg.width, 410 / heroImg.height);
    const dw = heroImg.width * scale;
    const dh = heroImg.height * scale;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.roundRect((640 - dw) / 2, (480 - dh) / 2, dw, dh, 20);
    ctx.clip();
    ctx.drawImage(heroImg, (640 - dw) / 2, (480 - dh) / 2, dw, dh);
    ctx.restore();
  }

  return canvas.toDataURL('image/jpeg', 0.84);
}

function makeTextureFromDataUrl(dataUrl: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    loadImage(dataUrl)
      .then((img) => {
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        resolve(tex);
      })
      .catch(reject);
  });
}

/**
 * Generates paired Albedo (`map`), Specular Roughness (`roughnessMap`), and Micro-Relief (`bumpMap`)
 * textures combining stitched sector scans + detected physical micro-scratches & corner scuffs
 * so scratches catch real studio specular highlights while orbiting the .GLB.
 */
async function buildPhotogrammetrySurfaceSet(options: {
  width: number;
  height: number;
  baseColorHex: string;
  primaryImageUrl?: string;
  overlayUiUrl?: string;
  preserveOriginalFill?: boolean;
  cornerImages?: Array<{ url: string; region: 'tl' | 'tr' | 'bl' | 'br' }>;
  scratches: ScratchMark[];
  cracks?: ScreenCrackSegment[];
  baseRoughnessByte: number; // e.g. 55 glossy, 110 matte
}): Promise<{
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}> {
  const {
    width,
    height,
    baseColorHex,
    primaryImageUrl,
    overlayUiUrl,
    preserveOriginalFill,
    cornerImages,
    scratches,
    cracks,
    baseRoughnessByte,
  } = options;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  if (preserveOriginalFill) {
    aCtx.fillStyle = baseColorHex || '#334155';
    aCtx.fillRect(0, 0, width, height);
  } else {
    const baseGrad = aCtx.createLinearGradient(0, 0, width, height);
    baseGrad.addColorStop(0, baseColorHex);
    baseGrad.addColorStop(1, '#1e2433');
    aCtx.fillStyle = baseGrad;
    aCtx.fillRect(0, 0, width, height);
  }

  if (primaryImageUrl) {
    try {
      const img = await loadImage(primaryImageUrl);
      aCtx.drawImage(img, 0, 0, width, height);
    } catch {
      // keep base fill
    }
  }

  // Place crafted UI / lockscreen cleanly inside the physical phone's scanned front bezel
  if (overlayUiUrl && overlayUiUrl !== primaryImageUrl) {
    try {
      const uiImg = await loadImage(overlayUiUrl);
      const insetX = Math.round(width * 0.036);
      const insetY = Math.round(height * 0.028);
      const uiW = width - insetX * 2;
      const uiH = height - insetY * 2;
      aCtx.save();
      aCtx.beginPath();
      aCtx.roundRect(insetX, insetY, uiW, uiH, Math.round(Math.min(width, height) * 0.065));
      aCtx.clip();
      aCtx.drawImage(uiImg, insetX, insetY, uiW, uiH);
      aCtx.restore();
    } catch {
      // keep base screen scan if overlay load fails
    }
  }

  // Blend corner coordinate scan patches subtly into their corners when not using explicit cuboid net strips
  if (cornerImages && cornerImages.length > 0) {
    for (const patch of cornerImages) {
      try {
        const pImg = await loadImage(patch.url);
        aCtx.save();
        aCtx.globalAlpha = 0.28;
        const pw = width * 0.44;
        const ph = height * 0.44;
        const px = patch.region === 'tl' || patch.region === 'bl' ? 0 : width - pw;
        const py = patch.region === 'tl' || patch.region === 'tr' ? 0 : height - ph;
        aCtx.drawImage(pImg, px, py, pw, ph);
        aCtx.restore();
      } catch {
        // ignore patch draw errors
      }
    }
  }

  // Roughness base + Bump neutral gray (128)
  rCtx.fillStyle = `rgb(${baseRoughnessByte},${baseRoughnessByte},${baseRoughnessByte})`;
  rCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, width, height);

  // Stamp real captured micro-scratches & corner nicks across all 3 PBR channels
  scratches.forEach((sc, idx) => {
    const sx = sc.x * width;
    const sy = sc.y * height;
    const len = Math.max(16, sc.lengthNorm * Math.min(width, height));
    const dx = Math.cos(sc.angleRad) * len;
    const dy = Math.sin(sc.angleRad) * len;
    const lw = sc.kind === 'corner-nick' ? 2.8 : sc.kind === 'scuff' ? 2.0 : 1.25;

    aCtx.save();
    aCtx.lineCap = 'round';
    aCtx.strokeStyle =
      idx % 2 === 0
        ? `rgba(226, 232, 240, ${0.22 + sc.severity * 0.24})`
        : `rgba(15, 23, 42, ${0.24 + sc.severity * 0.22})`;
    aCtx.lineWidth = lw;
    aCtx.beginPath();
    aCtx.moveTo(sx - dx, sy - dy);
    aCtx.lineTo(sx + dx, sy + dy);
    aCtx.stroke();
    aCtx.restore();

    rCtx.save();
    rCtx.lineCap = 'round';
    const rVal = Math.min(235, Math.round(145 + sc.severity * 85));
    rCtx.strokeStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.lineWidth = lw * 1.4;
    rCtx.beginPath();
    rCtx.moveTo(sx - dx, sy - dy);
    rCtx.lineTo(sx + dx, sy + dy);
    rCtx.stroke();
    rCtx.restore();

    bCtx.save();
    bCtx.lineCap = 'round';
    const bVal = Math.max(24, Math.round(92 - sc.severity * 60));
    bCtx.strokeStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.lineWidth = lw;
    bCtx.beginPath();
    bCtx.moveTo(sx - dx, sy - dy);
    bCtx.lineTo(sx + dx, sy + dy);
    bCtx.stroke();
    bCtx.restore();
  });

  // Render authentic front-screen glass fractures ONLY onto the 3D .GLB glass maps
  // (never drawn inside the Virtual Phone OS view)
  if (cracks && cracks.length > 0) {
    cracks.forEach((cr) => {
      const p1x = cr.x1 * width;
      const p1y = cr.y1 * height;
      const mx = cr.midX * width;
      const my = cr.midY * height;
      const p2x = cr.x2 * width;
      const p2y = cr.y2 * height;
      const lw = 1.6 + cr.severity * 1.5;

      // Dark glass fissure core
      aCtx.save();
      aCtx.lineCap = 'round';
      aCtx.lineJoin = 'round';
      aCtx.strokeStyle = `rgba(15, 23, 42, ${0.42 + cr.severity * 0.3})`;
      aCtx.lineWidth = lw + 1.1;
      aCtx.beginPath();
      aCtx.moveTo(p1x, p1y);
      aCtx.lineTo(mx, my);
      aCtx.lineTo(p2x, p2y);
      aCtx.stroke();

      // Refracted crystalline glass catchlight along fracture
      aCtx.strokeStyle = `rgba(241, 245, 249, ${0.52 + cr.severity * 0.36})`;
      aCtx.lineWidth = Math.max(1.0, lw * 0.65);
      aCtx.beginPath();
      aCtx.moveTo(p1x + 0.8, p1y + 0.8);
      aCtx.lineTo(mx + 0.8, my + 0.8);
      aCtx.lineTo(p2x + 0.8, p2y + 0.8);
      aCtx.stroke();
      aCtx.restore();

      // High-roughness fracture track so light breaks vividly during 3D orbit
      rCtx.save();
      rCtx.lineCap = 'round';
      rCtx.strokeStyle = 'rgb(238,238,238)';
      rCtx.lineWidth = lw * 1.6;
      rCtx.beginPath();
      rCtx.moveTo(p1x, p1y);
      rCtx.lineTo(mx, my);
      rCtx.lineTo(p2x, p2y);
      rCtx.stroke();
      rCtx.restore();

      // Deep physical glass groove in bumpMap
      bCtx.save();
      bCtx.lineCap = 'round';
      bCtx.strokeStyle = 'rgb(16,16,16)';
      bCtx.lineWidth = lw * 1.1;
      bCtx.beginPath();
      bCtx.moveTo(p1x, p1y);
      bCtx.lineTo(mx, my);
      bCtx.lineTo(p2x, p2y);
      bCtx.stroke();
      bCtx.restore();
    });
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { albedoMap, roughnessMap, bumpMap };
}

/**
 * Compiles & sculpts a genuine binary .glb 3D virtual twin from the multi-corner
 * coordinate scan, stitched UV textures, physical micro-scratches, camera island
 * layout, and lockscreen/desktop display.
 */
export async function compilePhysicalToGlb(input: GlbCompileInput): Promise<GlbCompileResult> {
  const root = new THREE.Group();
  root.name = input.deviceName.replace(/[^a-zA-Z0-9_-]/g, '_');

  const isLaptop = input.category.toLowerCase().includes('laptop');
  const isCar = input.category.toLowerCase().includes('car');

  const disposables: Array<{ dispose: () => void }> = [];
  const allScratches = input.detectedScratches ?? [];
  const sectors = input.sectorCaptures;

  const backPatchUrl = sectors?.rear?.imageUrl || input.backTextureUrl;
  const frontScreenUrl = input.frontLockscreenUrl || sectors?.front?.imageUrl;

  const cornerPatches: Array<{ url: string; region: 'tl' | 'tr' | 'bl' | 'br' }> = [];
  if (sectors?.['fl-corner']?.imageUrl) cornerPatches.push({ url: sectors['fl-corner'].imageUrl, region: 'tl' });
  if (sectors?.['fr-corner']?.imageUrl) cornerPatches.push({ url: sectors['fr-corner'].imageUrl, region: 'tr' });
  if (sectors?.['rl-corner']?.imageUrl) cornerPatches.push({ url: sectors['rl-corner'].imageUrl, region: 'bl' });
  if (sectors?.['rr-corner']?.imageUrl) cornerPatches.push({ url: sectors['rr-corner'].imageUrl, region: 'br' });

  if (isLaptop) {
    const lidMaps = await buildPhotogrammetrySurfaceSet({
      width: 1024,
      height: 680,
      baseColorHex: input.backColor,
      primaryImageUrl: backPatchUrl,
      cornerImages: cornerPatches,
      scratches: allScratches.filter((s) => s.sectorId !== 'front'),
      baseRoughnessByte: 88,
    });
    disposables.push(lidMaps.albedoMap, lidMaps.roughnessMap, lidMaps.bumpMap);

    let scrTex: THREE.Texture | null = null;
    if (frontScreenUrl) {
      scrTex = await makeTextureFromDataUrl(frontScreenUrl);
      disposables.push(scrTex);
    }

    // Sculpted beveled aluminum deck
    const deckShape = createRoundedRectShape(1.58, 1.06, 0.055);
    const baseGeo = new THREE.ExtrudeGeometry(deckShape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 14,
    });
    baseGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(input.chassisColor),
      roughnessMap: lidMaps.roughnessMap,
      bumpMap: lidMaps.bumpMap,
      bumpScale: 0.006,
      metalness: 0.82,
      roughness: 0.34,
    });
    const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
    baseMesh.position.y = -0.34;

    // Recessed keyboard & trackpad
    const kbGeo = new THREE.BoxGeometry(1.28, 0.008, 0.44);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.65, metalness: 0.2 });
    const kbMesh = new THREE.Mesh(kbGeo, kbMat);
    kbMesh.position.set(0, -0.335, -0.15);

    const tpGeo = new THREE.BoxGeometry(0.46, 0.006, 0.28);
    const tpMat = new THREE.MeshStandardMaterial({ color: 0x2a3140, roughness: 0.28, metalness: 0.45 });
    const tpMesh = new THREE.Mesh(tpGeo, tpMat);
    tpMesh.position.set(0, -0.335, 0.28);

    // Sculpted hinge barrel
    const hingeGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.18, 20);
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMesh = new THREE.Mesh(hingeGeo, kbMat);
    hingeMesh.position.set(0, -0.32, -0.5);

    // Open beveled display lid angled cleanly at 108 deg
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, -0.32, -0.5);
    lidPivot.rotation.x = -0.22;

    const lidShape = createRoundedRectShape(1.58, 1.02, 0.05);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 14,
    });
    normalizeShapeUVs(lidGeo, 1.58, 1.02);
    const lidMat = new THREE.MeshStandardMaterial({
      color: backPatchUrl ? 0xffffff : new THREE.Color(input.backColor),
      map: lidMaps.albedoMap,
      roughnessMap: lidMaps.roughnessMap,
      bumpMap: lidMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.68,
      roughness: 0.34,
    });
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.position.set(0, 0.52, -0.015);

    const scrGeo = new THREE.PlaneGeometry(1.48, 0.91);
    const scrMat = new THREE.MeshStandardMaterial({
      color: scrTex ? 0xffffff : 0x0f172a,
      map: scrTex,
      roughness: 0.14,
      metalness: 0.06,
    });
    const scrMesh = new THREE.Mesh(scrGeo, scrMat);
    scrMesh.position.set(0, 0.52, 0.016);

    lidPivot.add(lidMesh, scrMesh);
    root.add(baseMesh, kbMesh, tpMesh, hingeMesh, lidPivot);
    disposables.push(baseGeo, bodyMat, kbGeo, kbMat, tpGeo, tpMat, hingeGeo, lidGeo, lidMat, scrGeo, scrMat);
  } else if (isCar) {
    // Select sculpted sedan vs SUV car chassis & bake physical scanned paint + micro-scratches onto CarPaint
    const lowerName = `${input.brand} ${input.deviceName}`.toLowerCase();
    const variant =
      lowerName.includes('harrier') ||
      lowerName.includes('suv') ||
      lowerName.includes('rav') ||
      lowerName.includes('forester') ||
      lowerName.includes('prado') ||
      lowerName.includes('cruiser')
        ? 'toyota-harrier'
        : 'mercedes-c300';

    const carBuilt = buildDetailedCarModel(variant, input.chassisColor);
    const paintMaps = await buildPhotogrammetrySurfaceSet({
      width: 1024,
      height: 1024,
      baseColorHex: input.chassisColor,
      primaryImageUrl: sectors?.['left-side']?.imageUrl || sectors?.['right-side']?.imageUrl || backPatchUrl,
      cornerImages: cornerPatches,
      scratches: allScratches,
      baseRoughnessByte: 68,
    });
    disposables.push(paintMaps.albedoMap, paintMaps.roughnessMap, paintMaps.bumpMap, ...carBuilt.disposables);

    carBuilt.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          if (mat && mat.name === 'CarPaint') {
            const p = mat as THREE.MeshPhysicalMaterial;
            p.map = paintMaps.albedoMap;
            p.roughnessMap = paintMaps.roughnessMap;
            p.bumpMap = paintMaps.bumpMap;
            p.bumpScale = 0.008;
            p.color.set(0xffffff);
            p.needsUpdate = true;
          }
        });
      }
    });
    root.add(carBuilt.group);
  } else if (input.phoneCuboidFaces) {
    // PHONES-ONLY True 8-Face Cuboid Net Assembly (100% original captured textures,
    // finger/background-free silhouettes, side rails, corner bevels, scratches & 3D screen cracks)
    const net = input.phoneCuboidFaces;
    const phoneW = 0.94;
    const phoneH = 1.98;
    const phoneD = 0.088;
    const cornerR = 0.095;

    const realChassisHex =
      net['left-side']?.dominantHex ||
      net['right-side']?.dominantHex ||
      net.rear?.dominantHex ||
      input.chassisColor;

    // Build all 8 PBR texture sets directly from each captured cuboid face
    const frontFace = net.front;
    const rearFace = net.rear;
    const leftFace = net['left-side'];
    const rightFace = net['right-side'];
    const topFace = net['top-edge'];
    const bottomFace = net['bottom-edge'];
    const upperCornerFace = net['upper-corners'];
    const lowerCornerFace = net['lower-corners'];

    const [
      frontMaps,
      rearMaps,
      leftMaps,
      rightMaps,
      topMaps,
      bottomMaps,
      upperMaps,
      lowerMaps,
    ] = await Promise.all([
      buildPhotogrammetrySurfaceSet({
        width: 512,
        height: 1024,
        baseColorHex: frontFace?.dominantHex || '#0f172a',
        primaryImageUrl: frontFace?.imageUrl || frontScreenUrl,
        overlayUiUrl: input.frontLockscreenUrl,
        preserveOriginalFill: true,
        scratches: frontFace?.scratches || allScratches.filter((s) => s.sectorId === 'front'),
        cracks: input.detectedCracks ?? frontFace?.cracks ?? [],
        baseRoughnessByte: 28,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 512,
        height: 1024,
        baseColorHex: rearFace?.dominantHex || input.backColor,
        primaryImageUrl: rearFace?.imageUrl || backPatchUrl,
        preserveOriginalFill: true,
        scratches: rearFace?.scratches || allScratches.filter((s) => s.sectorId === 'rear'),
        baseRoughnessByte: 82,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 160,
        height: 1024,
        baseColorHex: leftFace?.dominantHex || realChassisHex,
        primaryImageUrl: leftFace?.imageUrl,
        preserveOriginalFill: true,
        scratches: leftFace?.scratches || allScratches.filter((s) => s.sectorId === 'left-side'),
        baseRoughnessByte: 76,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 160,
        height: 1024,
        baseColorHex: rightFace?.dominantHex || realChassisHex,
        primaryImageUrl: rightFace?.imageUrl,
        preserveOriginalFill: true,
        scratches: rightFace?.scratches || allScratches.filter((s) => s.sectorId === 'right-side'),
        baseRoughnessByte: 76,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 512,
        height: 160,
        baseColorHex: topFace?.dominantHex || realChassisHex,
        primaryImageUrl: topFace?.imageUrl,
        preserveOriginalFill: true,
        scratches: topFace?.scratches || [],
        baseRoughnessByte: 78,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 512,
        height: 160,
        baseColorHex: bottomFace?.dominantHex || realChassisHex,
        primaryImageUrl: bottomFace?.imageUrl,
        preserveOriginalFill: true,
        scratches: bottomFace?.scratches || [],
        baseRoughnessByte: 78,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 256,
        height: 256,
        baseColorHex: upperCornerFace?.dominantHex || realChassisHex,
        primaryImageUrl: upperCornerFace?.imageUrl,
        preserveOriginalFill: true,
        scratches: upperCornerFace?.scratches || [],
        baseRoughnessByte: 88,
      }),
      buildPhotogrammetrySurfaceSet({
        width: 256,
        height: 256,
        baseColorHex: lowerCornerFace?.dominantHex || realChassisHex,
        primaryImageUrl: lowerCornerFace?.imageUrl,
        preserveOriginalFill: true,
        scratches: lowerCornerFace?.scratches || [],
        baseRoughnessByte: 88,
      }),
    ]);

    [
      frontMaps,
      rearMaps,
      leftMaps,
      rightMaps,
      topMaps,
      bottomMaps,
      upperMaps,
      lowerMaps,
    ].forEach((m) => disposables.push(m.albedoMap, m.roughnessMap, m.bumpMap));

    // Structural inner chassis matching real sampled frame tone (prevents gaps between net plates)
    const coreShape = createRoundedRectShape(phoneW - 0.008, phoneH - 0.008, cornerR);
    const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: phoneD - 0.018,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 16,
    });
    coreGeo.translate(0, 0, -(phoneD - 0.018) / 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(realChassisHex),
      metalness: 0.78,
      roughness: 0.34,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // Face 1 (+Z Front Screen + Lockscreen/UI overlay + 3D Screen Cracks)
    const frontShape = createRoundedRectShape(phoneW - 0.044, phoneH - 0.044, cornerR - 0.016);
    const frontGeo = new THREE.ShapeGeometry(frontShape, 16);
    normalizeShapeUVs(frontGeo, phoneW - 0.044, phoneH - 0.044);
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: frontMaps.albedoMap,
      roughnessMap: frontMaps.roughnessMap,
      bumpMap: frontMaps.bumpMap,
      bumpScale: 0.012,
      roughness: 0.14,
      metalness: 0.06,
    });
    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.z = phoneD / 2 + 0.003;
    root.add(frontMesh);
    disposables.push(frontGeo, frontMat);

    // Face 2 (-Z Rear Panel using original rear photo + camera finish + scratches)
    const rearShape = createRoundedRectShape(phoneW - 0.036, phoneH - 0.036, cornerR - 0.014);
    const rearGeo = new THREE.ShapeGeometry(rearShape, 16);
    normalizeShapeUVs(rearGeo, phoneW - 0.036, phoneH - 0.036);
    const rearMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rearMaps.albedoMap,
      roughnessMap: rearMaps.roughnessMap,
      bumpMap: rearMaps.bumpMap,
      bumpScale: 0.011,
      roughness: 0.36,
      metalness: 0.18,
    });
    const rearMesh = new THREE.Mesh(rearGeo, rearMat);
    rearMesh.rotation.y = Math.PI;
    rearMesh.position.z = -(phoneD / 2 + 0.003);
    root.add(rearMesh);
    disposables.push(rearGeo, rearMat);

    // Face 3 (-X Left Rail strip from captured left-side face)
    const railH = phoneH - cornerR * 2.1;
    const railD = phoneD - 0.012;
    const leftGeo = new THREE.PlaneGeometry(railD, railH);
    const leftMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: leftMaps.albedoMap,
      roughnessMap: leftMaps.roughnessMap,
      bumpMap: leftMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.65,
      roughness: 0.32,
    });
    const leftMesh = new THREE.Mesh(leftGeo, leftMat);
    leftMesh.rotation.y = -Math.PI / 2;
    leftMesh.position.set(-(phoneW / 2 + 0.005), 0, 0);
    root.add(leftMesh);
    disposables.push(leftGeo, leftMat);

    // Face 4 (+X Right Rail strip from captured right-side face)
    const rightGeo = new THREE.PlaneGeometry(railD, railH);
    const rightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rightMaps.albedoMap,
      roughnessMap: rightMaps.roughnessMap,
      bumpMap: rightMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.65,
      roughness: 0.32,
    });
    const rightMesh = new THREE.Mesh(rightGeo, rightMat);
    rightMesh.rotation.y = Math.PI / 2;
    rightMesh.position.set(phoneW / 2 + 0.005, 0, 0);
    root.add(rightMesh);
    disposables.push(rightGeo, rightMat);

    // Face 5 (+Y Top Edge strip from captured top-edge face)
    const edgeW = phoneW - cornerR * 2.1;
    const topGeo = new THREE.PlaneGeometry(edgeW, railD);
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: topMaps.albedoMap,
      roughnessMap: topMaps.roughnessMap,
      bumpMap: topMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.65,
      roughness: 0.32,
    });
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.rotation.x = -Math.PI / 2;
    topMesh.position.set(0, phoneH / 2 + 0.005, 0);
    root.add(topMesh);
    disposables.push(topGeo, topMat);

    // Face 6 (-Y Bottom Edge strip from captured bottom-edge face)
    const bottomGeo = new THREE.PlaneGeometry(edgeW, railD);
    const bottomMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: bottomMaps.albedoMap,
      roughnessMap: bottomMaps.roughnessMap,
      bumpMap: bottomMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.65,
      roughness: 0.32,
    });
    const bottomMesh = new THREE.Mesh(bottomGeo, bottomMat);
    bottomMesh.rotation.x = Math.PI / 2;
    bottomMesh.position.set(0, -(phoneH / 2 + 0.005), 0);
    root.add(bottomMesh);
    disposables.push(bottomGeo, bottomMat);

    // Faces 7 & 8 (Upper & Lower Bevel Corner Caps wrapped with captured upper-corners & lower-corners textures)
    const capGeo = new THREE.CylinderGeometry(cornerR * 0.92, cornerR * 0.92, railD, 14, 1, true, 0, Math.PI * 0.5);
    capGeo.rotateX(Math.PI / 2);
    const upperCapMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: upperMaps.albedoMap,
      roughnessMap: upperMaps.roughnessMap,
      bumpMap: upperMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.68,
      roughness: 0.34,
    });
    const lowerCapMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lowerMaps.albedoMap,
      roughnessMap: lowerMaps.roughnessMap,
      bumpMap: lowerMaps.bumpMap,
      bumpScale: 0.008,
      metalness: 0.68,
      roughness: 0.34,
    });
    disposables.push(capGeo, upperCapMat, lowerCapMat);

    const cxOff = phoneW / 2 - cornerR * 0.92 + 0.005;
    const cyOff = phoneH / 2 - cornerR * 0.92 + 0.005;
    const topRightCap = new THREE.Mesh(capGeo, upperCapMat);
    topRightCap.position.set(cxOff, cyOff, 0);
    const topLeftCap = new THREE.Mesh(capGeo, upperCapMat);
    topLeftCap.rotation.z = Math.PI / 2;
    topLeftCap.position.set(-cxOff, cyOff, 0);
    const botLeftCap = new THREE.Mesh(capGeo, lowerCapMat);
    botLeftCap.rotation.z = Math.PI;
    botLeftCap.position.set(-cxOff, -cyOff, 0);
    const botRightCap = new THREE.Mesh(capGeo, lowerCapMat);
    botRightCap.rotation.z = -Math.PI / 2;
    botRightCap.position.set(cxOff, -cyOff, 0);
    root.add(topRightCap, topLeftCap, botLeftCap, botRightCap);
  } else {
    // Precision Sculpted Smartphone 3D Mesh with Rounded Chamfer Frame + Micro-Scratch Maps
    const rearMaps = await buildPhotogrammetrySurfaceSet({
      width: 512,
      height: 1024,
      baseColorHex: input.backColor,
      primaryImageUrl: backPatchUrl,
      cornerImages: cornerPatches,
      scratches: allScratches.filter((s) => s.sectorId !== 'front'),
      baseRoughnessByte: 92,
    });
    const frontMaps = await buildPhotogrammetrySurfaceSet({
      width: 512,
      height: 1024,
      baseColorHex: '#0b101d',
      primaryImageUrl: frontScreenUrl,
      scratches: allScratches.filter((s) => s.sectorId === 'front' || s.kind === 'corner-nick'),
      cracks: input.detectedCracks,
      baseRoughnessByte: 32,
    });
    disposables.push(
      rearMaps.albedoMap,
      rearMaps.roughnessMap,
      rearMaps.bumpMap,
      frontMaps.albedoMap,
      frontMaps.roughnessMap,
      frontMaps.bumpMap
    );

    // 1. Sculpted chamfered titanium/aluminum chassis
    const phoneW = 0.94;
    const phoneH = 1.98;
    const cornerR = 0.095;
    const frameShape = createRoundedRectShape(phoneW, phoneH, cornerR);
    const chassisGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.072,
      bevelEnabled: true,
      bevelThickness: 0.011,
      bevelSize: 0.01,
      bevelSegments: 4,
      curveSegments: 16,
    });
    chassisGeo.translate(0, 0, -0.036);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(input.chassisColor),
      roughnessMap: rearMaps.roughnessMap,
      bumpMap: rearMaps.bumpMap,
      bumpScale: 0.007,
      metalness: 0.86,
      roughness: 0.34,
    });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    root.add(chassisMesh);
    disposables.push(chassisGeo, chassisMat);

    // Side tactile power & volume rocker buttons
    const btnGeo = new THREE.BoxGeometry(0.016, 0.17, 0.024);
    const pwrBtn = new THREE.Mesh(btnGeo, chassisMat);
    pwrBtn.position.set(phoneW / 2 + 0.012, 0.24, 0);
    const volGeo = new THREE.BoxGeometry(0.016, 0.26, 0.024);
    const volBtn = new THREE.Mesh(volGeo, chassisMat);
    volBtn.position.set(phoneW / 2 + 0.012, 0.54, 0);
    root.add(pwrBtn, volBtn);
    disposables.push(btnGeo, volGeo);

    // 2. Sculpted Front OLED Display Panel with Lockscreen & Micro-Scratch Relief
    const scrShape = createRoundedRectShape(phoneW - 0.055, phoneH - 0.06, cornerR - 0.02);
    const screenGeo = new THREE.ShapeGeometry(scrShape, 16);
    normalizeShapeUVs(screenGeo, phoneW - 0.055, phoneH - 0.06);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: frontMaps.albedoMap,
      roughnessMap: frontMaps.roughnessMap,
      bumpMap: frontMaps.bumpMap,
      bumpScale: 0.005,
      roughness: 0.15,
      metalness: 0.04,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = 0.0485;
    root.add(screenMesh);
    disposables.push(screenGeo, screenMat);

    // 3. Sculpted Rear Glass / Finish Panel with Stitched 8-Sector Scan & Scratches
    const backShape = createRoundedRectShape(phoneW - 0.036, phoneH - 0.036, cornerR - 0.012);
    const backGeo = new THREE.ShapeGeometry(backShape, 16);
    normalizeShapeUVs(backGeo, phoneW - 0.036, phoneH - 0.036);
    const backMat = new THREE.MeshStandardMaterial({
      color: backPatchUrl ? 0xffffff : new THREE.Color(input.backColor),
      map: rearMaps.albedoMap,
      roughnessMap: rearMaps.roughnessMap,
      bumpMap: rearMaps.bumpMap,
      bumpScale: 0.01,
      roughness: 0.42,
      metalness: 0.16,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -0.0485;
    root.add(backMesh);
    disposables.push(backGeo, backMat);

    // 4. Sculpted Camera Island & Optical Lenses
    const lensCount = Math.min(4, Math.max(2, input.cameraLensCount ?? 3));
    const isIslandSquare = input.cameraIslandStyle === 'iphone-square';
    const isCircularRing = input.cameraIslandStyle === 'circular-ring';
    const isPill = input.cameraIslandStyle === 'vertical-pill';

    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(input.chassisColor),
      metalness: 0.88,
      roughness: 0.24,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      metalness: 0.72,
      roughness: 0.1,
    });
    disposables.push(ringMat, lensMat);

    if (isIslandSquare || isPill) {
      const iw = isIslandSquare ? 0.36 : 0.21;
      const ih = isIslandSquare ? 0.36 : 0.56;
      const islandShape = createRoundedRectShape(iw, ih, 0.055);
      const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
        depth: 0.018,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.005,
        bevelSegments: 2,
      });
      const islandMat = new THREE.MeshStandardMaterial({
        color: 0x151a24,
        metalness: 0.55,
        roughness: 0.32,
      });
      const islandMesh = new THREE.Mesh(islandGeo, islandMat);
      islandMesh.position.set(0.24, 0.56, -0.066);
      root.add(islandMesh);
      disposables.push(islandGeo, islandMat);
    } else if (isCircularRing) {
      const decoGeo = new THREE.CylinderGeometry(0.19, 0.2, 0.018, 32);
      const decoMat = new THREE.MeshStandardMaterial({ color: 0x181e29, metalness: 0.75, roughness: 0.24 });
      const deco = new THREE.Mesh(decoGeo, decoMat);
      deco.rotation.x = Math.PI / 2;
      deco.position.set(0.22, 0.62, -0.058);
      root.add(deco);
      disposables.push(decoGeo, decoMat);
    }

    const lensBezelGeo = new THREE.CylinderGeometry(0.072, 0.074, 0.022, 28);
    const lensGlassGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.025, 24);
    disposables.push(lensBezelGeo, lensGlassGeo);

    for (let i = 0; i < lensCount; i++) {
      const bx = isIslandSquare ? (i === 1 ? 0.14 : 0.31) : 0.24;
      const by = isIslandSquare
        ? i === 0
          ? 0.66
          : i === 1
          ? 0.56
          : 0.46
        : 0.72 - i * 0.17;
      const ring = new THREE.Mesh(lensBezelGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(bx, by, -0.062);

      const glass = new THREE.Mesh(lensGlassGeo, lensMat);
      glass.rotation.x = Math.PI / 2;
      glass.position.set(bx, by, -0.064);
      root.add(ring, glass);
    }
  }

  let vertexCount = 0;
  let triangleCount = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const geo = (obj as THREE.Mesh).geometry;
      vertexCount += geo.attributes.position?.count ?? 0;
      triangleCount += geo.index ? geo.index.count / 3 : (geo.attributes.position?.count ?? 0) / 3;
    }
  });

  const exporter = new GLTFExporter();
  const buffer = (await exporter.parseAsync(root, { binary: true })) as ArrayBuffer;
  disposables.forEach((d) => {
    try {
      d.dispose();
    } catch {
      // ignore
    }
  });

  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  const glbBlobUrl = URL.createObjectURL(blob);
  const slug = input.deviceName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    glbBlobUrl,
    glbFileName: `${slug || 'beho-scan'}.glb`,
    sizeKb: Math.max(4, Math.round(buffer.byteLength / 1024)),
    vertexCount,
    triangleCount: Math.round(triangleCount),
    glbBuffer: buffer,
  };
}

/* -------------------------------------------------------------------------- */
/* IndexedDB Binary .GLB Storage Helpers                                      */
/* -------------------------------------------------------------------------- */
const GLB_DB_NAME = 'optispace_glb_store_v1';
const GLB_STORE_NAME = 'glb_files';

function openGlbDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(GLB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(GLB_STORE_NAME)) {
        db.createObjectStore(GLB_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open GLB database'));
  });
}

export async function saveGlbToIndexedDB(key: string, buffer: ArrayBuffer): Promise<void> {
  const db = await openGlbDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(GLB_STORE_NAME, 'readwrite');
      tx.objectStore(GLB_STORE_NAME).put(buffer, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to save GLB binary'));
    });
  } finally {
    db.close();
  }
}

export async function loadGlbFromIndexedDB(key: string): Promise<ArrayBuffer | null> {
  try {
    const db = await openGlbDatabase();
    try {
      return await new Promise<ArrayBuffer | null>((resolve, reject) => {
        const tx = db.transaction(GLB_STORE_NAME, 'readonly');
        const req = tx.objectStore(GLB_STORE_NAME).get(key);
        req.onsuccess = () => resolve((req.result as ArrayBuffer | undefined) ?? null);
        req.onerror = () => reject(req.error || new Error('Failed to load GLB binary'));
      });
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Import & Offscreen Studio Snapshot Renderer for Existing .GLB Files        */
/* -------------------------------------------------------------------------- */
const MAX_IMPORT_GLB_BYTES = 35 * 1024 * 1024;

function createFallbackGlbSnapshot(fileName: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const grad = ctx.createRadialGradient(320, 210, 30, 320, 240, 380);
  grad.addColorStop(0, '#1e3a8a');
  grad.addColorStop(0.55, '#0b1124');
  grad.addColorStop(1, '#050814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 480);

  ctx.strokeStyle = 'rgba(56,189,248,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(210, 130, 220, 220);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('3D .GLB', 320, 236);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px sans-serif';
  ctx.fillText(fileName.slice(0, 34), 320, 268);
  return canvas.toDataURL('image/jpeg', 0.84);
}

export async function inspectAndSnapshotImportedGlb(file: File): Promise<ImportedGlbInspection> {
  if (file.size > MAX_IMPORT_GLB_BYTES) {
    throw new Error('GLB file exceeds 35MB limit. Please compress textures or export a lighter mesh.');
  }
  if (file.size === 0) {
    throw new Error('Selected GLB file is empty.');
  }

  const buffer = await file.arrayBuffer();
  const loader = new GLTFLoader();
  const gltf = await loader.parseAsync(buffer, '');
  const root = gltf.scene;

  let meshCount = 0;
  let vertexCount = 0;
  let triangleCount = 0;
  const disposables: Array<{ dispose: () => void }> = [];

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      meshCount++;
      const geo = m.geometry;
      if (geo) {
        disposables.push(geo);
        vertexCount += geo.attributes.position?.count ?? 0;
        triangleCount += geo.index ? geo.index.count / 3 : (geo.attributes.position?.count ?? 0) / 3;
      }
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mat) => {
        if (mat) {
          disposables.push(mat);
          const std = mat as THREE.MeshStandardMaterial;
          if (std.map) disposables.push(std.map);
          if (std.normalMap) disposables.push(std.normalMap);
          if (std.roughnessMap) disposables.push(std.roughnessMap);
        }
      });
    }
  });

  if (meshCount === 0) {
    throw new Error('No 3D meshes were found inside this GLB file.');
  }

  let snapshotDataUrl = '';
  let renderer: THREE.WebGLRenderer | null = null;

  try {
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const normScale = 2.0 / maxDim;
    root.scale.setScalar(normScale);
    root.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090e1f');
    scene.add(root);

    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x1e293b, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(3.2, 4.2, 4.5);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
    rimLight.position.set(-3.5, 2.0, -3.5);
    scene.add(hemi, keyLight, rimLight);

    const camera = new THREE.PerspectiveCamera(36, 640 / 480, 0.1, 40);
    camera.position.set(2.35, 1.45, 3.15);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(640, 480, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.render(scene, camera);

    snapshotDataUrl = renderer.domElement.toDataURL('image/jpeg', 0.86);
  } catch {
    snapshotDataUrl = createFallbackGlbSnapshot(file.name);
  } finally {
    if (renderer) {
      renderer.dispose();
    }
    disposables.forEach((d) => {
      try {
        d.dispose();
      } catch {
        // ignore disposal errors
      }
    });
  }

  const glbBlob = new Blob([buffer], { type: 'model/gltf-binary' });
  const glbBlobUrl = URL.createObjectURL(blobOrFallback(glbBlob));
  const safeFileName = file.name.trim() || 'imported-model.glb';

  return {
    fileName: safeFileName,
    glbFileName: safeFileName.toLowerCase().endsWith('.glb')
      ? safeFileName
      : `${safeFileName.replace(/\.[^.]+$/, '')}.glb`,
    sizeKb: Math.max(1, Math.round(buffer.byteLength / 1024)),
    meshCount,
    vertexCount,
    triangleCount: Math.round(triangleCount),
    snapshotDataUrl: snapshotDataUrl || createFallbackGlbSnapshot(safeFileName),
    glbBlobUrl,
    glbBuffer: buffer,
  };
}

function blobOrFallback(blob: Blob): Blob {
  return blob;
}
