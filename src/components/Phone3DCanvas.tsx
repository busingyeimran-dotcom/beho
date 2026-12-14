import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  AccessoryItem,
  isCarProduct,
  isLaptopProduct,
  isMercedesProduct,
  PhoneProduct,
  ProductFault,
} from '../data/catalog';
import { loadGlbFromIndexedDB } from '../utils/glbScannerPipeline';
import {
  buildAirPodsCaseGroup,
  buildCarBondEnvironmentGroup,
  buildCarShowroomGroup,
  buildFaultOverlayGroup,
  buildLaptopShopDeskGroup,
  buildLaptopShowroomGroup,
  buildPhoneChargerGroup,
  CarAccessoriesState,
  CarShopEnvironmentId,
  createIPhone11WallpaperTexture,
  createTecnoBackTexture,
  createTecnoCamon20WallpaperTexture,
  createUsedCarPaintTexture,
  LaptopCustomizeOptions,
  LaptopShopEnvironmentId,
  PhoneChargerStyle,
} from './Showroom3DAssets';
import {
  createImportedGlbCustomizer,
  ImportedGlbApplyState,
  ImportedGlbCategory,
  ImportedGlbCustomizerHandle,
} from './ImportedGlbCustomizer';
import { getStudioBackground, StudioBackgroundId } from './studioBackgrounds';

export type CameraPreset = 'hero' | 'back' | 'side' | 'front' | 'case-back';

export type CameraMotionMode =
  | 'off'
  | 'showcase'
  | 'edge-corners'
  | 'hero-orbit'
  | 'lens-macro'
  | 'figure-eight'
  | 'low-hero'
  | 'spiral-reveal'
  | 'pendulum-glaze'
  | 'top-orbit'
  | 'laptop-front-focus'
  | 'laptop-lid-focus'
  | 'laptop-side-ports'
  | 'laptop-three-quarter'
  | 'laptop-keyboard-macro'
  | 'laptop-crane-swoop'
  | 'laptop-hinge-glaze'
  | 'laptop-dolly-reveal';

interface Phone3DCanvasProps {
  product: PhoneProduct;
  cameraPreset?: CameraPreset;
  presetNonce?: number;
  cameraMotion?: CameraMotionMode;
  studioBackground?: StudioBackgroundId;
  onUserInteract?: () => void;
  onOrbitDragChange?: (isTouching: boolean) => void;
  showSPen?: boolean;
  dualShowcase?: boolean;
  casePattern?: AccessoryItem['pattern'];
  caseColorHex?: string;
  hasScreenGuard?: boolean;
  screenGuardStyle?: 'glass-9h' | 'privacy' | 'sapphire';
  hasLensProtector?: boolean;
  lensProtectorStyle?: 'titanium' | 'sapphire-ar';
  hasKeyboardSkin?: boolean;
  hasCoolingStand?: boolean;
  showCharger?: boolean;
  chargerPluggedIn?: boolean;
  chargerStyle?: PhoneChargerStyle;
  chargerAccentHex?: string;
  carFrontBumper?: CarAccessoriesState['frontBumper'];
  carRearBumper?: CarAccessoriesState['rearBumper'];
  carTyreStyle?: CarAccessoriesState['tyreStyle'];
  carRimStyle?: CarAccessoriesState['rimStyle'];
  carAeroStyle?: CarAccessoriesState['aeroStyle'];
  carWindowTint?: boolean;
  showAirPods?: boolean;
  airPodsColorHex?: string;
  airPodsStyle?: 'pro' | 'stem' | 'buds';
  faultInspectMode?: boolean;
  faults?: ProductFault[];
  arMode?: boolean;
  autoRotate?: boolean;
  showRetailLaptopDesk?: boolean;
  laptopShopEnv?: LaptopShopEnvironmentId;
  showCarBondEnvironment?: boolean;
  carShopEnv?: CarShopEnvironmentId;
  interactive?: boolean;
  paused?: boolean;
  className?: string;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [-0.04, 0.03, 4.12], target: [-0.08, -0.02, 0] },
  back: { pos: [-0.62, 0.1, -3.25], target: [0, 0, 0] },
  side: { pos: [2.65, 0.22, 1.82], target: [0, 0.03, 0] },
  front: { pos: [0.06, 0.03, 3.25], target: [0, 0, 0] },
  'case-back': { pos: [-0.32, 0.09, -2.95], target: [0, 0.02, 0] },
};

const LAPTOP_CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [2.15, 1.08, 2.75], target: [0, -0.02, 0] },
  back: { pos: [0.35, 0.58, -3.15], target: [0, 0.06, 0] },
  side: { pos: [3.2, 0.48, 0.35], target: [0, -0.02, 0] },
  front: { pos: [0, 0.42, 3.05], target: [0, 0.12, 0] },
  'case-back': { pos: [-1.45, 0.72, -2.58], target: [0, 0.06, 0] },
};

const CAR_CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [2.42, 0.96, 2.95], target: [0, -0.1, 0] },
  back: { pos: [-0.95, 0.54, -3.2], target: [0, -0.1, 0] },
  side: { pos: [3.45, 0.32, 0.15], target: [0, -0.1, 0] },
  front: { pos: [0.2, 0.36, 3.3], target: [0, -0.1, 0] },
  'case-back': { pos: [2.18, 0.82, 2.62], target: [0, -0.1, 0] },
};

const SINGLE_HERO_PRESET = {
  pos: [-0.72, 0.14, 3.35] as [number, number, number],
  target: [-0.04, -0.01, 0] as [number, number, number],
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _motionPos = new THREE.Vector3();
const _motionTarget = new THREE.Vector3();

interface MotionKeyframe {
  pos: [number, number, number];
  target: [number, number, number];
}

const PHONE_SHOWCASE_KEYS: MotionKeyframe[] = [
  { pos: [-1.15, 0.24, 3.65], target: [0, 0.02, 0] },
  { pos: [1.55, 0.45, 2.95], target: [0.06, 0.14, 0] },
  { pos: [2.85, 0.12, 0.45], target: [0.08, 0.04, 0] },
  { pos: [1.45, 0.52, -2.75], target: [0.08, 0.22, -0.02] },
  { pos: [-1.25, 0.25, -3.15], target: [0, 0.08, 0] },
  { pos: [-2.75, -0.18, -0.65], target: [-0.06, -0.06, 0] },
  { pos: [-1.55, -0.42, 2.75], target: [-0.04, -0.14, 0] },
  { pos: [0.22, 0.18, 3.55], target: [0, 0.02, 0] },
];

const PHONE_EDGE_CORNER_KEYS: MotionKeyframe[] = [
  { pos: [1.55, 1.05, 1.85], target: [0.18, 0.56, 0] },     // Upper-right bevel corner
  { pos: [2.52, 0.12, 0.42], target: [0.18, 0.02, 0] },     // Right rail glide
  { pos: [1.48, -1.04, 1.78], target: [0.16, -0.56, 0] },   // Lower-right corner & bottom edge
  { pos: [-0.15, -1.45, 2.18], target: [0, -0.62, 0] },     // Bottom USB-C bevel sweep
  { pos: [-1.55, -0.96, -1.72], target: [-0.16, -0.52, 0] },// Rear lower-left corner
  { pos: [-2.52, 0.06, -0.48], target: [-0.18, 0.04, 0] },  // Left rail glide
  { pos: [-1.45, 1.08, -1.68], target: [-0.16, 0.56, 0] },  // Rear upper-left corner & optics edge
  { pos: [0.1, 1.48, 2.08], target: [0, 0.6, 0] },          // Top speaker edge glide
];

const LAPTOP_COMMERCIAL_KEYS: MotionKeyframe[] = [
  { pos: [0.55, 0.56, 2.95], target: [0.02, 0.12, 0.04] },   // Open display hero
  { pos: [2.25, 0.72, 1.95], target: [0.12, 0.08, 0.02] },   // 3/4 flagship right
  { pos: [2.95, 0.36, 0.18], target: [0.22, -0.02, 0.04] },  // Razor-thin ports side
  { pos: [1.45, 0.62, -2.55], target: [0.0, 0.14, -0.04] },  // Rear lid right sweep
  { pos: [-1.35, 0.58, -2.65], target: [0.0, 0.14, -0.04] }, // Rear lid left sweep
  { pos: [-2.85, 0.42, 0.25], target: [-0.18, 0.0, 0.05] },  // Left profile & ventilation
  { pos: [-1.95, 1.25, 1.85], target: [0.0, 0.04, 0.15] },   // High keyboard & bezel flyover
  { pos: [-0.48, 0.48, 2.88], target: [0.0, 0.12, 0.04] },   // Front return glide
];

function sampleClosedLoopKeyframes(
  keys: MotionKeyframe[],
  phase01: number,
  scaleDist: number,
  scaleY: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
) {
  const n = keys.length;
  const f = (((phase01 % 1) + 1) % 1) * n;
  const i1 = Math.floor(f) % n;
  const i0 = (i1 - 1 + n) % n;
  const i2 = (i1 + 1) % n;
  const i3 = (i1 + 2) % n;
  const u = f - Math.floor(f);
  const u2 = u * u;
  const u3 = u2 * u;

  // Catmull-Rom spline coefficients for silky C1 continuous camera arcs
  const c0 = -0.5 * u3 + u2 - 0.5 * u;
  const c1 = 1.5 * u3 - 2.5 * u2 + 1.0;
  const c2 = -1.5 * u3 + 2.0 * u2 + 0.5 * u;
  const c3 = 0.5 * u3 - 0.5 * u2;

  const p0 = keys[i0].pos;
  const p1 = keys[i1].pos;
  const p2 = keys[i2].pos;
  const p3 = keys[i3].pos;
  outPos.set(
    (c0 * p0[0] + c1 * p1[0] + c2 * p2[0] + c3 * p3[0]) * scaleDist,
    (c0 * p0[1] + c1 * p1[1] + c2 * p2[1] + c3 * p3[1]) * scaleY,
    (c0 * p0[2] + c1 * p1[2] + c2 * p2[2] + c3 * p3[2]) * scaleDist
  );

  const t0 = keys[i0].target;
  const t1 = keys[i1].target;
  const t2 = keys[i2].target;
  const t3 = keys[i3].target;
  outTarget.set(
    (c0 * t0[0] + c1 * t1[0] + c2 * t2[0] + c3 * t3[0]) * scaleDist,
    (c0 * t0[1] + c1 * t1[1] + c2 * t2[1] + c3 * t3[1]) * scaleY,
    (c0 * t0[2] + c1 * t1[2] + c2 * t2[2] + c3 * t3[2]) * scaleDist
  );
}

function computeCameraMotionTarget(
  mode: Exclude<CameraMotionMode, 'off'>,
  t: number,
  layout: PhoneProduct['cameraLayout'],
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
) {
  const isCar = layout === 'car';
  const isLaptop = layout === 'laptop';
  const distScale = isCar ? 1.18 : isLaptop ? 1.08 : 1.0;
  const yScale = isCar ? 0.62 : isLaptop ? 0.78 : 1.0;
  const yOffset = isCar ? 0.22 : isLaptop ? 0.28 : 0.0;
  const targetYOffset = isCar ? -0.08 : isLaptop ? 0.02 : 0.0;

  const clampFloor = () => {
    if (isLaptop) {
      outPos.y = Math.max(0.14, outPos.y);
      outTarget.y = Math.max(-0.08, outTarget.y);
    } else if (isCar) {
      outPos.y = Math.max(0.18, outPos.y);
      outTarget.y = Math.max(-0.14, outTarget.y);
    }
  };

  // Dedicated side-biased & commercial laptop camera animations
  if (mode === 'laptop-front-focus') {
    // Biased on the front open display & sleek bezel: smooth close front arc + gentle breathing
    const swing = Math.sin(t * 0.72);
    const angle = swing * 0.42;
    const r = 2.88 - Math.abs(swing) * 0.24;
    outPos.set(
      Math.sin(angle) * r,
      0.46 + Math.cos(t * 0.62) * 0.14,
      Math.cos(angle) * r
    );
    outTarget.set(swing * 0.08, 0.14, 0.06);
    clampFloor();
    return;
  }

  if (mode === 'laptop-lid-focus') {
    // Biased on the rear aluminum outer lid & hinge contour
    const swing = Math.sin(t * 0.66);
    const angle = Math.PI + swing * 0.56;
    const r = 2.98 - Math.abs(swing) * 0.22;
    outPos.set(
      Math.sin(angle) * r,
      0.58 + Math.cos(t * 0.58) * 0.18,
      Math.cos(angle) * r
    );
    outTarget.set(swing * 0.06, 0.16, -0.08);
    clampFloor();
    return;
  }

  if (mode === 'laptop-side-ports') {
    // Biased tightly on the slim side wedge profile, USB-C / HDMI ports & hinge seam
    const w = t * 0.76;
    const sway = Math.sin(w);
    outPos.set(
      2.68 + Math.cos(w) * 0.26,
      0.36 + Math.sin(w * 1.15) * 0.16,
      0.24 + sway * 1.02
    );
    outTarget.set(0.32, 0.0, sway * 0.18);
    clampFloor();
    return;
  }

  if (mode === 'laptop-three-quarter') {
    // Biased on the iconic 3/4 angled open studio showcase (display + metallic edge)
    const swing = Math.sin(t * 0.64);
    const angle = 0.76 + swing * 0.44;
    const r = 3.02 + Math.cos(t * 0.54) * 0.28;
    outPos.set(
      Math.sin(angle) * r,
      0.82 + Math.sin(t * 0.72) * 0.24,
      Math.cos(angle) * r
    );
    outTarget.set(0.06 + swing * 0.08, 0.08, 0.04);
    clampFloor();
    return;
  }

  if (mode === 'laptop-keyboard-macro') {
    // Biased intimately over the backlit keyboard deck, trackpad & brushed palm rest
    const w = t * 0.74;
    const glide = Math.sin(w);
    outPos.set(
      glide * 0.96,
      1.38 + Math.cos(w * 0.85) * 0.2,
      1.68 + Math.cos(w) * 0.24
    );
    outTarget.set(glide * 0.24, -0.06, 0.26);
    clampFloor();
    return;
  }

  if (mode === 'laptop-crane-swoop') {
    // Rising architectural crane glide from low-left palm edge up to dramatic high-right reveal
    const phase = (Math.sin(t * 0.56) + 1) * 0.5;
    const angle = -0.82 + phase * 1.72;
    const r = 2.65 + (1 - phase) * 0.58;
    outPos.set(
      Math.sin(angle) * r,
      0.34 + phase * 1.28,
      Math.cos(angle) * r
    );
    outTarget.set((phase - 0.5) * 0.16, 0.06 + phase * 0.08, 0.06);
    clampFloor();
    return;
  }

  if (mode === 'laptop-hinge-glaze') {
    // Sculptural diagonal sweep across the razor-thin top bezel & brushed left/right corners
    const w = t * 0.62;
    const angle = -0.95 + Math.sin(w) * 0.85;
    const r = 2.84 + Math.cos(w * 1.2) * 0.34;
    outPos.set(
      Math.sin(angle) * r,
      0.66 + Math.cos(w) * 0.38,
      Math.cos(angle) * r
    );
    outTarget.set(-0.12 + Math.sin(w) * 0.16, 0.14, 0.02);
    clampFloor();
    return;
  }

  if (mode === 'laptop-dolly-reveal') {
    sampleClosedLoopKeyframes(LAPTOP_COMMERCIAL_KEYS, t / 18, 1.0, 1.0, outPos, outTarget);
    clampFloor();
    return;
  }

  if (mode === 'showcase') {
    sampleClosedLoopKeyframes(PHONE_SHOWCASE_KEYS, t / 24, distScale, yScale, outPos, outTarget);
    outPos.y += yOffset;
    outTarget.y += targetYOffset;
    clampFloor();
    return;
  }

  if (mode === 'edge-corners') {
    sampleClosedLoopKeyframes(PHONE_EDGE_CORNER_KEYS, t / 22, distScale, yScale, outPos, outTarget);
    outPos.y += yOffset;
    outTarget.y += targetYOffset;
    clampFloor();
    return;
  }

  if (mode === 'hero-orbit') {
    const angle = t * 0.42 - 0.35;
    const r = 3.55 * distScale;
    outPos.set(
      Math.sin(angle) * r,
      yOffset + 0.24 + Math.sin(t * 0.55) * 0.36 * yScale,
      Math.cos(angle) * r
    );
    outTarget.set(0, targetYOffset, 0);
    clampFloor();
    return;
  }

  if (mode === 'lens-macro') {
    const w = t * 0.55;
    if (isCar) {
      outPos.set(
        Math.sin(w) * 1.45 + 1.1,
        0.42 + Math.cos(w * 0.8) * 0.22,
        2.55 + Math.cos(w) * 0.55
      );
      outTarget.set(0.18, -0.08, 0.45);
    } else if (isLaptop) {
      // Sweeping macro across display bezel, hinge & backlit keyboard deck
      outPos.set(
        Math.sin(w) * 1.75,
        0.64 + Math.cos(w * 0.9) * 0.26,
        2.35 + Math.cos(w) * 0.48
      );
      outTarget.set(Math.sin(w) * 0.12, 0.1, 0.08);
    } else {
      // Intimate slow sweep across the smartphone rear camera cluster & upper titanium bevel
      outPos.set(
        0.35 + Math.sin(w) * 1.15,
        0.55 + Math.cos(w * 0.75) * 0.36,
        -(2.28 + Math.cos(w) * 0.28)
      );
      outTarget.set(0.14, 0.44, -0.04);
    }
    clampFloor();
    return;
  }

  if (mode === 'low-hero') {
    // Dramatic low-angle flagship commercial glide looking upward along sculpted edges
    const w = t * 0.36;
    const r = 3.15 * distScale;
    const baseLowY = isLaptop ? 0.28 : isCar ? 0.3 : yOffset - 0.68 * yScale;
    outPos.set(
      Math.sin(w) * r,
      baseLowY + Math.sin(w * 2) * (isLaptop || isCar ? 0.14 : 0.28 * yScale),
      Math.cos(w) * r
    );
    outTarget.set(Math.sin(w) * 0.08, targetYOffset + 0.16 * yScale, 0);
    clampFloor();
    return;
  }

  if (mode === 'spiral-reveal') {
    // Helical rising and descending studio reveal from rim level to high showcase angle
    const angle = t * 0.44;
    const wave = Math.sin(t * 0.32);
    const r = (3.45 - Math.abs(wave) * 0.45) * distScale;
    const spiralY =
      isLaptop || isCar
        ? 0.26 + ((wave + 1) * 0.5) * 1.62 * yScale
        : yOffset + wave * 1.45 * yScale;
    outPos.set(
      Math.sin(angle) * r,
      spiralY,
      Math.cos(angle) * r
    );
    outTarget.set(0, targetYOffset + wave * 0.12 * yScale, 0);
    clampFloor();
    return;
  }

  if (mode === 'pendulum-glaze') {
    // Meditative front-surface pendulum sweep catching studio softbox highlights across glass & metal
    const swing = Math.sin(t * 0.44);
    const angle = swing * 0.92;
    const r = (3.25 - Math.abs(swing) * 0.22) * distScale;
    outPos.set(
      Math.sin(angle) * r,
      yOffset + (isLaptop ? 0.48 : 0.18) + Math.cos(t * 0.65) * 0.32 * yScale,
      Math.cos(angle) * r
    );
    outTarget.set(swing * 0.06, targetYOffset + 0.05, 0);
    clampFloor();
    return;
  }

  if (mode === 'top-orbit') {
    // Architectural overhead zenith flyover across top bevels, optics, keyboard deck, or roof line
    const angle = t * 0.38 + 0.4;
    const r = 2.65 * distScale;
    outPos.set(
      Math.sin(angle) * r,
      yOffset + 1.85 * yScale + Math.sin(t * 0.5) * 0.22,
      Math.cos(angle) * r
    );
    outTarget.set(0, targetYOffset + 0.1 * yScale, 0);
    clampFloor();
    return;
  }

  // 'figure-eight' infinity sweep flowing high-front -> side -> rear -> side
  const w = t * 0.46;
  const r = 3.45 * distScale;
  const figY =
    isLaptop || isCar
      ? 0.42 + ((Math.sin(w * 2) + 1) * 0.5) * 1.15 * yScale
      : yOffset + Math.sin(w * 2) * 0.95 * yScale;
  outPos.set(
    Math.sin(w) * r,
    figY,
    Math.cos(w) * r
  );
  outTarget.set(Math.sin(w) * 0.08, targetYOffset + Math.sin(w * 2) * 0.12, 0);
  clampFloor();
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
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

function createRoundedRectPath(width: number, height: number, radius: number, offsetX = 0, offsetY = 0): THREE.Path {
  const path = new THREE.Path();
  const x = offsetX - width / 2;
  const y = offsetY - height / 2;
  path.moveTo(x + radius, y);
  path.lineTo(x + width - radius, y);
  path.quadraticCurveTo(x + width, y, x + width, y + radius);
  path.lineTo(x + width, y + height - radius);
  path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  path.lineTo(x + radius, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - radius);
  path.lineTo(x, y + radius);
  path.quadraticCurveTo(x, y, x + radius, y);
  return path;
}

function normalizeShapeUVs(geo: THREE.ShapeGeometry, w: number, h: number) {
  const uvAttr = geo.attributes.uv;
  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvAttr.setXY(i, (px + w / 2) / w, (py + h / 2) / h);
  }
  uvAttr.needsUpdate = true;
}

const S24_WALLPAPER_URL =
  '/assets/aistudio/samsung_s24_ultra_wallpaper_pattern_no_264_b_by_rix_wn_dic289z-fullview_3e8050ca.jpg';

function drawLockScreenOverlay(ctx: CanvasRenderingContext2D, W: number, H: number, brand: string) {
  // Subtle top/bottom vignette so One UI typography stays razor-sharp against silver & cyan spheres
  const topScrim = ctx.createLinearGradient(0, 0, 0, 720);
  topScrim.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  topScrim.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, W, 720);

  const botScrim = ctx.createLinearGradient(0, H - 460, 0, H);
  botScrim.addColorStop(0, 'rgba(0, 0, 0, 0)');
  botScrim.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
  ctx.fillStyle = botScrim;
  ctx.fillRect(0, H - 460, W, 460);

  // 1. Top Status Bar (flanking Infinity-O punch hole)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.font = '600 28px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MTN UG · 5G', 56, 72);

  // Right status icons: Signal bars + Wi-Fi arcs + 94% Battery pill
  const barX = 768;
  for (let i = 0; i < 4; i++) {
    const bh = 8 + i * 5;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fillRect(barX + i * 8, 72 - bh, 5, bh);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(826, 70, 14, Math.PI * 1.25, Math.PI * 1.75);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(826, 70, 8, Math.PI * 1.25, Math.PI * 1.75);
  ctx.stroke();
  ctx.fillRect(824, 68, 4, 4);

  // One UI pill battery icon + 94%
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('94%', 914, 72);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(924, 50, 44, 24, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(928, 54, 34, 16, 3);
  ctx.fill();
  ctx.fillRect(969, 57, 4, 10);
  ctx.restore();

  // 2. Padlock icon centered above clock
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, 198, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 17, 200, 34, 26, 6);
  ctx.fill();
  ctx.restore();

  // 3. Large Crisp One UI 6.1 Lock Screen Clock + Date
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '300 218px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('09:41', W / 2, 438);

  ctx.shadowBlur = 12;
  ctx.font = '500 38px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
  ctx.fillText('Fri, Dec 5', W / 2, 502);
  ctx.restore();

  // 4. Authentic Samsung One UI Lock Screen Widgets Row (Weather + Device Battery)
  ctx.save();
  const widgetY = 548;
  // Left Weather Widget Pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(142, widgetY, 356, 108, 28);
  ctx.fill();
  ctx.stroke();

  // Sun + cloud icon inside weather widget
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(198, widgetY + 48, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(214, widgetY + 60, 14, 0, Math.PI * 2);
  ctx.arc(198, widgetY + 63, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('24°C', 246, widgetY + 48);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Kampala · Clear', 246, widgetY + 80);

  // Right Battery / Galaxy Ring Widget Pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.roundRect(524, widgetY, 356, 108, 28);
  ctx.fill();
  ctx.stroke();

  // Circular battery progress arc
  const ringCx = 582;
  const ringCy = widgetY + 54;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, 25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.94);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('94', ringCx, ringCy + 6);

  ctx.textAlign = 'left';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(brand === 'Samsung' ? 'S24 Ultra' : brand, 626, widgetY + 48);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('5,000 mAh · S Pen', 626, widgetY + 80);
  ctx.restore();

  // 5. Compact One UI Lock Screen Notification Pills
  const notifications = [
    { app: 'Messages', msg: 'OptiTech Store: Ready for pickup', dot: '#38bdf8', y: 702 },
    { app: 'Calendar', msg: '10:30 · S24 Ultra 3D Inspection', dot: '#34d399', y: 794 },
  ];
  notifications.forEach((n) => {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 28, 0.56)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(142, n.y, 738, 76, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = n.dot;
    ctx.beginPath();
    ctx.arc(186, n.y + 38, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(n.app, 218, n.y + 33);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(n.msg, 218, n.y + 60);
    ctx.restore();
  });

  // 6. Ultrasonic In-Display Fingerprint Sensor Glyph
  ctx.save();
  const fpX = W / 2;
  const fpY = 1710;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(fpX, fpY, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  [12, 21, 30, 39].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(fpX, fpY + 4, r, Math.PI * (0.88 + idx * 0.04), Math.PI * (2.12 - idx * 0.04));
    ctx.stroke();
  });
  ctx.restore();

  // 7. Bottom-Left Phone & Bottom-Right Camera Lock Screen Shortcuts
  const drawShortcut = (cx: number, cy: number, kind: 'phone' | 'camera') => {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.54)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    if (kind === 'phone') {
      ctx.beginPath();
      ctx.arc(cx + 4, cy + 4, 16, Math.PI * 0.92, Math.PI * 1.58);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 17, cy - 12, 10, 12, 3);
      ctx.roundRect(cx + 3, cy + 8, 12, 10, 3);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(cx - 19, cy - 13, 38, 28, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 8, cy - 19, 16, 6, 2);
      ctx.fill();
    }
    ctx.restore();
  };
  drawShortcut(106, H - 112, 'phone');
  drawShortcut(W - 106, H - 112, 'camera');

  // 8. Swipe to Unlock + Gesture Indicator
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Swipe to unlock', W / 2, H - 114);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 140, H - 46, 280, 10, 5);
  ctx.fill();
  ctx.restore();
}

// Render product-authentic Lock Screen wallpaper texture (supports captured Lockscreen Screenshot!)
function createWallpaperTexture(
  productId: string,
  brand: string,
  accentColor: string,
  maxAnisotropy: number,
  onLoaded?: () => void,
  customLockscreenUrl?: string
): { texture: THREE.CanvasTexture; cancel: () => void } {
  if (!customLockscreenUrl) {
    if (productId === 'iphone-11-pro-max') {
      return { texture: createIPhone11WallpaperTexture(maxAnisotropy), cancel: () => {} };
    }
    if (productId === 'tecno-camon-20') {
      return { texture: createTecnoCamon20WallpaperTexture(maxAnisotropy), cancel: () => {} };
    }
  }

  // Compressed 512x1024 canvas (75% less VRAM & upload cost) scaled transparently to 1024x2048 draw coordinates
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const W = 1024;
  const H = 2048;

  const paintFallbackBackground = () => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const upperOrb = ctx.createRadialGradient(480, 560, 40, 512, 600, 420);
    upperOrb.addColorStop(0, '#c2c5ca');
    upperOrb.addColorStop(0.6, '#585c64');
    upperOrb.addColorStop(1, '#08090c');
    ctx.fillStyle = upperOrb;
    ctx.beginPath();
    ctx.arc(512, 620, 400, 0, Math.PI * 2);
    ctx.fill();

    const lowerOrb = ctx.createRadialGradient(460, 1380, 40, 520, 1380, 430);
    lowerOrb.addColorStop(0, '#38bdf8');
    lowerOrb.addColorStop(0.5, '#0284c7');
    lowerOrb.addColorStop(0.82, '#1d4ed8');
    lowerOrb.addColorStop(1, '#020617');
    ctx.fillStyle = lowerOrb;
    ctx.beginPath();
    ctx.arc(512, 1390, 420, 0, Math.PI * 2);
    ctx.fill();
  };

  paintFallbackBackground();
  if (!customLockscreenUrl) {
    drawLockScreenOverlay(ctx, W, H, brand);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 4);

  let cancelled = false;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (cancelled) return;
    const imgRatio = img.width / img.height;
    const targetRatio = W / H;
    let drawW = W;
    let drawH = H;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > targetRatio) {
      drawH = H;
      drawW = H * imgRatio;
      offsetX = (W - drawW) / 2;
    } else {
      drawW = W;
      drawH = W / imgRatio;
      offsetY = (H - drawH) / 2;
    }

    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Only draw procedural S24 lockscreen overlay when using the raw wallpaper asset
    if (!customLockscreenUrl) {
      if (productId !== 's24-ultra' && accentColor) {
        ctx.fillStyle = `${accentColor}12`;
        ctx.fillRect(0, 0, W, H);
      }
      drawLockScreenOverlay(ctx, W, H, brand);
    }
    tex.needsUpdate = true;
    onLoaded?.();
  };
  img.src = customLockscreenUrl || S24_WALLPAPER_URL;

  return {
    texture: tex,
    cancel: () => {
      cancelled = true;
    },
  };
}

// Brushed Titanium Grade 5 micro-grain roughness + bump map pair (compressed 128px for fast mount)
function createBrushedMetalMaps(maxAnisotropy: number): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 128;
  rCanvas.height = 128;
  const rCtx = rCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 128;
  bCanvas.height = 128;
  const bCtx = bCanvas.getContext('2d')!;

  for (let y = 0; y < 128; y++) {
    const wave = Math.sin(y * 1.9) * 12 + Math.cos(y * 0.7) * 7 + ((y * 53) % 18);
    const rv = Math.min(255, Math.max(24, Math.floor(60 + wave)));
    const bv = Math.min(255, Math.max(0, Math.floor(124 + wave * 1.3)));
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, 128, 1);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, 128, 1);
  }

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 8);
  roughnessMap.anisotropy = Math.min(maxAnisotropy, 4);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 8);
  bumpMap.anisotropy = Math.min(maxAnisotropy, 4);

  return { roughnessMap, bumpMap };
}

// Fine bead-blasted frosted glass roughness map (compressed 128px)
function createFrostedGlassRoughnessMap(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(128, 128);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const h = (((i * 2654435761) >>> 22) & 23) - 11;
    const v = Math.min(255, Math.max(150, 178 + h));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 8);
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  return tex;
}

// Satin frosted glass / textured back panel (compressed 256x512 scaled cleanly)
function createBackGlassTexture(
  productId: string,
  baseHex: string,
  brand: string,
  maxAnisotropy: number,
  customBackTextureUrl?: string,
  onLoaded?: () => void
): THREE.CanvasTexture {
  if (!customBackTextureUrl && productId === 'tecno-camon-20') {
    return createTecnoBackTexture(maxAnisotropy);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);

  const base = new THREE.Color(baseHex);
  const lighter = base.clone().offsetHSL(0, -0.02, 0.09).getStyle();
  const mid = base.getStyle();
  const darker = base.clone().offsetHSL(0, 0.01, -0.09).getStyle();

  const grad = ctx.createLinearGradient(0, 0, 512, 1024);
  grad.addColorStop(0, lighter);
  grad.addColorStop(0.45, mid);
  grad.addColorStop(1, darker);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  const sheen = ctx.createRadialGradient(140, 220, 20, 240, 420, 500);
  sheen.addColorStop(0, 'rgba(255, 250, 242, 0.14)');
  sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 1024);

  if (!customBackTextureUrl) {
    ctx.save();
    ctx.fillStyle = 'rgba(42, 38, 34, 0.44)';
    ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const label = brand.toUpperCase().split('').join(' ');
    ctx.fillText(label, 256, 848);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  if (customBackTextureUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, 512, 1024);
      ctx.drawImage(img, 0, 0, 512, 1024);
      tex.needsUpdate = true;
      onLoaded?.();
    };
    img.src = customBackTextureUrl;
  }

  return tex;
}

// Realistic Dark Optical Camera Iris matching exact artifact obsidian/navy/slate hues
function createCameraLensTexture(
  kind: 'main' | 'periscope' | 'laser' = 'main',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);

  // Deep obsidian matte camera housing base
  ctx.fillStyle = '#050608';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle concentric gunmetal-charcoal anti-reflective baffle rings (visible like artifact)
  for (let r = 122; r > 44; r -= 8) {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 16 === 0 ? 'rgba(92, 98, 112, 0.24)' : 'rgba(6, 7, 10, 0.95)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // Distinct gunmetal inner aperture ring matching middle/top lenses in artifact
  if (kind !== 'laser') {
    ctx.beginPath();
    ctx.arc(128, 128, 74, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(130, 138, 152, 0.34)';
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  if (kind === 'periscope') {
    // Deep charcoal-indigo circular perimeter + subtle dark periscope prism pupil inside
    const bg = ctx.createRadialGradient(128, 128, 10, 128, 128, 72);
    bg.addColorStop(0, '#0d1526');
    bg.addColorStop(0.65, '#070b14');
    bg.addColorStop(1, '#030407');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 70, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dark recessed rectangular periscope element
    ctx.fillStyle = 'rgba(18, 28, 48, 0.72)';
    ctx.fillRect(92, 98, 72, 60);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(92, 98, 72, 60);

    // Subtle optical blue-slate reflection glint on prism glass
    ctx.fillStyle = 'rgba(191, 219, 254, 0.34)';
    ctx.beginPath();
    ctx.ellipse(110, 110, 10, 4, -Math.PI / 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'laser') {
    // Pure deep jet-black Laser AF sensor with subtle cool-slate arc glint (no red/pink)
    const bg = ctx.createRadialGradient(124, 122, 4, 128, 128, 68);
    bg.addColorStop(0, '#141821');
    bg.addColorStop(0.55, '#07090d');
    bg.addColorStop(1, '#020204');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 66, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(186, 198, 218, 0.28)';
    ctx.beginPath();
    ctx.ellipse(108, 106, 8, 3.2, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Deep smoky navy-indigo optical pupil matching artifact main & telephoto lenses
    const pupil = ctx.createRadialGradient(118, 116, 4, 128, 128, 64);
    pupil.addColorStop(0, '#22365c');
    pupil.addColorStop(0.32, '#13213d');
    pupil.addColorStop(0.68, '#090e1a');
    pupil.addColorStop(1, '#020306');
    ctx.fillStyle = pupil;
    ctx.beginPath();
    ctx.arc(128, 128, 62, 0, Math.PI * 2);
    ctx.fill();

    // Inner aperture diaphragm bevel
    ctx.beginPath();
    ctx.arc(128, 128, 42, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Natural studio optical lens reflection crescent
    ctx.fillStyle = 'rgba(226, 236, 252, 0.48)';
    ctx.beginPath();
    ctx.ellipse(105, 103, 11, 4.5, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.ellipse(152, 152, 6.5, 2.8, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Flush Dual-Tone Warm Pearl LED Flash texture
function createFlashTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(58, 56, 4, 64, 64, 60);
  grad.addColorStop(0, '#f8f2e4');
  grad.addColorStop(0.55, '#dfd6c2');
  grad.addColorStop(0.88, '#b8ae99');
  grad.addColorStop(1, '#7a7265');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Realistic 3K Twill Woven Carbon Fiber Albedo + Bump + Roughness Map Trio
function createCarbonFiberMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 128;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const actx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = size;
  rough.height = size;
  const rctx = rough.getContext('2d')!;

  actx.fillStyle = '#0c0e14';
  actx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#383838';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#888888';
  rctx.fillRect(0, 0, size, size);

  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const ix = x / cell;
      const iy = y / cell;
      const twill = (ix + iy) % 4 < 2;

      const ag = twill
        ? actx.createLinearGradient(x, y, x + cell, y)
        : actx.createLinearGradient(x, y, x, y + cell);
      if (twill) {
        ag.addColorStop(0, '#141722');
        ag.addColorStop(0.5, '#3b4358');
        ag.addColorStop(1, '#12151f');
      } else {
        ag.addColorStop(0, '#0d1017');
        ag.addColorStop(0.5, '#272d3d');
        ag.addColorStop(1, '#0b0e14');
      }
      actx.fillStyle = ag;
      actx.fillRect(x, y, cell - 0.5, cell - 0.5);

      actx.fillStyle = 'rgba(255,255,255,0.07)';
      if (twill) {
        actx.fillRect(x, y + 2, cell, 1);
        actx.fillRect(x, y + 5, cell, 1);
      } else {
        actx.fillRect(x + 2, y, 1, cell);
        actx.fillRect(x + 5, y, 1, cell);
      }

      const bg = twill
        ? bctx.createLinearGradient(x, y, x + cell, y)
        : bctx.createLinearGradient(x, y, x, y + cell);
      bg.addColorStop(0, '#2c2c2c');
      bg.addColorStop(0.5, '#e8e8e8');
      bg.addColorStop(1, '#2c2c2c');
      bctx.fillStyle = bg;
      bctx.fillRect(x, y, cell - 0.4, cell - 0.4);

      rctx.fillStyle = twill ? '#626262' : '#a8a8a8';
      rctx.fillRect(x, y, cell - 0.4, cell - 0.4);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 18);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(9, 18);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(9, 18);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.5, 'rgba(10, 15, 35, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const Phone3DCanvasInner: React.FC<Phone3DCanvasProps> = ({
  product,
  cameraPreset = 'hero',
  presetNonce = 0,
  cameraMotion = 'off',
  studioBackground = 'obsidian',
  onUserInteract,
  onOrbitDragChange,
  showSPen = false,
  dualShowcase = false,
  casePattern = 'none',
  caseColorHex = '#1b1e28',
  hasScreenGuard = false,
  screenGuardStyle = 'glass-9h',
  hasLensProtector = false,
  lensProtectorStyle = 'titanium',
  hasKeyboardSkin = false,
  hasCoolingStand = false,
  showCharger = false,
  chargerPluggedIn = true,
  chargerStyle = 'cable',
  chargerAccentHex = '#38bdf8',
  carFrontBumper = 'none',
  carRearBumper = 'none',
  carTyreStyle = 'none',
  carRimStyle = 'none',
  carAeroStyle = 'none',
  carWindowTint = false,
  showAirPods = false,
  airPodsColorHex = '#f8fafc',
  airPodsStyle = 'pro',
  faultInspectMode = false,
  faults,
  arMode = false,
  autoRotate = false,
  showRetailLaptopDesk = false,
  laptopShopEnv = 'luxury-boutique',
  showCarBondEnvironment = false,
  carShopEnv = 'kampala-bond',
  interactive = true,
  paused = false,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    cameraPreset,
    cameraMotion,
    studioBackground,
    onUserInteract,
    onOrbitDragChange,
    showSPen,
    dualShowcase,
    casePattern,
    caseColorHex,
    hasScreenGuard,
    screenGuardStyle,
    hasLensProtector,
    lensProtectorStyle,
    hasKeyboardSkin,
    hasCoolingStand,
    showCharger,
    chargerPluggedIn,
    chargerStyle,
    chargerAccentHex,
    carFrontBumper,
    carRearBumper,
    carTyreStyle,
    carRimStyle,
    carAeroStyle,
    carWindowTint,
    showAirPods,
    airPodsColorHex,
    airPodsStyle,
    faultInspectMode,
    faults,
    arMode,
    autoRotate,
    showRetailLaptopDesk,
    laptopShopEnv,
    showCarBondEnvironment,
    carShopEnv,
    paused,
    product,
  });
  stateRef.current = {
    cameraPreset,
    cameraMotion,
    studioBackground,
    onUserInteract,
    onOrbitDragChange,
    showSPen,
    dualShowcase,
    casePattern,
    caseColorHex,
    hasScreenGuard,
    screenGuardStyle,
    hasLensProtector,
    lensProtectorStyle,
    hasKeyboardSkin,
    hasCoolingStand,
    showCharger,
    chargerPluggedIn,
    chargerStyle,
    chargerAccentHex,
    carFrontBumper,
    carRearBumper,
    carTyreStyle,
    carRimStyle,
    carAeroStyle,
    carWindowTint,
    showAirPods,
    airPodsColorHex,
    airPodsStyle,
    faultInspectMode,
    faults,
    arMode,
    autoRotate,
    showRetailLaptopDesk,
    laptopShopEnv,
    showCarBondEnvironment,
    carShopEnv,
    paused,
    product,
  };

  const sceneApiRef = useRef<{
    applyVisuals: () => void;
    triggerPresetTransition: (preset: CameraPreset) => void;
    setCameraMotionMode: (mode: CameraMotionMode) => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 160);
    const height = Math.max(container.clientHeight, 220);

    const getPresetTarget = (preset: CameraPreset, isDual: boolean) => {
      const p = stateRef.current.product;
      if (isLaptopProduct(p)) return LAPTOP_CAMERA_PRESETS[preset];
      if (isCarProduct(p)) return CAR_CAMERA_PRESETS[preset];
      if (preset === 'hero' && !isDual) {
        return SINGLE_HERO_PRESET;
      }
      return CAMERA_PRESETS[preset];
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 40);
    const startLayout = stateRef.current.product.cameraLayout;
    const startDual =
      startLayout === 's24-ultra' &&
      stateRef.current.dualShowcase &&
      stateRef.current.cameraPreset === 'hero' &&
      !stateRef.current.autoRotate &&
      stateRef.current.casePattern === 'none';
    const initialPreset = getPresetTarget(stateRef.current.cameraPreset, startDual);
    camera.position.set(...initialPreset.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.08).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;
    pmremGenerator.dispose();

    // Balanced Natural Studio Rig (high-angle sculpting + gentle grazing edge rims, zero flat white glare)
    const hemiLight = new THREE.HemisphereLight(0xebe5da, 0x1a1815, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e9, 1.15);
    keyLight.position.set(2.8, 4.4, 2.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 11;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9d2c7, 0.85);
    rimLight.position.set(-3.2, 2.2, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xebe5dc, 0.52);
    fillLight.position.set(-1.6, -1.2, 2.8);
    scene.add(fillLight);

    // Dynamic Red-Danger Fault Diagnostic PointLight (intensity 0 unless faultInspectMode is active)
    const dangerLight = new THREE.PointLight(0xff1f34, 0, 6.5);
    dangerLight.position.set(0.4, 0.35, 2.1);
    scene.add(dangerLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      // Grazing side rim strips only (sculpts chamfered titanium rails without blowing out flat glass panels)
      const softboxLeft = new THREE.RectAreaLight(0xfff7ec, 0.9, 1.0, 3.2);
      softboxLeft.position.set(-3.2, 0.6, 0.4);
      softboxLeft.lookAt(0, 0, 0);
      scene.add(softboxLeft);

      const softboxRight = new THREE.RectAreaLight(0xe5e0d8, 0.75, 1.0, 3.2);
      softboxRight.position.set(3.2, 0.5, -0.4);
      softboxRight.lookAt(0, 0, 0);
      scene.add(softboxRight);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = interactive;
    controls.enableRotate = interactive;
    controls.minDistance = 1.75;
    controls.maxDistance = 6.2;
    controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate && stateRef.current.cameraMotion === 'off';
    controls.autoRotateSpeed = 1.5;
    controls.target.set(...initialPreset.target);
    controls.update();

    // Procedural PBR Textures + Custom Scanned Textures
    const initLockUrl =
      stateRef.current.product.craftedUI?.lockscreenScreenshotUrl ||
      stateRef.current.product.scanAssets?.frontTextureUrl;
    const initBackUrl = stateRef.current.product.scanAssets?.backTextureUrl;

    let wallpaperHandle = createWallpaperTexture(
      stateRef.current.product.id,
      stateRef.current.product.brand,
      stateRef.current.product.accentColor,
      maxAnisotropy,
      () => requestRender(),
      initLockUrl
    );
    let wallpaperTex = wallpaperHandle.texture;
    const { roughnessMap: brushedRoughMap, bumpMap: brushedBumpMap } = createBrushedMetalMaps(maxAnisotropy);
    const frostedRoughMap = createFrostedGlassRoughnessMap(maxAnisotropy);
    let backGlassTex = createBackGlassTexture(
      stateRef.current.product.id,
      stateRef.current.product.backColor,
      stateRef.current.product.brand,
      maxAnisotropy,
      initBackUrl,
      () => requestRender()
    );
    const lensTex = createCameraLensTexture('main', maxAnisotropy);
    const periscopeLensTex = createCameraLensTexture('periscope', maxAnisotropy);
    const laserLensTex = createCameraLensTexture('laser', maxAnisotropy);
    const flashTex = createFlashTexture(maxAnisotropy);
    const { map: carbonTex, bumpMap: carbonBump, roughnessMap: carbonRough } = createCarbonFiberMaps(maxAnisotropy);
    const shadowTex = createContactShadowTexture();

    const showcaseGroup = new THREE.Group();
    scene.add(showcaseGroup);

    const phoneW = 0.94;
    const phoneH = 1.98;
    const phoneD = 0.092;
    const cornerR = 0.014; // Sharp boxy Samsung Galaxy S24 Ultra corners matching artifact

    // Shared Hardware Geometries & Materials
    const frameShape = createRoundedRectShape(phoneW, phoneH, cornerR);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: phoneD,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 10,
    });
    frameGeo.center();
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.product.chassisColor),
      metalness: 0.85,
      roughness: 0.34,
      roughnessMap: brushedRoughMap,
      bumpMap: brushedBumpMap,
      bumpScale: 0.0022,
      envMapIntensity: 0.78,
      anisotropy: 0.75,
    });

    const frontBezelShape = createRoundedRectShape(phoneW - 0.012, phoneH - 0.012, Math.max(0.006, cornerR - 0.003));
    const frontBezelGeo = new THREE.ShapeGeometry(frontBezelShape, 12);
    const frontBezelMat = new THREE.MeshPhysicalMaterial({
      color: 0x060709,
      roughness: 0.24,
      metalness: 0.05,
      envMapIntensity: 0.35,
    });

    const dispW = phoneW - 0.044;
    const dispH = phoneH - 0.044;
    const screenShape = createRoundedRectShape(dispW, dispH, 0.007);
    const screenGeo = new THREE.ShapeGeometry(screenShape, 12);
    normalizeShapeUVs(screenGeo, dispW, dispH);
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: wallpaperTex,
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.16,
      clearcoatRoughness: 0.18,
      reflectivity: 0.26,
      envMapIntensity: 0.22,
      emissive: new THREE.Color('#eef4ff'),
      emissiveMap: wallpaperTex,
      emissiveIntensity: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const screenGuardGeo = new THREE.ShapeGeometry(
      createRoundedRectShape(phoneW - 0.026, phoneH - 0.026, 0.008),
      12
    );
    const screenGuardMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 0.65,
      envMapIntensity: 0.48,
      depthWrite: false,
    });

    const guardBorderShape = createRoundedRectShape(phoneW - 0.024, phoneH - 0.024, 0.009);
    guardBorderShape.holes.push(createRoundedRectPath(phoneW - 0.042, phoneH - 0.042, 0.006, 0, 0));
    const screenGuardBorderGeo = new THREE.ShapeGeometry(guardBorderShape, 12);
    const screenGuardBorderMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });

    const selfieRingGeo = new THREE.RingGeometry(0.0155, 0.0185, 28);
    const selfieRingMat = new THREE.MeshStandardMaterial({ color: 0x07080c, metalness: 0.5, roughness: 0.4 });
    const selfieGlassGeo = new THREE.CircleGeometry(0.0155, 28);
    const selfieGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x05070c,
      roughness: 0.08,
      clearcoat: 0.5,
      envMapIntensity: 0.4,
      iridescence: 0.55,
    });
    const earpieceGeo = new THREE.BoxGeometry(0.145, 0.005, 0.003);
    const earpieceMat = new THREE.MeshStandardMaterial({ color: 0x080a0f, roughness: 0.92 });

    const backW = phoneW - 0.016;
    const backH = phoneH - 0.016;
    const backShape = createRoundedRectShape(backW, backH, Math.max(0.006, cornerR - 0.003));
    const backGeo = new THREE.ShapeGeometry(backShape, 12);
    normalizeShapeUVs(backGeo, backW, backH);
    const bUv = backGeo.attributes.uv;
    for (let i = 0; i < bUv.count; i++) {
      bUv.setX(i, 1 - bUv.getX(i));
    }
    const backMat = new THREE.MeshPhysicalMaterial({
      map: backGlassTex,
      metalness: 0.12,
      roughness: 0.72,
      roughnessMap: frostedRoughMap,
      envMapIntensity: 0.42,
      reflectivity: 0.28,
    });

    const buttonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.product.chassisColor),
      metalness: 0.88,
      roughness: 0.28,
      envMapIntensity: 0.75,
      anisotropy: 0.7,
    });
    const powerBtnGeo = new THREE.BoxGeometry(0.013, 0.13, 0.024);
    const volBtnGeo = new THREE.BoxGeometry(0.013, 0.27, 0.024);
    const antennaMat = new THREE.MeshStandardMaterial({ color: 0x57524b, roughness: 0.68, metalness: 0.12 });
    const portDarkMat = new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.85, metalness: 0.2 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.35 });

    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xc0b8ab,
      metalness: 0.86,
      roughness: 0.28,
      roughnessMap: brushedRoughMap,
      envMapIntensity: 0.75,
      anisotropy: 0.75,
    });
    const innerStepMat = new THREE.MeshStandardMaterial({
      color: 0x060709,
      metalness: 0.35,
      roughness: 0.62,
      envMapIntensity: 0.3,
      side: THREE.DoubleSide,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      map: lensTex,
      color: 0xffffff,
      metalness: 0.06,
      roughness: 0.12,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.4,
      iridescence: 0.3,
      iridescenceIOR: 1.38,
    });
    const periscopeLensMat = new THREE.MeshPhysicalMaterial({
      map: periscopeLensTex,
      color: 0xffffff,
      metalness: 0.06,
      roughness: 0.12,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.4,
      iridescence: 0.25,
    });
    const laserGlassMat = new THREE.MeshPhysicalMaterial({
      map: laserLensTex,
      color: 0xffffff,
      metalness: 0.04,
      roughness: 0.16,
      clearcoat: 0.35,
      envMapIntensity: 0.35,
    });
    const convexGlassCoverMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
      roughness: 0.08,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.35,
      depthWrite: false,
    });
    const lensProtectorMat = new THREE.MeshPhysicalMaterial({
      color: 0x60a5fa,
      metalness: 0.94,
      roughness: 0.12,
      clearcoat: 0.85,
    });
    const flashMat = new THREE.MeshStandardMaterial({
      map: flashTex,
      color: 0xffffff,
      emissive: 0xdfd4b8,
      emissiveIntensity: 0.1,
      roughness: 0.32,
      metalness: 0.05,
    });

    // Exact S24 Ultra Camera Array coordinates & sizes matched to artifact
    const mainLenses: Array<[number, number, number, 'wide' | 'periscope' | 'ultrawide']> = [
      [0.235, 0.72, 0.095, 'ultrawide'],
      [0.235, 0.495, 0.095, 'wide'],
      [0.235, 0.27, 0.095, 'periscope'],
    ];
    const subLenses: Array<[number, number, number, 'laser' | 'tele3x']> = [
      [0.04, 0.68, 0.056, 'laser'],
      [0.04, 0.375, 0.056, 'tele3x'],
    ];

    const protectorRings: THREE.Mesh[] = [];
    const s24OnlyMeshes: THREE.Object3D[] = [];
    const iphoneOnlyMeshes: THREE.Object3D[] = [];
    const tecnoOnlyMeshes: THREE.Object3D[] = [];
    const verticalPillMeshes: THREE.Object3D[] = [];
    const punchHoleMeshes: THREE.Object3D[] = [];

    function populatePhoneHardware(targetGroup: THREE.Group, includeScreenGuardAndProtectors: boolean) {
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.castShadow = !isSoftwareGl;
      frameMesh.receiveShadow = !isSoftwareGl;
      targetGroup.add(frameMesh);

      const frontBezelMesh = new THREE.Mesh(frontBezelGeo, frontBezelMat);
      frontBezelMesh.position.z = phoneD / 2 + 0.0095;
      targetGroup.add(frontBezelMesh);

      const screenMesh = new THREE.Mesh(screenGeo, screenMat);
      screenMesh.position.z = phoneD / 2 + 0.0105;
      targetGroup.add(screenMesh);

      // Punch-hole selfie cam (Samsung S24 Ultra & Tecno Camon 20)
      const selfieCamRing = new THREE.Mesh(selfieRingGeo, selfieRingMat);
      selfieCamRing.position.set(0, phoneH / 2 - 0.058, phoneD / 2 + 0.0115);
      const selfieCamGlass = new THREE.Mesh(selfieGlassGeo, selfieGlassMat);
      selfieCamGlass.position.set(0, phoneH / 2 - 0.058, phoneD / 2 + 0.0118);
      const earpieceSlit = new THREE.Mesh(earpieceGeo, earpieceMat);
      earpieceSlit.position.set(0, phoneH / 2 - 0.011, phoneD / 2 + 0.011);
      targetGroup.add(selfieCamRing, selfieCamGlass, earpieceSlit);
      punchHoleMeshes.push(selfieCamRing, selfieCamGlass);

      // Authentic iPhone 11 Pro Max Wide Front Notch + Face ID sensor array
      const notchGroup = new THREE.Group();
      const notchBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.064, 0.005), frontBezelMat);
      notchBar.position.set(0, phoneH / 2 - 0.044, phoneD / 2 + 0.0116);
      const notchSpeaker = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.009, 0.004), earpieceMat);
      notchSpeaker.position.set(0, phoneH / 2 - 0.036, phoneD / 2 + 0.0145);
      const notchCam = new THREE.Mesh(new THREE.CircleGeometry(0.014, 24), selfieGlassMat);
      notchCam.position.set(0.11, phoneH / 2 - 0.046, phoneD / 2 + 0.0145);
      notchGroup.add(notchBar, notchSpeaker, notchCam);
      targetGroup.add(notchGroup);
      iphoneOnlyMeshes.push(notchGroup);

      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -(phoneD / 2 + 0.0095);
      targetGroup.add(backMesh);

      // Right-edge tactile buttons
      const powerBtn = new THREE.Mesh(powerBtnGeo, buttonMat);
      powerBtn.position.set(phoneW / 2 + 0.0075, 0.16, 0);
      const volBtn = new THREE.Mesh(volBtnGeo, buttonMat);
      volBtn.position.set(phoneW / 2 + 0.0075, 0.45, 0);
      targetGroup.add(powerBtn, volBtn);

      // Polymer antenna breaks
      const antPositions = [
        [phoneW / 2 + 0.006, 0.78, 0, 0.005, 0.013, phoneD * 0.8],
        [phoneW / 2 + 0.006, -0.78, 0, 0.005, 0.013, phoneD * 0.8],
        [-(phoneW / 2 + 0.006), 0.78, 0, 0.005, 0.013, phoneD * 0.8],
        [-(phoneW / 2 + 0.006), -0.78, 0, 0.005, 0.013, phoneD * 0.8],
      ];
      antPositions.forEach(([ax, ay, az, aw, ah, ad]) => {
        const ant = new THREE.Mesh(new THREE.BoxGeometry(aw, ah, ad), antennaMat);
        ant.position.set(ax, ay, az);
        targetGroup.add(ant);
      });

      // Bottom ports & S-Pen slot outline
      const usbcPort = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.034), portDarkMat);
      usbcPort.position.set(0, -(phoneH / 2 + 0.007), 0);
      const usbcTongue = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.005, 0.009), tongueMat);
      usbcTongue.position.set(0, -(phoneH / 2 + 0.0075), 0);
      const speakerSlot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.008, 0.012), portDarkMat);
      speakerSlot.position.set(0.2, -(phoneH / 2 + 0.007), 0);
      const spenDockCap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.009, 0.03), buttonMat);
      spenDockCap.position.set(-0.31, -(phoneH / 2 + 0.007), 0);
      targetGroup.add(usbcPort, usbcTongue, speakerSlot, spenDockCap);
      s24OnlyMeshes.push(spenDockCap);

      // 1) Rear S24 Ultra Camera Group
      const cameraGroup = new THREE.Group();
      cameraGroup.position.z = -(phoneD / 2 + 0.0095);
      targetGroup.add(cameraGroup);
      s24OnlyMeshes.push(cameraGroup);

      [...mainLenses, ...subLenses].forEach(([cx, cy, r, kind]) => {
        const baseGroove = new THREE.Mesh(
          new THREE.RingGeometry(r * 1.0, r * 1.075, 44),
          innerStepMat
        );
        baseGroove.rotation.y = Math.PI;
        baseGroove.position.set(cx, cy, -0.001);
        cameraGroup.add(baseGroove);

        const outerCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r * 1.02, 0.026, 48, 1, true),
          outerRingMat
        );
        outerCollar.rotation.x = Math.PI / 2;
        outerCollar.position.set(cx, cy, -0.013);
        cameraGroup.add(outerCollar);

        const collarTopRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.87, r, 48), outerRingMat);
        collarTopRing.rotation.y = Math.PI;
        collarTopRing.position.set(cx, cy, -0.026);
        cameraGroup.add(collarTopRing);

        const bevelRim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, 0.005, 14, 48), outerRingMat);
        bevelRim.position.set(cx, cy, -0.0262);
        cameraGroup.add(bevelRim);

        const innerBarrel = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.87, r * 0.82, 0.024, 40, 1, true),
          innerStepMat
        );
        innerBarrel.rotation.x = Math.PI / 2;
        innerBarrel.position.set(cx, cy, -0.014);
        cameraGroup.add(innerBarrel);

        const irisMat =
          kind === 'laser'
            ? laserGlassMat
            : kind === 'periscope'
            ? periscopeLensMat
            : lensGlassMat;
        const irisDisc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.83, 44), irisMat);
        irisDisc.rotation.y = Math.PI;
        irisDisc.position.set(cx, cy, -0.022);
        cameraGroup.add(irisDisc);

        const glassCoverGeo = new THREE.SphereGeometry(r * 0.84, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.34);
        const glassCover = new THREE.Mesh(glassCoverGeo, convexGlassCoverMat);
        glassCover.rotation.x = -Math.PI / 2;
        glassCover.scale.set(1, 1, 0.16);
        glassCover.position.set(cx, cy, -0.017);
        cameraGroup.add(glassCover);

        if (includeScreenGuardAndProtectors) {
          const guard = new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, 0.012, 14, 36), lensProtectorMat);
          guard.position.set(cx, cy, -0.029);
          guard.visible = false;
          cameraGroup.add(guard);
          protectorRings.push(guard);
        }
      });

      const flash = new THREE.Mesh(new THREE.CircleGeometry(0.024, 28), flashMat);
      flash.rotation.y = Math.PI;
      flash.position.set(0.04, 0.535, -0.0022);
      cameraGroup.add(flash);

      // 2) Authentic iPhone 11 Pro Max Square Camera Plateau + Triangular Triple-Camera Cluster
      const iphoneCamGroup = new THREE.Group();
      iphoneCamGroup.position.z = -(phoneD / 2 + 0.0095);
      targetGroup.add(iphoneCamGroup);
      iphoneOnlyMeshes.push(iphoneCamGroup);

      const sqShape = createRoundedRectShape(0.4, 0.4, 0.085);
      const sqPlateauGeo = new THREE.ExtrudeGeometry(sqShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      });
      sqPlateauGeo.center();
      const sqPlateauMat = new THREE.MeshPhysicalMaterial({
        color: 0x3b493f,
        roughness: 0.2,
        metalness: 0.14,
        clearcoat: 0.72,
        envMapIntensity: 0.48,
      });
      const sqPlateau = new THREE.Mesh(sqPlateauGeo, sqPlateauMat);
      sqPlateau.position.set(0.19, 0.58, -0.009);
      iphoneCamGroup.add(sqPlateau);

      const iphoneLenses: Array<[number, number]> = [
        [0.105, 0.67],
        [0.105, 0.49],
        [0.275, 0.58],
      ];
      iphoneLenses.forEach(([cx, cy]) => {
        const r = 0.074;
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r * 1.02, 0.022, 42, 1, true),
          outerRingMat
        );
        collar.rotation.x = Math.PI / 2;
        collar.position.set(cx, cy, -0.02);
        const topRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.85, r, 42), outerRingMat);
        topRing.rotation.y = Math.PI;
        topRing.position.set(cx, cy, -0.031);
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.85, r * 0.8, 0.02, 36, 1, true),
          innerStepMat
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(cx, cy, -0.021);
        const pupil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.81, 36), lensGlassMat);
        pupil.rotation.y = Math.PI;
        pupil.position.set(cx, cy, -0.026);
        iphoneCamGroup.add(collar, topRing, barrel, pupil);

        if (includeScreenGuardAndProtectors) {
          const guard = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, 0.011, 12, 32), lensProtectorMat);
          guard.position.set(cx, cy, -0.033);
          guard.visible = false;
          iphoneCamGroup.add(guard);
          protectorRings.push(guard);
        }
      });

      const iphoneFlash = new THREE.Mesh(new THREE.CircleGeometry(0.032, 24), flashMat);
      iphoneFlash.rotation.y = Math.PI;
      iphoneFlash.position.set(0.275, 0.69, -0.019);
      const iphoneMic = new THREE.Mesh(new THREE.CircleGeometry(0.013, 18), portDarkMat);
      iphoneMic.rotation.y = Math.PI;
      iphoneMic.position.set(0.275, 0.47, -0.019);
      iphoneCamGroup.add(iphoneFlash, iphoneMic);

      // 3) Authentic Used Tecno Camon 20 Faceted Camera Island + Dual Stacked Oversized Rings
      const tecnoCamGroup = new THREE.Group();
      tecnoCamGroup.position.z = -(phoneD / 2 + 0.0095);
      targetGroup.add(tecnoCamGroup);
      tecnoOnlyMeshes.push(tecnoCamGroup);

      const tecnoPlateGeo = new THREE.BoxGeometry(0.36, 0.6, 0.014);
      const tecnoPlateMat = new THREE.MeshStandardMaterial({
        color: 0x1e2430,
        metalness: 0.6,
        roughness: 0.36,
      });
      const tecnoPlate = new THREE.Mesh(tecnoPlateGeo, tecnoPlateMat);
      tecnoPlate.position.set(0.18, 0.56, -0.007);
      tecnoCamGroup.add(tecnoPlate);

      const tecnoRings: Array<[number, number, number]> = [
        [0.22, 0.68, 0.092],
        [0.22, 0.44, 0.092],
        [0.075, 0.48, 0.044],
      ];
      tecnoRings.forEach(([cx, cy, r]) => {
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r * 1.02, 0.022, 42, 1, true),
          outerRingMat
        );
        collar.rotation.x = Math.PI / 2;
        collar.position.set(cx, cy, -0.02);
        const topRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.84, r, 42), outerRingMat);
        topRing.rotation.y = Math.PI;
        topRing.position.set(cx, cy, -0.031);
        const pupil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.82, 36), lensGlassMat);
        pupil.rotation.y = Math.PI;
        pupil.position.set(cx, cy, -0.025);
        tecnoCamGroup.add(collar, topRing, pupil);

        if (includeScreenGuardAndProtectors) {
          const guard = new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, 0.01, 12, 32), lensProtectorMat);
          guard.position.set(cx, cy, -0.033);
          guard.visible = false;
          tecnoCamGroup.add(guard);
          protectorRings.push(guard);
        }
      });

      const tecnoRingFlash = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 12, 28), flashMat);
      tecnoRingFlash.position.set(0.075, 0.65, -0.017);
      tecnoCamGroup.add(tecnoRingFlash);

      // 4) Scanned Vertical Pill Camera Island (e.g., Galaxy S20 / Galaxy A / OnePlus)
      const verticalPillGroup = new THREE.Group();
      verticalPillGroup.position.z = -(phoneD / 2 + 0.0095);
      targetGroup.add(verticalPillGroup);
      verticalPillMeshes.push(verticalPillGroup);

      const pillShape = createRoundedRectShape(0.24, 0.56, 0.065);
      const pillGeo = new THREE.ExtrudeGeometry(pillShape, {
        depth: 0.015,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2,
      });
      pillGeo.center();
      const pillPlate = new THREE.Mesh(
        pillGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x10131b,
          metalness: 0.45,
          roughness: 0.25,
          clearcoat: 0.55,
        })
      );
      pillPlate.position.set(0.23, 0.55, -0.009);
      verticalPillGroup.add(pillPlate);

      [0.71, 0.55, 0.39].forEach((cy) => {
        const r = 0.056;
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r * 1.02, 0.018, 36, 1, true),
          outerRingMat
        );
        collar.rotation.x = Math.PI / 2;
        collar.position.set(0.21, cy, -0.02);
        const pupil = new THREE.Mesh(new THREE.CircleGeometry(r * 0.85, 36), lensGlassMat);
        pupil.rotation.y = Math.PI;
        pupil.position.set(0.21, cy, -0.026);
        verticalPillGroup.add(collar, pupil);

        if (includeScreenGuardAndProtectors) {
          const guard = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, 0.01, 12, 28), lensProtectorMat);
          guard.position.set(0.21, cy, -0.031);
          guard.visible = false;
          verticalPillGroup.add(guard);
          protectorRings.push(guard);
        }
      });
      const pillFlash = new THREE.Mesh(new THREE.CircleGeometry(0.02, 20), flashMat);
      pillFlash.rotation.y = Math.PI;
      pillFlash.position.set(0.3, 0.63, -0.019);
      verticalPillGroup.add(pillFlash);
    }

    // Primary interactive phone
    const phoneGroup = new THREE.Group();
    showcaseGroup.add(phoneGroup);
    populatePhoneHardware(phoneGroup, true);

    const screenGuardMesh = new THREE.Mesh(screenGuardGeo, screenGuardMat);
    screenGuardMesh.position.z = phoneD / 2 + 0.014;
    screenGuardMesh.renderOrder = 3;
    screenGuardMesh.visible = false;
    phoneGroup.add(screenGuardMesh);

    const screenGuardBorderMesh = new THREE.Mesh(screenGuardBorderGeo, screenGuardBorderMat);
    screenGuardBorderMesh.position.z = phoneD / 2 + 0.0146;
    screenGuardBorderMesh.renderOrder = 4;
    screenGuardBorderMesh.visible = false;
    phoneGroup.add(screenGuardBorderMesh);

    // Dual-aspect Rear Twin Phone (left side of Hero view for S24 Ultra flagship)
    const rearTwinGroup = new THREE.Group();
    populatePhoneHardware(rearTwinGroup, false);
    rearTwinGroup.rotation.y = Math.PI;
    rearTwinGroup.position.set(-0.4, 0, -0.045);
    showcaseGroup.add(rearTwinGroup);

    // Dynamic Custom Category Model Group (Laptops, Used Cars & All Imported GLBs)
    const customModelContainer = new THREE.Group();
    showcaseGroup.add(customModelContainer);
    let customModelDisposables: Array<{ dispose: () => void }> = [];
    let lastGlbSourceKey = '';
    let activeLaptopController: ((opts: LaptopCustomizeOptions) => void) | null = null;
    let activeImportedCustomizer: ImportedGlbCustomizerHandle | null = null;

    // Retail Laptop-Shop Sellpoint Counter Desk (rendered ONLY when showRetailLaptopDesk is true)
    const retailLaptopDeskContainer = new THREE.Group();
    retailLaptopDeskContainer.visible = false;
    showcaseGroup.add(retailLaptopDeskContainer);
    let retailLaptopDeskDisposables: Array<{ dispose: () => void }> = [];
    let lastRetailDeskSig = '';

    const carPaintCache = new Map<
      string,
      { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture }
    >();

    // Dynamic Included Phone Charger, AirPods Preview Case, & Red-Danger Fault Overlay Containers
    const phoneChargerContainer = new THREE.Group();
    showcaseGroup.add(phoneChargerContainer);
    let phoneChargerDisposables: Array<{ dispose: () => void }> = [];
    let phoneChargerSetStyle: ((style: PhoneChargerStyle, accentHex?: string) => void) | null = null;
    let lastPhoneChargerSig = '';

    const airPodsContainer = new THREE.Group();
    showcaseGroup.add(airPodsContainer);
    let airPodsDisposables: Array<{ dispose: () => void }> = [];
    let lastAirPodsSig = '';

    const faultOverlayContainer = new THREE.Group();
    showcaseGroup.add(faultOverlayContainer);
    let faultOverlayDisposables: Array<{ dispose: () => void }> = [];
    let lastFaultSig = '';

    // 9. Realistic Case Shell with Precision Camera Window Cutout (aligned to +0.155, +0.495)
    const caseGroup = new THREE.Group();
    phoneGroup.add(caseGroup);

    const caseW = phoneW + 0.038;
    const caseH = phoneH + 0.038;
    const caseR = cornerR + 0.016;
    const caseBackShape = createRoundedRectShape(caseW, caseH, caseR);
    const camCutout = createRoundedRectPath(0.43, 0.74, 0.064, 0.155, 0.495);
    caseBackShape.holes.push(camCutout);

    const caseBackGeo = new THREE.ExtrudeGeometry(caseBackShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 16,
    });
    caseBackGeo.center();
    const cbPos = caseBackGeo.attributes.position;
    const cbUv = caseBackGeo.attributes.uv;
    for (let i = 0; i < cbPos.count; i++) {
      cbUv.setXY(i, (cbPos.getX(i) + caseW / 2) / caseW, (cbPos.getY(i) + caseH / 2) / caseH);
    }

    const caseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1b1e28'),
      roughness: 0.52,
      metalness: 0.16,
      clearcoat: 0.28,
      clearcoatRoughness: 0.36,
    });

    const caseBackPlate = new THREE.Mesh(caseBackGeo, caseMat);
    caseBackPlate.position.z = -(phoneD / 2 + 0.02);
    caseGroup.add(caseBackPlate);

    const bumperShape = createRoundedRectShape(caseW, caseH, caseR);
    bumperShape.holes.push(createRoundedRectPath(phoneW - 0.004, phoneH - 0.004, cornerR, 0, 0));
    const bumperGeo = new THREE.ExtrudeGeometry(bumperShape, {
      depth: phoneD + 0.022,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 16,
    });
    bumperGeo.center();
    const bumperMesh = new THREE.Mesh(bumperGeo, caseMat);
    bumperMesh.position.z = -0.008;
    caseGroup.add(bumperMesh);

    const casePowerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.135, 0.028), caseMat);
    casePowerBtn.position.set(caseW / 2 + 0.007, 0.16, -0.008);
    const caseVolBtn = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.275, 0.028), caseMat);
    caseVolBtn.position.set(caseW / 2 + 0.007, 0.45, -0.008);
    caseGroup.add(casePowerBtn, caseVolBtn);

    const camRimShape = createRoundedRectShape(0.47, 0.78, 0.075);
    camRimShape.holes.push(createRoundedRectPath(0.425, 0.735, 0.058, 0, 0));
    const camRimGeo = new THREE.ExtrudeGeometry(camRimShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 12,
    });
    camRimGeo.center();
    const camRimMesh = new THREE.Mesh(
      camRimGeo,
      new THREE.MeshStandardMaterial({ color: 0x161922, metalness: 0.88, roughness: 0.22 })
    );
    camRimMesh.position.set(0.155, 0.495, -(phoneD / 2 + 0.035));
    caseGroup.add(camRimMesh);

    const emblemBackDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.052, 28),
      new THREE.MeshStandardMaterial({ color: 0x0b0e16, metalness: 0.5, roughness: 0.35 })
    );
    emblemBackDisc.rotation.y = Math.PI;
    emblemBackDisc.position.set(-0.27, 0.73, -(phoneD / 2 + 0.039));
    const emblemRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.054, 0.008, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xa1a8b8, metalness: 0.92, roughness: 0.18 })
    );
    emblemRing.position.set(-0.27, 0.73, -(phoneD / 2 + 0.039));
    caseGroup.add(emblemBackDisc, emblemRing);

    // Crisp MagSafe Magnetic Ring + Alignment Bar (shown when Crystal Clear MagSafe case is active)
    const magSafeRingGroup = new THREE.Group();
    const magSafeMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    });
    const magRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.218, 44), magSafeMat);
    magRing.rotation.y = Math.PI;
    magRing.position.set(0, -0.02, -(phoneD / 2 + 0.036));
    const magBar = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.145), magSafeMat);
    magBar.rotation.y = Math.PI;
    magBar.position.set(0, -0.33, -(phoneD / 2 + 0.036));
    magSafeRingGroup.add(magRing, magBar);
    magSafeRingGroup.visible = false;
    caseGroup.add(magSafeRingGroup);

    // 10. Exact Warm Titanium Gray S-Pen Stylus (top leans right toward phone, tip down-left)
    const spenGroup = new THREE.Group();
    const spenBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.0225, 1.5, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x928a7f,
        metalness: 0.45,
        roughness: 0.56,
        roughnessMap: brushedRoughMap,
        envMapIntensity: 0.52,
      })
    );
    const spenClicker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.125, 24),
      new THREE.MeshStandardMaterial({
        color: 0xc2bbb0,
        metalness: 0.82,
        roughness: 0.3,
        envMapIntensity: 0.65,
      })
    );
    spenClicker.position.y = 0.79;
    const spenCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0255, 0.0255, 0.02, 24),
      new THREE.MeshStandardMaterial({ color: 0x3b3733, metalness: 0.45, roughness: 0.48 })
    );
    spenCollar.position.y = 0.725;
    const spenButton = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.12, 0.022),
      new THREE.MeshStandardMaterial({ color: 0x777066, metalness: 0.5, roughness: 0.42 })
    );
    spenButton.position.set(-0.021, -0.05, 0);
    const spenCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.0225, 0.14, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x928a7f,
        metalness: 0.45,
        roughness: 0.56,
        envMapIntensity: 0.52,
      })
    );
    spenCone.rotation.x = Math.PI;
    spenCone.position.y = -0.82;
    const spenNib = new THREE.Mesh(
      new THREE.ConeGeometry(0.008, 0.045, 16),
      new THREE.MeshStandardMaterial({ color: 0x24211f, metalness: 0.25, roughness: 0.5 })
    );
    spenNib.rotation.x = Math.PI;
    spenNib.position.y = -0.905;
    spenGroup.add(spenBody, spenClicker, spenCollar, spenButton, spenCone, spenNib);
    spenGroup.position.set(-1.05, -0.22, 0.02);
    spenGroup.rotation.z = -0.18;
    showcaseGroup.add(spenGroup);

    // 11. AR Spatial Reticle Ring
    const arGroup = new THREE.Group();
    const arRingOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.76, 0.8, 48),
      new THREE.MeshBasicMaterial({ color: 0x60a5fa, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    arRingOuter.rotation.x = -Math.PI / 2;
    arRingOuter.position.y = -1.07;
    const arRingInner = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.54, 40),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    arRingInner.rotation.x = -Math.PI / 2;
    arRingInner.position.y = -1.07;
    arGroup.add(arRingOuter, arRingInner);
    arGroup.visible = false;
    showcaseGroup.add(arGroup);

    // 12. Grounding Studio Contact Shadow + Responsive Ambient Pedestal Halo Ring
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.08;
    showcaseGroup.add(shadowPlane);

    const studioHaloMat = new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const studioHaloRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 0.96, 64), studioHaloMat);
    studioHaloRing.rotation.x = -Math.PI / 2;
    studioHaloRing.position.y = -1.075;
    showcaseGroup.add(studioHaloRing);

    // Studio background lighting lerp targets (smooth 0ms background transitions)
    const _bgHemiSky = new THREE.Color();
    const _bgHemiGround = new THREE.Color();
    const _bgKey = new THREE.Color();
    const _bgRim = new THREE.Color();
    const _bgFill = new THREE.Color();
    const _bgHalo = new THREE.Color();
    let lastAppliedBgId: StudioBackgroundId = stateRef.current.studioBackground;
    let bgTransitionProgress = 1;

    // Initialize lights to match starting studioBackground immediately
    const initBg = getStudioBackground(stateRef.current.studioBackground).lighting;
    hemiLight.color.setHex(initBg.hemiSky);
    hemiLight.groundColor.setHex(initBg.hemiGround);
    hemiLight.intensity = initBg.hemiIntensity;
    keyLight.color.setHex(initBg.keyColor);
    keyLight.intensity = initBg.keyIntensity;
    rimLight.color.setHex(initBg.rimColor);
    rimLight.intensity = initBg.rimIntensity;
    fillLight.color.setHex(initBg.fillColor);
    fillLight.intensity = initBg.fillIntensity;
    scene.environmentIntensity = initBg.envIntensity;
    renderer.toneMappingExposure = initBg.exposure;
    shadowMat.opacity = initBg.shadowOpacity;
    studioHaloMat.color.setHex(initBg.haloColor);
    studioHaloMat.opacity = initBg.haloOpacity;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isTransitioning = false;
    let currentPresetKey: CameraPreset = stateRef.current.cameraPreset;
    let lastBackSignature = `${stateRef.current.product.id}:${stateRef.current.product.backColor}`;
    let lastProductId = stateRef.current.product.id;
    let lastTime = performance.now();

    function disposeDisposableList(list: Array<{ dispose: () => void }>) {
      list.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
    }

    function disposeCustomModel() {
      customModelContainer.clear();
      disposeDisposableList(customModelDisposables);
      customModelDisposables = [];
      if (activeImportedCustomizer) {
        disposeDisposableList(activeImportedCustomizer.disposables);
        activeImportedCustomizer = null;
      }
      activeLaptopController = null;
      lastGlbSourceKey = '';
    }

    function shouldUseDualPose(): boolean {
      const s = stateRef.current;
      return (
        s.product.id === 's24-ultra' &&
        s.dualShowcase &&
        s.cameraPreset === 'hero' &&
        !s.autoRotate &&
        s.cameraMotion === 'off' &&
        s.casePattern === 'none' &&
        !s.showCharger &&
        !s.showAirPods &&
        !s.faultInspectMode
      );
    }

    function applyPoseLayout(orbitAngleRad = 0) {
      const s = stateRef.current;
      const isCustom =
        isLaptopProduct(s.product) ||
        isCarProduct(s.product) ||
        Boolean(s.product.scanAssets?.glbStorageKey) ||
        Boolean(s.product.scanAssets?.glbUrl);
      if (isCustom) {
        rearTwinGroup.visible = false;
        const bottomOffset = activeImportedCustomizer
          ? activeImportedCustomizer.bounds.min.y - -0.985
          : 0;
        phoneChargerContainer.position.set(
          customModelContainer.position.x,
          customModelContainer.position.y + bottomOffset,
          customModelContainer.position.z
        );
        phoneChargerContainer.rotation.copy(customModelContainer.rotation);
        return;
      }

      const dualActive = shouldUseDualPose() && Math.abs(orbitAngleRad) < 0.44;
      rearTwinGroup.visible = dualActive;

      if (dualActive) {
        phoneGroup.position.set(0.4, 0, 0.035);
        phoneGroup.rotation.y = 0;
        spenGroup.position.set(-1.05, -0.22, 0.02);
        spenGroup.rotation.z = -0.18;
      } else {
        phoneGroup.position.set(0, 0, 0);
        phoneGroup.rotation.y = s.cameraPreset === 'hero' ? 0.16 : 0;
        spenGroup.position.set(-0.68, -0.16, 0.08);
        spenGroup.rotation.z = -0.14;
      }
      phoneChargerContainer.position.copy(phoneGroup.position);
      phoneChargerContainer.rotation.copy(phoneGroup.rotation);
    }

    let importedLoadSeq = 0;

    // O(1) cached references for animation loop (eliminates per-frame scene-graph .traverse() calls!)
    let cachedChargerPlugs: THREE.Object3D[] = [];
    let cachedChargerLeds: Array<{ mat: THREE.MeshStandardMaterial; isPortLed: boolean }> = [];
    let cachedPortHalos: THREE.MeshBasicMaterial[] = [];
    let cachedFaultRings: Array<{ obj: THREE.Object3D; phase: number }> = [];

    function refreshChargerAnimCache(root: THREE.Object3D) {
      cachedChargerPlugs = [];
      cachedChargerLeds = [];
      cachedPortHalos = [];
      root.traverse((obj) => {
        if (obj.name === 'chargerPlugGroup') {
          cachedChargerPlugs.push(obj);
        } else if (obj.userData.isChargePortLed || obj.userData.isChargerLed) {
          const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (mat && 'emissiveIntensity' in mat) {
            cachedChargerLeds.push({ mat, isPortLed: Boolean(obj.userData.isChargePortLed) });
          }
        } else if (obj.userData.isPortHalo) {
          const mat = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) cachedPortHalos.push(mat);
        }
      });
    }

    function refreshFaultRingCache(root: THREE.Object3D) {
      cachedFaultRings = [];
      root.traverse((obj) => {
        if (obj.userData.isFaultRing) {
          cachedFaultRings.push({ obj, phase: Number(obj.userData.phase ?? 0) });
        }
      });
    }

    function applyVisuals() {
      const s = stateRef.current;
      const layout = s.product.cameraLayout;
      const hasStoredGlb = Boolean(s.product.scanAssets?.glbStorageKey);
      const hasExternalGlb = Boolean(s.product.scanAssets?.glbUrl);
      const isCarCategory = isCarProduct(s.product);
      const isLaptopCategory = isLaptopProduct(s.product);
      const isPhoneCategory = !isCarCategory && !isLaptopCategory;
      const glbCategory: ImportedGlbCategory = isCarCategory
        ? 'car'
        : isLaptopCategory
        ? 'laptop'
        : 'phone';
      const isCustom = isLaptopCategory || isCarCategory || hasStoredGlb || hasExternalGlb;

      if (s.studioBackground !== lastAppliedBgId) {
        lastAppliedBgId = s.studioBackground;
        bgTransitionProgress = 0;
      }

      const getCachedCarPaint = (hex: string, buffedClean: boolean) => {
        const cacheKey = `${hex.toLowerCase()}:${buffedClean ? '1' : '0'}`;
        const existing = carPaintCache.get(cacheKey);
        if (existing) return existing;
        const generated = createUsedCarPaintTexture(hex, maxAnisotropy, buffedClean);
        carPaintCache.set(cacheKey, generated);
        return generated;
      };

      const buildGlbApplyState = (st: typeof stateRef.current): ImportedGlbApplyState => {
        const curFaults = st.faults ?? st.product.faults ?? [];
        return {
          casePattern: st.casePattern,
          caseColorHex: st.caseColorHex,
          hasScreenGuard: st.hasScreenGuard,
          screenGuardStyle: st.screenGuardStyle,
          hasLensProtector: st.hasLensProtector,
          lensProtectorStyle: st.lensProtectorStyle,
          hasKeyboardSkin: st.hasKeyboardSkin,
          hasCoolingStand: st.hasCoolingStand,
          showCharger: st.showCharger,
          chargerAccentHex: st.chargerAccentHex,
          carFrontBumper: st.carFrontBumper,
          carRearBumper: st.carRearBumper,
          carTyreStyle: st.carTyreStyle,
          carRimStyle: st.carRimStyle,
          carAeroStyle: st.carAeroStyle,
          carWindowTint: st.carWindowTint,
          faultInspectMode: st.faultInspectMode,
          hasFaults: curFaults.length > 0,
          chassisFallbackHex: st.product.chassisColor,
        };
      };

      const sharedGlbTextures = {
        carbonTex,
        carbonBump,
        carbonRough,
        frostedRoughMap,
        maxAnisotropy,
        getCachedCarPaint,
      };

      if (isCustom) {
        phoneGroup.visible = false;
        rearTwinGroup.visible = false;
        spenGroup.visible = false;
        customModelContainer.visible = true;

        const shouldShowRetailDesk = Boolean(s.showRetailLaptopDesk && isLaptopCategory);
        const shouldShowCarBond = Boolean(s.showCarBondEnvironment && isCarCategory);
        const hasRealShopStage = shouldShowRetailDesk || shouldShowCarBond;

        if (shouldShowRetailDesk) {
          const deskSig = `laptop:${s.product.id}:${s.product.imageUrl || ''}:${s.laptopShopEnv}:${s.product.priceUgx}:${s.product.sellerName || ''}`;
          if (deskSig !== lastRetailDeskSig) {
            retailLaptopDeskContainer.clear();
            disposeDisposableList(retailLaptopDeskDisposables);
            retailLaptopDeskDisposables = [];
            const builtDesk = buildLaptopShopDeskGroup(s.product, maxAnisotropy, s.laptopShopEnv);
            retailLaptopDeskContainer.add(builtDesk.group);
            retailLaptopDeskDisposables = builtDesk.disposables;
            lastRetailDeskSig = deskSig;
          }
          retailLaptopDeskContainer.visible = true;
          controls.minPolarAngle = 0.2;
          controls.maxPolarAngle = Math.PI * 0.495;
          controls.maxDistance = 4.15;
          scene.environmentIntensity = 0.45;
          hemiLight.color.setHex(0xebe5da);
          hemiLight.groundColor.setHex(0x1a1815);
          hemiLight.intensity = 0.72;
          keyLight.color.setHex(0xfff6e9);
          keyLight.intensity = 1.15;
          keyLight.position.set(2.8, 4.4, 2.4);
          rimLight.color.setHex(0xd9d2c7);
          rimLight.intensity = 0.85;
          fillLight.intensity = 0.52;
        } else if (shouldShowCarBond) {
          const bondSig = `car:${s.product.id}:${s.carShopEnv}`;
          if (bondSig !== lastRetailDeskSig) {
            retailLaptopDeskContainer.clear();
            disposeDisposableList(retailLaptopDeskDisposables);
            retailLaptopDeskDisposables = [];
            const builtBond = buildCarBondEnvironmentGroup(
              s.product,
              maxAnisotropy,
              s.carShopEnv,
              () => requestRender()
            );
            retailLaptopDeskContainer.add(builtBond.group);
            retailLaptopDeskDisposables = builtBond.disposables;
            lastRetailDeskSig = bondSig;
          }
          retailLaptopDeskContainer.visible = true;
          controls.minPolarAngle = 0.34;
          controls.maxPolarAngle = Math.PI * 0.476;
          controls.maxDistance = 4.45;

          // Match car clearcoat reflections & daylight directly to the real Ugandan environment
          if (s.carShopEnv === 'kololo-showroom') {
            scene.environmentIntensity = 0.84;
            hemiLight.color.setHex(0xf2f6fc);
            hemiLight.groundColor.setHex(0x9ea7b2);
            hemiLight.intensity = 1.02;
            keyLight.color.setHex(0xfafcff);
            keyLight.intensity = 1.28;
            keyLight.position.set(-3.4, 4.8, 2.8);
            rimLight.color.setHex(0xe5ecf5);
            rimLight.intensity = 0.72;
            fillLight.intensity = 0.48;
          } else if (s.carShopEnv === 'jinja-road-canopy') {
            scene.environmentIntensity = 0.64;
            hemiLight.color.setHex(0xe4edf6);
            hemiLight.groundColor.setHex(0x8c6d54);
            hemiLight.intensity = 1.08;
            keyLight.color.setHex(0xf7f2e8);
            keyLight.intensity = 1.22;
            keyLight.position.set(2.6, 5.2, 2.8);
            rimLight.color.setHex(0xdbe6f2);
            rimLight.intensity = 0.68;
            fillLight.intensity = 0.56;
          } else {
            // Direct equatorial Kampala sunlight (Nakawa Bond & Entebbe Road)
            scene.environmentIntensity = 0.72;
            hemiLight.color.setHex(0xc4dff7);
            hemiLight.groundColor.setHex(0xa37652);
            hemiLight.intensity = 1.12;
            keyLight.color.setHex(0xfff4df);
            keyLight.intensity = 1.62;
            keyLight.position.set(3.4, 5.8, 3.2);
            rimLight.color.setHex(0xdceaf8);
            rimLight.intensity = 0.74;
            fillLight.intensity = 0.46;
          }
        } else {
          retailLaptopDeskContainer.visible = false;
          controls.minPolarAngle = 0;
          controls.maxPolarAngle = Math.PI;
          controls.maxDistance = 6.2;
          scene.environmentIntensity = 0.45;
          hemiLight.color.setHex(0xebe5da);
          hemiLight.groundColor.setHex(0x1a1815);
          hemiLight.intensity = 0.72;
          keyLight.color.setHex(0xfff6e9);
          keyLight.intensity = 1.15;
          keyLight.position.set(2.8, 4.4, 2.4);
          rimLight.color.setHex(0xd9d2c7);
          rimLight.intensity = 0.85;
          fillLight.intensity = 0.52;
        }

        // Hide generic studio oval shadow on Page 1 car bond so only our crisp 4-tyre + sun shadow renders
        shadowPlane.visible = !shouldShowCarBond;
        shadowPlane.position.y = shouldShowRetailDesk
          ? -0.422
          : shouldShowCarBond
          ? -0.715
          : isCarCategory
          ? -0.72
          : isLaptopCategory
          ? -0.44
          : -1.04;
        shadowPlane.scale.set(
          shouldShowRetailDesk ? 0.88 : isCarCategory ? 1.25 : 0.95,
          shouldShowRetailDesk ? 0.86 : isCarCategory ? 1.45 : 0.95,
          1
        );
        studioHaloRing.visible = !hasRealShopStage;
        studioHaloRing.position.y = shadowPlane.position.y + 0.008;
        studioHaloRing.scale.setScalar(isCarCategory ? 1.55 : isLaptopCategory ? 1.12 : 1.0);
        arRingOuter.position.y = shadowPlane.position.y + 0.02;
        arRingInner.position.y = shadowPlane.position.y + 0.02;
        arGroup.visible = s.arMode;

        const glbSourceKey = `${s.product.id}:${glbCategory}:${s.product.scanAssets?.glbStorageKey || s.product.scanAssets?.glbUrl || ''}`;

        const mountGlbWithCustomizer = (
          root: THREE.Object3D,
          sourceKey: string,
          isBuiltInCarGlb: boolean,
          extraDisposables: Array<{ dispose: () => void }> = []
        ) => {
          const st = stateRef.current;
          const isMercedes = isMercedesProduct(st.product);
          const customizer = createImportedGlbCustomizer(root, glbCategory, sharedGlbTextures, {
            isBuiltInCarGlb,
            isMercedes,
            isSoftwareGl,
          });
          disposeCustomModel();
          customizer.applyState(buildGlbApplyState(st));
          customModelContainer.add(customizer.wrapperGroup);
          activeImportedCustomizer = customizer;
          customModelDisposables = extraDisposables;
          lastGlbSourceKey = sourceKey;
          if (glbCategory === 'laptop') {
            refreshChargerAnimCache(customModelContainer);
          }
          const azNow = Math.atan2(camera.position.x, camera.position.z);
          applyPoseLayout(azNow);
        };

        // 0ms ZERO-LAG FAST PATHS when the exact model is already built & mounted!
        if (activeImportedCustomizer && lastGlbSourceKey === glbSourceKey) {
          activeImportedCustomizer.applyState(buildGlbApplyState(s));
        } else if (isLaptopCategory && activeLaptopController && lastGlbSourceKey === glbSourceKey) {
          activeLaptopController({
            casePattern: s.casePattern,
            caseColorHex: s.caseColorHex,
            hasScreenGuard: s.hasScreenGuard,
            hasUsbHub: s.hasLensProtector,
            hasKeyboardSkin: s.hasKeyboardSkin,
            hasCoolingStand: s.hasCoolingStand,
            showIncludedCharger: s.showCharger,
            chargerAccentHex: s.chargerAccentHex,
          });
        } else if (lastGlbSourceKey !== glbSourceKey) {
          disposeCustomModel();
          lastGlbSourceKey = glbSourceKey;

          if (hasStoredGlb && s.product.scanAssets?.glbStorageKey) {
            const reqSeq = ++importedLoadSeq;
            const storageKey = s.product.scanAssets.glbStorageKey;
            loadGlbFromIndexedDB(storageKey).then(async (buffer) => {
              if (reqSeq !== importedLoadSeq || !buffer) return;
              try {
                const loader = new GLTFLoader();
                const gltf = await loader.parseAsync(buffer, '');
                if (reqSeq !== importedLoadSeq) return;
                mountGlbWithCustomizer(gltf.scene, glbSourceKey, false);
                requestRender();
              } catch {
                // Keep fallback geometry cleanly
              }
            });
          } else if (hasExternalGlb && s.product.scanAssets?.glbUrl) {
            const url = s.product.scanAssets.glbUrl;
            const isBuiltInCarGlb = /\/assets\/models\/(mercedes-c300-2019|toyota-harrier-2018)\.glb$/i.test(
              url
            );
            if (isCarCategory) {
              const fallback = buildCarShowroomGroup(s.product, maxAnisotropy, {
                casePattern: s.casePattern,
                caseColorHex: s.caseColorHex,
                hasScreenGuard: s.hasScreenGuard,
                hasLensProtector: s.hasLensProtector,
              });
              mountGlbWithCustomizer(fallback.group, glbSourceKey, true, fallback.disposables);
            }
            const reqSeq = ++importedLoadSeq;
            const loader = new GLTFLoader();
            loader
              .loadAsync(url)
              .then((gltf) => {
                if (reqSeq !== importedLoadSeq) return;
                mountGlbWithCustomizer(gltf.scene, glbSourceKey, isBuiltInCarGlb);
                requestRender();
              })
              .catch(() => {
                // Keep sculpted fallback cleanly if network fails
              });
          } else if (isLaptopCategory) {
            const built = buildLaptopShowroomGroup(s.product, maxAnisotropy, {
              casePattern: s.casePattern,
              caseColorHex: s.caseColorHex,
              hasScreenGuard: s.hasScreenGuard,
              hasUsbHub: s.hasLensProtector,
              hasKeyboardSkin: s.hasKeyboardSkin,
              hasCoolingStand: s.hasCoolingStand,
              showIncludedCharger: s.showCharger,
              chargerAccentHex: s.chargerAccentHex,
            });
            customModelContainer.add(built.group);
            customModelDisposables = built.disposables;
            activeLaptopController = built.updateOptions;
            refreshChargerAnimCache(customModelContainer);
          } else {
            const built = buildCarShowroomGroup(s.product, maxAnisotropy, {
              casePattern: s.casePattern,
              caseColorHex: s.caseColorHex,
              hasScreenGuard: s.hasScreenGuard,
              hasLensProtector: s.hasLensProtector,
            });
            mountGlbWithCustomizer(built.group, glbSourceKey, true, built.disposables);
          }
        }
      } else {
        phoneGroup.visible = true;
        customModelContainer.visible = false;
        retailLaptopDeskContainer.visible = false;
        studioHaloRing.visible = true;
        shadowPlane.visible = true;
        controls.minPolarAngle = 0;
        controls.maxPolarAngle = Math.PI;
        controls.maxDistance = 6.2;
        scene.environmentIntensity = 0.45;
        hemiLight.color.setHex(0xebe5da);
        hemiLight.groundColor.setHex(0x1a1815);
        hemiLight.intensity = 0.72;
        keyLight.color.setHex(0xfff6e9);
        keyLight.intensity = 1.15;
        keyLight.position.set(2.8, 4.4, 2.4);
        rimLight.color.setHex(0xd9d2c7);
        rimLight.intensity = 0.85;
        fillLight.intensity = 0.52;
        shadowPlane.position.y = -1.08;
        shadowPlane.scale.set(1, 1, 1);
        studioHaloRing.position.y = -1.072;
        studioHaloRing.scale.setScalar(1.0);
        arRingOuter.position.y = -1.07;
        arRingInner.position.y = -1.07;

        const islandHint = s.product.craftedUI?.cameraIslandStyle;
        const isIphone11 = layout === 'iphone-11' || islandHint === 'iphone-square';
        const isTecno = layout === 'tecno-camon20' || islandHint === 'circular-ring';
        const isVerticalPill = islandHint === 'vertical-pill' || islandHint === 'bar-visor';
        const isS24 = !isIphone11 && !isTecno && !isVerticalPill;

        s24OnlyMeshes.forEach((m) => {
          m.visible = isS24;
        });
        iphoneOnlyMeshes.forEach((m) => {
          m.visible = isIphone11;
        });
        tecnoOnlyMeshes.forEach((m) => {
          m.visible = isTecno;
        });
        verticalPillMeshes.forEach((m) => {
          m.visible = isVerticalPill;
        });
        punchHoleMeshes.forEach((m) => {
          m.visible = !isIphone11;
        });

        frameMat.color.set(s.product.chassisColor);
        buttonMat.color.set(s.product.chassisColor);
        outerRingMat.color.set(isIphone11 ? '#9fb2a3' : isTecno ? '#94a3b8' : '#c0b8ab');

        const nextLockUrl =
          s.product.craftedUI?.lockscreenScreenshotUrl ||
          s.product.scanAssets?.frontTextureUrl ||
          '';
        const productTexSig = `${s.product.id}:${nextLockUrl}`;
        if (productTexSig !== lastProductId) {
          lastProductId = productTexSig;
          wallpaperHandle.cancel();
          const oldWall = wallpaperTex;
          wallpaperHandle = createWallpaperTexture(
            s.product.id,
            s.product.brand,
            s.product.accentColor,
            maxAnisotropy,
            () => requestRender(),
            nextLockUrl || undefined
          );
          wallpaperTex = wallpaperHandle.texture;
          screenMat.map = wallpaperTex;
          screenMat.emissiveMap = wallpaperTex;
          screenMat.emissive.set('#eef4ff');
          screenMat.emissiveIntensity = 0.58;
          screenMat.needsUpdate = true;
          oldWall.dispose();
        }

        const nextBackUrl = s.product.scanAssets?.backTextureUrl || '';
        const sig = `${s.product.id}:${s.product.backColor}:${nextBackUrl}`;
        if (sig !== lastBackSignature) {
          lastBackSignature = sig;
          const oldTex = backGlassTex;
          backGlassTex = createBackGlassTexture(
            s.product.id,
            s.product.backColor,
            s.product.brand,
            maxAnisotropy,
            nextBackUrl || undefined,
            () => requestRender()
          );
          backMat.map = backGlassTex;
          backMat.needsUpdate = true;
          oldTex.dispose();
        }

        spenGroup.visible = s.showSPen && s.product.hasSPen;

        // Distinct 0ms Screen Guard visual styles (Clear 9H, Anti-Spy Privacy Matte, Sapphire AR)
        screenGuardMesh.visible = s.hasScreenGuard;
        screenGuardBorderMesh.visible = s.hasScreenGuard;
        if (s.hasScreenGuard) {
          if (s.screenGuardStyle === 'privacy') {
            screenGuardMat.color.setHex(0x050814);
            screenGuardMat.opacity = 0.56;
            screenGuardMat.roughness = 0.52;
            screenGuardMat.clearcoat = 0.15;
            screenGuardMat.iridescence = 0;
            screenGuardBorderMat.color.setHex(0x334155);
            screenGuardBorderMat.opacity = 0.85;
            screenMat.emissiveIntensity = 0.34;
          } else if (s.screenGuardStyle === 'sapphire') {
            screenGuardMat.color.setHex(0x60a5fa);
            screenGuardMat.opacity = 0.28;
            screenGuardMat.roughness = 0.05;
            screenGuardMat.clearcoat = 0.92;
            screenGuardMat.iridescence = 0.88;
            screenGuardBorderMat.color.setHex(0x60a5fa);
            screenGuardBorderMat.opacity = 0.82;
            screenMat.emissiveIntensity = 0.58;
          } else {
            screenGuardMat.color.setHex(0xe0f2fe);
            screenGuardMat.opacity = 0.22;
            screenGuardMat.roughness = 0.06;
            screenGuardMat.clearcoat = 0.78;
            screenGuardMat.iridescence = 0.18;
            screenGuardBorderMat.color.setHex(0xe2e8f0);
            screenGuardBorderMat.opacity = 0.74;
            screenMat.emissiveIntensity = 0.58;
          }
        } else {
          screenMat.emissiveIntensity = 0.58;
        }

        arGroup.visible = s.arMode;

        // Distinct 0ms Lens Protector styles (Brushed Titanium vs Sapphire Blue AR)
        protectorRings.forEach((r) => {
          r.visible = s.hasLensProtector;
        });
        if (s.hasLensProtector) {
          if (s.lensProtectorStyle === 'sapphire-ar') {
            lensProtectorMat.color.setHex(0x2563eb);
            lensProtectorMat.metalness = 0.9;
            lensProtectorMat.roughness = 0.12;
            lensProtectorMat.iridescence = 0.85;
          } else {
            lensProtectorMat.color.setHex(0xd8d2c6);
            lensProtectorMat.metalness = 0.94;
            lensProtectorMat.roughness = 0.2;
            lensProtectorMat.iridescence = 0.12;
          }
        }

        const showCase = s.casePattern !== 'none';
        caseGroup.visible = showCase;
        magSafeRingGroup.visible = showCase && s.casePattern === 'clear';
        if (showCase) {
          if (s.casePattern === 'carbon') {
            caseMat.map = carbonTex;
            caseMat.bumpMap = carbonBump;
            caseMat.bumpScale = 0.016;
            caseMat.roughnessMap = carbonRough;
            caseMat.color.set('#ffffff');
            caseMat.roughness = 0.54;
            caseMat.metalness = 0.12;
            caseMat.clearcoat = 0.08;
            caseMat.envMapIntensity = 0.52;
            caseMat.transparent = false;
            caseMat.opacity = 1;
          } else if (s.casePattern === 'clear') {
            caseMat.map = null;
            caseMat.bumpMap = null;
            caseMat.roughnessMap = null;
            caseMat.color.set('#cbd5e1');
            caseMat.roughness = 0.08;
            caseMat.metalness = 0.04;
            caseMat.clearcoat = 0.65;
            caseMat.envMapIntensity = 0.55;
            caseMat.transparent = true;
            caseMat.opacity = 0.32;
          } else {
            caseMat.map = null;
            caseMat.bumpMap = null;
            caseMat.roughnessMap = frostedRoughMap;
            caseMat.color.set(s.caseColorHex);
            caseMat.roughness = s.casePattern === 'silicone' ? 0.76 : 0.58;
            caseMat.metalness = 0.04;
            caseMat.clearcoat = 0.04;
            caseMat.envMapIntensity = 0.42;
            caseMat.transparent = false;
            caseMat.opacity = 1;
          }
          caseMat.needsUpdate = true;
        }
      }

      // Dynamic Phone Included Charger & Extra Adapters (works on BOTH system & imported phone GLBs!)
      const phoneChargerSig = isPhoneCategory && s.showCharger
        ? `${s.product.id}:${s.product.includedCharger?.portType || 'usb-c'}`
        : '';
      if (phoneChargerSig !== lastPhoneChargerSig) {
        lastPhoneChargerSig = phoneChargerSig;
        phoneChargerContainer.clear();
        disposeDisposableList(phoneChargerDisposables);
        phoneChargerDisposables = [];
        phoneChargerSetStyle = null;
        if (phoneChargerSig) {
          const builtCharger = buildPhoneChargerGroup(
            s.product.includedCharger?.portType || 'usb-c'
          );
          phoneChargerContainer.add(builtCharger.group);
          phoneChargerDisposables = builtCharger.disposables;
          phoneChargerSetStyle = builtCharger.setStyle;
          refreshChargerAnimCache(phoneChargerContainer);
        } else if (!isLaptopCategory) {
          cachedChargerPlugs = [];
          cachedChargerLeds = [];
          cachedPortHalos = [];
        }
      }
      if (phoneChargerSig && phoneChargerSetStyle) {
        phoneChargerSetStyle(s.chargerStyle || 'cable', s.chargerAccentHex || '#38bdf8');
      }
      phoneChargerContainer.visible = Boolean(phoneChargerSig);

      // Dynamic Wireless AirPods / Earbuds 3D Case beside Phone (works on BOTH system & imported phone GLBs!)
      const airPodsSig = isPhoneCategory && s.showAirPods
        ? `${s.airPodsColorHex}:${s.airPodsStyle}`
        : '';
      if (airPodsSig !== lastAirPodsSig) {
        lastAirPodsSig = airPodsSig;
        airPodsContainer.clear();
        disposeDisposableList(airPodsDisposables);
        airPodsDisposables = [];
        if (airPodsSig) {
          const builtPods = buildAirPodsCaseGroup(s.airPodsColorHex, s.airPodsStyle);
          airPodsContainer.add(builtPods.group);
          airPodsDisposables = builtPods.disposables;
        }
      }
      airPodsContainer.visible = Boolean(airPodsSig);

      // Red-Danger Fault Diagnostic Mode & 3D Pinpoint Beacons
      const activeFaults = s.faults ?? s.product.faults ?? [];
      const faultSig = s.faultInspectMode
        ? `${s.product.id}:${layout}:${activeFaults.map((f) => f.id).join(',')}`
        : '';
      if (faultSig !== lastFaultSig) {
        lastFaultSig = faultSig;
        faultOverlayContainer.clear();
        disposeDisposableList(faultOverlayDisposables);
        faultOverlayDisposables = [];
        cachedFaultRings = [];
        if (faultSig) {
          const builtFaults = buildFaultOverlayGroup(activeFaults, layout);
          faultOverlayContainer.add(builtFaults.group);
          faultOverlayDisposables = builtFaults.disposables;
          refreshFaultRingCache(faultOverlayContainer);
        }
      }
      faultOverlayContainer.visible = Boolean(faultSig);

      // Apply or clear crimson Red-Danger material tint on phone hardware
      if (!isCustom) {
        if (s.faultInspectMode) {
          const hasAnyFault = activeFaults.length > 0;
          frameMat.emissive.set(hasAnyFault ? '#881322' : '#065f46');
          frameMat.emissiveIntensity = hasAnyFault ? 0.58 : 0.32;
          backMat.emissive.set(hasAnyFault ? '#7f1d1d' : '#064e3b');
          backMat.emissiveIntensity = hasAnyFault ? 0.45 : 0.24;
          dangerLight.color.set(hasAnyFault ? 0xff1f34 : 0x10b981);
          dangerLight.intensity = hasAnyFault ? 2.4 : 1.1;
        } else {
          frameMat.emissive.set('#000000');
          frameMat.emissiveIntensity = 0;
          backMat.emissive.set('#000000');
          backMat.emissiveIntensity = 0;
          dangerLight.intensity = 0;
        }
      } else {
        if (s.faultInspectMode) {
          const hasAnyFault = activeFaults.length > 0;
          dangerLight.color.set(hasAnyFault ? 0xff1f34 : 0x10b981);
          dangerLight.intensity = hasAnyFault ? 2.6 : 1.1;
        } else {
          dangerLight.intensity = 0;
        }
      }

      const az = Math.atan2(camera.position.x, camera.position.z);
      applyPoseLayout(az);
      controls.autoRotate = !isSoftwareGl && s.autoRotate && s.cameraMotion === 'off';
    }

    let activeMotionMode: CameraMotionMode = stateRef.current.cameraMotion;
    let motionElapsed = 0.65;
    let plugProgress = stateRef.current.chargerPluggedIn ? 1 : 0;
    let fxElapsed = 0;

    // Instant startup: position camera right at the live curve offset so frame 1 is immediately gliding
    if (activeMotionMode !== 'off') {
      computeCameraMotionTarget(
        activeMotionMode,
        0.15,
        stateRef.current.product.cameraLayout,
        _motionPos,
        _motionTarget
      );
      camera.position.copy(_motionPos);
      controls.target.copy(_motionTarget);
      controls.update();
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (stateRef.current.paused || document.hidden) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (stateRef.current.paused || document.hidden) {
          renderBusy = false;
          return;
        }
        renderDirty = false;
        const delta = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.08);
        lastTime = now;

        if (activeMotionMode !== 'off') {
          isTransitioning = false;
          motionElapsed += delta;
          computeCameraMotionTarget(
            activeMotionMode,
            motionElapsed,
            stateRef.current.product.cameraLayout,
            _motionPos,
            _motionTarget
          );
          const motionLambda = isSoftwareGl ? 7.2 : 3.9;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _motionPos.x, motionLambda, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _motionPos.y, motionLambda, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _motionPos.z, motionLambda, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _motionTarget.x, motionLambda, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _motionTarget.y, motionLambda, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _motionTarget.z, motionLambda, delta);
        } else if (isTransitioning) {
          const preset = getPresetTarget(currentPresetKey, shouldUseDualPose());
          _targetPos.set(...preset.pos);
          _targetLook.set(...preset.target);

          const lambda = isSoftwareGl ? 100 : 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, delta);

          if (camera.position.distanceTo(_targetPos) < 0.015) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            isTransitioning = false;
          }
        }

        // O(1) Smooth 3D Charger Plug-In / Plug-Out motion & LED charging indicators (zero per-frame traversal)
        const targetPlug = stateRef.current.chargerPluggedIn ? 1 : 0;
        plugProgress = THREE.MathUtils.damp(plugProgress, targetPlug, isSoftwareGl ? 18 : 9.5, delta);
        const plugStillMoving = Math.abs(plugProgress - targetPlug) > 0.002;

        if (stateRef.current.showCharger && cachedChargerPlugs.length > 0) {
          for (let i = 0; i < cachedChargerPlugs.length; i++) {
            const obj = cachedChargerPlugs[i];
            const pluggedVal = Number(obj.userData.pluggedVal ?? 0);
            const unpluggedVal = Number(obj.userData.unpluggedVal ?? -0.3);
            const val = THREE.MathUtils.lerp(unpluggedVal, pluggedVal, plugProgress);
            if (obj.userData.axis === 'x') obj.position.x = val;
            else obj.position.y = val;
          }
          for (let i = 0; i < cachedChargerLeds.length; i++) {
            const { mat, isPortLed } = cachedChargerLeds[i];
            mat.emissiveIntensity = isPortLed
              ? plugProgress * 2.4
              : 0.35 + plugProgress * 1.45;
          }
          const haloOpacity = plugProgress > 0.72 ? (plugProgress - 0.72) * 2.8 : 0;
          for (let i = 0; i < cachedPortHalos.length; i++) {
            cachedPortHalos[i].opacity = haloOpacity;
          }
        }

        // O(1) Smooth ambient animation for AirPods case & Red-Danger fault beacons
        const hasAmbientFx = stateRef.current.faultInspectMode || stateRef.current.showAirPods;
        if (hasAmbientFx) {
          fxElapsed += delta;
          if (stateRef.current.showAirPods && airPodsContainer.visible) {
            airPodsContainer.position.y = Math.sin(fxElapsed * 2.1) * 0.025;
          }
          if (stateRef.current.faultInspectMode && faultOverlayContainer.visible) {
            faultOverlayContainer.position.copy(phoneGroup.visible ? phoneGroup.position : customModelContainer.position);
            faultOverlayContainer.rotation.copy(phoneGroup.visible ? phoneGroup.rotation : customModelContainer.rotation);
            for (let i = 0; i < cachedFaultRings.length; i++) {
              const { obj, phase } = cachedFaultRings[i];
              obj.scale.setScalar(0.88 + Math.sin(fxElapsed * 4.4 + phase) * 0.22);
            }
          }
        }

        // O(1) Smooth Studio Background Lighting & Floor Halo Transition
        const bgStillBlending = bgTransitionProgress < 0.995;
        if (bgStillBlending) {
          const bgLighting = getStudioBackground(stateRef.current.studioBackground).lighting;
          const lerpAlpha = isSoftwareGl ? 1 : 1 - Math.exp(-7.5 * delta);
          bgTransitionProgress = isSoftwareGl ? 1 : Math.min(1, bgTransitionProgress + delta * 2.4);

          _bgHemiSky.setHex(bgLighting.hemiSky);
          _bgHemiGround.setHex(bgLighting.hemiGround);
          _bgKey.setHex(bgLighting.keyColor);
          _bgRim.setHex(bgLighting.rimColor);
          _bgFill.setHex(bgLighting.fillColor);
          _bgHalo.setHex(bgLighting.haloColor);

          hemiLight.color.lerp(_bgHemiSky, lerpAlpha);
          hemiLight.groundColor.lerp(_bgHemiGround, lerpAlpha);
          hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, bgLighting.hemiIntensity, lerpAlpha);

          keyLight.color.lerp(_bgKey, lerpAlpha);
          keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, bgLighting.keyIntensity, lerpAlpha);

          rimLight.color.lerp(_bgRim, lerpAlpha);
          rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, bgLighting.rimIntensity, lerpAlpha);

          fillLight.color.lerp(_bgFill, lerpAlpha);
          fillLight.intensity = THREE.MathUtils.lerp(fillLight.intensity, bgLighting.fillIntensity, lerpAlpha);

          scene.environmentIntensity = THREE.MathUtils.lerp(
            scene.environmentIntensity,
            bgLighting.envIntensity,
            lerpAlpha
          );
          renderer.toneMappingExposure = THREE.MathUtils.lerp(
            renderer.toneMappingExposure,
            bgLighting.exposure,
            lerpAlpha
          );
          shadowMat.opacity = THREE.MathUtils.lerp(shadowMat.opacity, bgLighting.shadowOpacity, lerpAlpha);
          studioHaloMat.color.lerp(_bgHalo, lerpAlpha);
          studioHaloMat.opacity = THREE.MathUtils.lerp(studioHaloMat.opacity, bgLighting.haloOpacity, lerpAlpha);
        }

        const az = Math.atan2(camera.position.x, camera.position.z);
        applyPoseLayout(az);

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (stateRef.current.paused || document.hidden) return;
          if (
            renderDirty ||
            isTransitioning ||
            controls.autoRotate ||
            activeMotionMode !== 'off' ||
            plugStillMoving ||
            bgStillBlending ||
            (!isSoftwareGl && hasAmbientFx)
          ) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function triggerPresetTransition(preset: CameraPreset) {
      currentPresetKey = preset;
      if (activeMotionMode === 'off') {
        isTransitioning = true;
      }
      requestRender();
    }

    function setCameraMotionMode(mode: CameraMotionMode) {
      if (mode !== activeMotionMode) {
        activeMotionMode = mode;
        motionElapsed = 0.65;
        if (mode !== 'off') {
          isTransitioning = false;
          lastTime = performance.now();
        }
      }
      controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate && activeMotionMode === 'off';
      requestRender();
    }

    const pauseMotionFromUserInput = () => {
      isTransitioning = false;
      stateRef.current.onOrbitDragChange?.(true);
      if (activeMotionMode !== 'off') {
        activeMotionMode = 'off';
        stateRef.current.onUserInteract?.();
      }
    };
    const releaseMotionFromUserInput = () => {
      stateRef.current.onOrbitDragChange?.(false);
    };

    controls.addEventListener('start', pauseMotionFromUserInput);
    controls.addEventListener('end', releaseMotionFromUserInput);
    controls.addEventListener('change', () => {
      requestRender();
    });
    renderer.domElement.addEventListener('pointerdown', pauseMotionFromUserInput, { passive: true });
    renderer.domElement.addEventListener('pointerup', releaseMotionFromUserInput, { passive: true });
    renderer.domElement.addEventListener('pointercancel', releaseMotionFromUserInput, { passive: true });
    renderer.domElement.addEventListener('touchstart', pauseMotionFromUserInput, { passive: true });
    renderer.domElement.addEventListener('touchend', releaseMotionFromUserInput, { passive: true });
    renderer.domElement.addEventListener('touchcancel', releaseMotionFromUserInput, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 100);
      const h = Math.max(container.clientHeight, 100);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden && !stateRef.current.paused) {
        lastTime = performance.now();
        requestRender();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    sceneApiRef.current = { applyVisuals, triggerPresetTransition, setCameraMotionMode, requestRender };
    applyVisuals();
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', pauseMotionFromUserInput);
      renderer.domElement.removeEventListener('pointerup', releaseMotionFromUserInput);
      renderer.domElement.removeEventListener('pointercancel', releaseMotionFromUserInput);
      renderer.domElement.removeEventListener('touchstart', pauseMotionFromUserInput);
      renderer.domElement.removeEventListener('touchend', releaseMotionFromUserInput);
      renderer.domElement.removeEventListener('touchcancel', releaseMotionFromUserInput);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry && !disposedGeos.has(m.geometry)) {
            disposedGeos.add(m.geometry);
            m.geometry.dispose();
          }
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            if (mat && !disposedMats.has(mat)) {
              disposedMats.add(mat);
              mat.dispose();
            }
          });
        }
      });
      wallpaperHandle.cancel();
      disposeCustomModel();
      carPaintCache.forEach((entry) => {
        entry.map.dispose();
        entry.roughnessMap.dispose();
      });
      carPaintCache.clear();
      disposeDisposableList(phoneChargerDisposables);
      disposeDisposableList(airPodsDisposables);
      disposeDisposableList(faultOverlayDisposables);
      disposeDisposableList(retailLaptopDeskDisposables);
      wallpaperTex.dispose();
      brushedRoughMap.dispose();
      brushedBumpMap.dispose();
      frostedRoughMap.dispose();
      backGlassTex.dispose();
      lensTex.dispose();
      periscopeLensTex.dispose();
      laserLensTex.dispose();
      flashTex.dispose();
      carbonTex.dispose();
      carbonBump.dispose();
      carbonRough.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, [interactive]);

  useEffect(() => {
    if (!sceneApiRef.current) return;
    sceneApiRef.current.applyVisuals();
    sceneApiRef.current.requestRender();
  }, [
    product,
    studioBackground,
    showSPen,
    dualShowcase,
    casePattern,
    caseColorHex,
    hasScreenGuard,
    screenGuardStyle,
    hasLensProtector,
    lensProtectorStyle,
    hasKeyboardSkin,
    hasCoolingStand,
    showCharger,
    chargerStyle,
    chargerAccentHex,
    carFrontBumper,
    carRearBumper,
    carTyreStyle,
    carRimStyle,
    carAeroStyle,
    carWindowTint,
    showAirPods,
    airPodsColorHex,
    airPodsStyle,
    faultInspectMode,
    faults,
    arMode,
    autoRotate,
    showRetailLaptopDesk,
    laptopShopEnv,
    showCarBondEnvironment,
    carShopEnv,
  ]);

  // Separate lightweight trigger for charger plug-in/out & resume from pause (no geometry rebuild!)
  useEffect(() => {
    if (!sceneApiRef.current || paused) return;
    sceneApiRef.current.requestRender();
  }, [chargerPluggedIn, paused]);

  useEffect(() => {
    if (!sceneApiRef.current) return;
    sceneApiRef.current.setCameraMotionMode(cameraMotion);
  }, [cameraMotion]);

  useEffect(() => {
    if (!sceneApiRef.current) return;
    if (cameraMotion === 'off') {
      sceneApiRef.current.triggerPresetTransition(cameraPreset);
    }
  }, [cameraPreset, presetNonce, dualShowcase, autoRotate, product.id]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-center p-4">
          <div className="w-24 h-44 rounded-2xl border border-indigo-400/40 bg-gradient-to-b from-slate-700 to-slate-900 shadow-xl mb-2" />
          <p className="text-xs text-slate-300 font-medium">{product.name}</p>
        </div>
      )}
    </div>
  );
};

export const Phone3DCanvas = React.memo(Phone3DCanvasInner);
