import * as THREE from 'three';
import { AccessoryItem } from '../data/catalog';
import {
  buildCarAccessoriesRig,
  CarAccessoriesState,
} from './Showroom3DAssets';

export type ImportedGlbCategory = 'car' | 'phone' | 'laptop';

export interface ImportedGlbSharedTextures {
  carbonTex: THREE.CanvasTexture;
  carbonBump: THREE.CanvasTexture;
  carbonRough: THREE.CanvasTexture;
  frostedRoughMap: THREE.CanvasTexture;
  maxAnisotropy: number;
  getCachedCarPaint: (
    hex: string,
    buffedClean: boolean
  ) => { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
}

export interface ImportedGlbApplyState {
  casePattern: AccessoryItem['pattern'];
  caseColorHex: string;
  hasScreenGuard: boolean;
  screenGuardStyle: 'glass-9h' | 'privacy' | 'sapphire';
  hasLensProtector: boolean;
  lensProtectorStyle: 'titanium' | 'sapphire-ar';
  hasKeyboardSkin: boolean;
  hasCoolingStand: boolean;
  showCharger: boolean;
  chargerAccentHex: string;
  carFrontBumper: CarAccessoriesState['frontBumper'];
  carRearBumper: CarAccessoriesState['rearBumper'];
  carTyreStyle: CarAccessoriesState['tyreStyle'];
  carRimStyle: CarAccessoriesState['rimStyle'];
  carAeroStyle: CarAccessoriesState['aeroStyle'];
  carWindowTint: boolean;
  faultInspectMode: boolean;
  hasFaults: boolean;
  chassisFallbackHex: string;
}

export interface ImportedGlbCustomizerHandle {
  wrapperGroup: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
  bounds: THREE.Box3;
  applyState: (state: ImportedGlbApplyState) => void;
}

interface MaterialSnapshot {
  mat: THREE.Material;
  color: THREE.Color;
  map: THREE.Texture | null;
  roughnessMap: THREE.Texture | null;
  metalnessMap: THREE.Texture | null;
  bumpMap: THREE.Texture | null;
  bumpScale: number;
  normalMap: THREE.Texture | null;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  transparent: boolean;
  opacity: number;
  emissive: THREE.Color;
  emissiveIntensity: number;
  envMapIntensity: number;
  vertexColors: boolean;
  isPhysical: boolean;
  isStandard: boolean;
  isBasic: boolean;
}

type SemanticBucket =
  | 'paint'
  | 'rim'
  | 'glass'
  | 'caliper'
  | 'tyre'
  | 'screen'
  | 'lens'
  | 'keyboard'
  | 'body'
  | 'excluded';

const CAR_GLASS_RE = /glass|window|windshield|windscreen|visor|sunroof|tint|glazing|cockpit_?glass/i;
const CAR_CALIPER_RE = /caliper|brake_?pad|brembo/i;
const CAR_TYRE_RE = /tyre|tire|rubber|tread|sidewall/i;
const CAR_RIM_RE = /rim|alloy|wheel|spoke|hub|mag|lug_?nut/i;
const CAR_EXCLUDED_RE =
  /interior|seat|dash|steering|headlight|taillight|brake_?light|light|lamp|led|emblem|badge|logo|plate|license|grill|grille|exhaust|muffler|mirror_?glass|underbody|floor|engine|radiator|wiper|antenna|chrome_?trim|trim_?black|plastic_?dark/i;
const CAR_PAINT_RE =
  /carpaint|car_?paint|paint|body|chassis|hood|bonnet|door|fender|roof|trunk|boot|bumper|panel|shell|exterior|coat|lacquer|quarter|facia|car_?metal/i;

const PHONE_SCREEN_RE = /screen|display|oled|lcd|wallpaper|front_?glass|touch_?glass|panel_?front/i;
const PHONE_LENS_RE = /lens|camera|optic|sensor|flash|lidar|cam_?glass|cam_?ring/i;

const LAPTOP_SCREEN_RE = /screen|display|lcd|oled|monitor|wallpaper|panel/i;
const LAPTOP_KEYBOARD_RE = /key|keyboard|trackpad|touchpad|keycap/i;
const LAPTOP_BEZEL_RE = /bezel|lid|back|shell|cover|frame|hinge|chassis/i;

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.45, hh * 0.45);
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

function getColorLuminance(c: THREE.Color): number {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

/**
 * Ensures any untextured/STL-converted mesh has valid box-projected UVs once on load
 * so carbon weave and metallic finish textures render crisply without distorting geometry.
 */
function ensureMeshHasUVs(geo: THREE.BufferGeometry): void {
  if (geo.attributes.uv) return;
  const pos = geo.attributes.position;
  if (!pos || pos.count === 0) return;
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return;
  const size = new THREE.Vector3();
  bb.getSize(size);
  const sx = Math.max(size.x, 0.0001);
  const sy = Math.max(size.y, 0.0001);
  const sz = Math.max(size.z, 0.0001);
  const norm = geo.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = (pos.getX(i) - bb.min.x) / sx;
    const y = (pos.getY(i) - bb.min.y) / sy;
    const z = (pos.getZ(i) - bb.min.z) / sz;
    let nx = 0;
    let ny = 1;
    let nz = 0;
    if (norm) {
      nx = Math.abs(norm.getX(i));
      ny = Math.abs(norm.getY(i));
      nz = Math.abs(norm.getZ(i));
    }
    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = z;
    } else if (nx >= ny && nx >= nz) {
      uvs[i * 2] = z;
      uvs[i * 2 + 1] = y;
    } else {
      uvs[i * 2] = x;
      uvs[i * 2 + 1] = y;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function snapshotMaterial(mat: THREE.Material, maxAnisotropy: number): MaterialSnapshot {
  const isPhysical = (mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial === true;
  const isStandard = (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial === true;
  const isBasic = (mat as THREE.MeshBasicMaterial).isMeshBasicMaterial === true;
  const std = mat as THREE.MeshPhysicalMaterial;

  const enhanceTex = (t: THREE.Texture | null | undefined) => {
    if (t) {
      t.anisotropy = Math.max(t.anisotropy || 1, Math.min(maxAnisotropy, 4));
    }
  };
  enhanceTex(std.map);
  enhanceTex(std.normalMap);
  enhanceTex(std.roughnessMap);
  enhanceTex(std.metalnessMap);

  return {
    mat,
    color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
    map: std.map ?? null,
    roughnessMap: std.roughnessMap ?? null,
    metalnessMap: std.metalnessMap ?? null,
    bumpMap: std.bumpMap ?? null,
    bumpScale: typeof std.bumpScale === 'number' ? std.bumpScale : 1,
    normalMap: std.normalMap ?? null,
    roughness: typeof std.roughness === 'number' ? std.roughness : 0.5,
    metalness: typeof std.metalness === 'number' ? std.metalness : 0.1,
    clearcoat: isPhysical && typeof std.clearcoat === 'number' ? std.clearcoat : 0,
    clearcoatRoughness:
      isPhysical && typeof std.clearcoatRoughness === 'number' ? std.clearcoatRoughness : 0.2,
    transparent: Boolean(mat.transparent),
    opacity: typeof mat.opacity === 'number' ? mat.opacity : 1,
    emissive: std.emissive ? std.emissive.clone() : new THREE.Color(0x000000),
    emissiveIntensity: typeof std.emissiveIntensity === 'number' ? std.emissiveIntensity : 0,
    envMapIntensity: typeof std.envMapIntensity === 'number' ? std.envMapIntensity : 1,
    vertexColors: Boolean(mat.vertexColors),
    isPhysical,
    isStandard,
    isBasic,
  };
}

/**
 * Only sets `mat.needsUpdate = true` when a WebGL shader `#define` actually flips
 * (null <-> non-null texture slot, transparent flag, or vertexColors flag), preventing
 * expensive WebGL shader recompiles on every accessory tap.
 */
function applyMaterialPatch(
  snap: MaterialSnapshot,
  patch: {
    color?: string | number | THREE.Color;
    map?: THREE.Texture | null;
    roughnessMap?: THREE.Texture | null;
    metalnessMap?: THREE.Texture | null;
    bumpMap?: THREE.Texture | null;
    bumpScale?: number;
    roughness?: number;
    metalness?: number;
    clearcoat?: number;
    clearcoatRoughness?: number;
    transparent?: boolean;
    opacity?: number;
    emissive?: string | number | THREE.Color;
    emissiveIntensity?: number;
    envMapIntensity?: number;
    vertexColors?: boolean;
  }
): void {
  const m = snap.mat as THREE.MeshPhysicalMaterial;
  let needsProgramRecompile = false;

  if (patch.color !== undefined && m.color) {
    if (patch.color instanceof THREE.Color) {
      m.color.copy(patch.color);
    } else {
      m.color.set(patch.color);
    }
  }

  if (patch.map !== undefined && 'map' in m) {
    const prevHas = Boolean(m.map);
    const nextHas = Boolean(patch.map);
    m.map = patch.map;
    if (prevHas !== nextHas) needsProgramRecompile = true;
  }

  if (patch.roughnessMap !== undefined && 'roughnessMap' in m) {
    const prevHas = Boolean(m.roughnessMap);
    const nextHas = Boolean(patch.roughnessMap);
    m.roughnessMap = patch.roughnessMap;
    if (prevHas !== nextHas) needsProgramRecompile = true;
  }

  if (patch.metalnessMap !== undefined && 'metalnessMap' in m) {
    const prevHas = Boolean(m.metalnessMap);
    const nextHas = Boolean(patch.metalnessMap);
    m.metalnessMap = patch.metalnessMap;
    if (prevHas !== nextHas) needsProgramRecompile = true;
  }

  if (patch.bumpMap !== undefined && 'bumpMap' in m) {
    const prevHas = Boolean(m.bumpMap);
    const nextHas = Boolean(patch.bumpMap);
    m.bumpMap = patch.bumpMap;
    if (prevHas !== nextHas) needsProgramRecompile = true;
  }

  if (patch.bumpScale !== undefined && 'bumpScale' in m) {
    m.bumpScale = patch.bumpScale;
  }

  if (patch.roughness !== undefined && 'roughness' in m) {
    m.roughness = patch.roughness;
  }

  if (patch.metalness !== undefined && 'metalness' in m) {
    m.metalness = patch.metalness;
  }

  if (snap.isPhysical) {
    if (patch.clearcoat !== undefined) m.clearcoat = patch.clearcoat;
    if (patch.clearcoatRoughness !== undefined) m.clearcoatRoughness = patch.clearcoatRoughness;
  }

  if (patch.transparent !== undefined && m.transparent !== patch.transparent) {
    m.transparent = patch.transparent;
    needsProgramRecompile = true;
  }

  if (patch.opacity !== undefined) {
    m.opacity = patch.opacity;
  }

  if (patch.emissive !== undefined && m.emissive) {
    if (patch.emissive instanceof THREE.Color) {
      m.emissive.copy(patch.emissive);
    } else {
      m.emissive.set(patch.emissive);
    }
  }

  if (patch.emissiveIntensity !== undefined && 'emissiveIntensity' in m) {
    m.emissiveIntensity = patch.emissiveIntensity;
  }

  if (patch.envMapIntensity !== undefined && 'envMapIntensity' in m) {
    m.envMapIntensity = patch.envMapIntensity;
  }

  if (patch.vertexColors !== undefined && m.vertexColors !== patch.vertexColors) {
    m.vertexColors = patch.vertexColors;
    needsProgramRecompile = true;
  }

  if (needsProgramRecompile) {
    m.needsUpdate = true;
  }
}

function restoreMaterialSnapshot(snap: MaterialSnapshot): void {
  applyMaterialPatch(snap, {
    color: snap.color,
    map: snap.map,
    roughnessMap: snap.roughnessMap,
    metalnessMap: snap.metalnessMap,
    bumpMap: snap.bumpMap,
    bumpScale: snap.bumpScale,
    roughness: snap.roughness,
    metalness: snap.metalness,
    clearcoat: snap.clearcoat,
    clearcoatRoughness: snap.clearcoatRoughness,
    transparent: snap.transparent,
    opacity: snap.opacity,
    emissive: snap.emissive,
    emissiveIntensity: snap.emissiveIntensity,
    envMapIntensity: snap.envMapIntensity,
    vertexColors: snap.vertexColors,
  });
}

/**
 * Creates a non-destructive, zero-lag customizer for ANY imported or URL-loaded GLB
 * across Cars, Phones, and Laptops without modifying original mesh fidelity.
 */
export function createImportedGlbCustomizer(
  root: THREE.Object3D,
  category: ImportedGlbCategory,
  shared: ImportedGlbSharedTextures,
  options: {
    isBuiltInCarGlb?: boolean;
    isMercedes?: boolean;
    isSoftwareGl?: boolean;
  } = {}
): ImportedGlbCustomizerHandle {
  const disposables: Array<{ dispose: () => void }> = [];
  const wrapperGroup = new THREE.Group();
  const modelPivot = new THREE.Group();
  const overlayGroup = new THREE.Group();
  wrapperGroup.add(modelPivot);
  wrapperGroup.add(overlayGroup);

  // 1. Collect original GLB disposables + shadows + UV safeguard
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.castShadow = !options.isSoftwareGl;
      m.receiveShadow = !options.isSoftwareGl;
      if (m.geometry) {
        ensureMeshHasUVs(m.geometry);
        disposables.push(m.geometry);
      }
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mat) => {
        if (!mat) return;
        disposables.push(mat);
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) disposables.push(std.map);
        if (std.roughnessMap) disposables.push(std.roughnessMap);
        if (std.bumpMap) disposables.push(std.bumpMap);
        if (std.normalMap) disposables.push(std.normalMap);
        if (std.emissiveMap) disposables.push(std.emissiveMap);
      });
    }
  });

  // 2. Normalize orientation, scale & showroom centering
  modelPivot.add(root);
  root.updateMatrixWorld(true);

  if (options.isBuiltInCarGlb) {
    root.scale.setScalar(0.92);
    root.position.set(0, -0.16, 0);
  } else {
    const rawBox = new THREE.Box3().setFromObject(root);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);

    if (category === 'car') {
      // If car's longest axis is X instead of Z, rotate 90deg so front/rear align along Z
      if (rawSize.x > rawSize.z * 1.15) {
        root.rotation.y = Math.PI / 2;
      }
    } else if (category === 'phone') {
      // If phone was exported lying flat on XZ, stand it upright
      if (rawSize.y < Math.min(rawSize.x, rawSize.z) * 0.55) {
        root.rotation.x = -Math.PI / 2;
        root.updateMatrixWorld(true);
        const uprightBox = new THREE.Box3().setFromObject(root);
        uprightBox.getSize(rawSize);
      }
      // Ensure thin depth axis is Z so front/back faces +Z / -Z
      if (rawSize.x < rawSize.z * 0.6) {
        root.rotation.y = Math.PI / 2;
      }
    } else if (category === 'laptop') {
      // Ensure widest axis is X (keyboard/lid width)
      if (rawSize.z > rawSize.x * 1.15) {
        root.rotation.y = Math.PI / 2;
      }
    }

    root.updateMatrixWorld(true);
    const alignedBox = new THREE.Box3().setFromObject(root);
    const alignedSize = new THREE.Vector3();
    const alignedCenter = new THREE.Vector3();
    alignedBox.getSize(alignedSize);
    alignedBox.getCenter(alignedCenter);

    const maxDim = Math.max(alignedSize.x, alignedSize.y, alignedSize.z, 0.001);
    const targetSpan = category === 'car' ? 2.55 : category === 'laptop' ? 1.95 : 1.98;
    const scale = targetSpan / maxDim;

    root.scale.setScalar(scale);
    root.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(root);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    if (category === 'car') {
      // Rest rubber tyres flush on Ugandan car bond ground & shadowPlane (-0.718 / -0.715)
      root.position.set(-scaledCenter.x, -0.714 - scaledBox.min.y, -scaledCenter.z);
    } else if (category === 'laptop') {
      // Rest base rubber feet flush on Kampala retail desk top (-0.422)
      root.position.set(-scaledCenter.x, -0.422 - scaledBox.min.y, -scaledCenter.z);
    } else {
      // Center phone symmetrically at origin
      root.position.set(-scaledCenter.x, -scaledCenter.y, -scaledCenter.z);
    }
  }

  wrapperGroup.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);

  // 3. Semantic Mesh & Material Classification (runs ONCE on load)
  interface MeshInfo {
    mesh: THREE.Mesh;
    box: THREE.Box3;
    size: THREE.Vector3;
    center: THREE.Vector3;
    areaScore: number;
    fullName: string;
    bucket: SemanticBucket;
  }

  const meshInfos: MeshInfo[] = [];
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const mBox = new THREE.Box3().setFromObject(mesh);
    const mSize = new THREE.Vector3();
    const mCenter = new THREE.Vector3();
    mBox.getSize(mSize);
    mBox.getCenter(mCenter);
    const areaScore =
      mSize.x * mSize.y + mSize.y * mSize.z + mSize.x * mSize.z;

    const parentName = mesh.parent?.name || '';
    const matNames = (Array.isArray(mesh.material) ? mesh.material : [mesh.material])
      .map((mt) => mt?.name || '')
      .join(' ');
    const fullName = `${parentName} ${mesh.name} ${matNames}`;

    const primaryMat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as
      | THREE.MeshPhysicalMaterial
      | undefined;

    let bucket: SemanticBucket = 'excluded';

    if (category === 'car') {
      const relY = (mCenter.y - bounds.min.y) / Math.max(size.y, 0.001);
      const absRelX = Math.abs(mCenter.x - center.x) / Math.max(size.x * 0.5, 0.001);
      const inWheelZone = relY < 0.44 && absRelX > 0.58;
      const matColorLum = primaryMat?.color ? getColorLuminance(primaryMat.color) : 0.5;
      const matRough = typeof primaryMat?.roughness === 'number' ? primaryMat.roughness : 0.5;
      const matMetal = typeof primaryMat?.metalness === 'number' ? primaryMat.metalness : 0.1;
      const matEmissiveLum = primaryMat?.emissive ? getColorLuminance(primaryMat.emissive) : 0;
      const isEmissiveLight =
        (primaryMat?.emissiveIntensity ?? 0) > 0.45 && matEmissiveLum > 0.18;
      const isTransGlass =
        Boolean(primaryMat?.transparent && (primaryMat?.opacity ?? 1) < 0.92) ||
        Boolean(
          primaryMat &&
            'transmission' in primaryMat &&
            typeof primaryMat.transmission === 'number' &&
            primaryMat.transmission > 0.12
        );

      if (matNames.includes('CarPaint') || CAR_PAINT_RE.test(fullName)) {
        bucket = 'paint';
      } else if (matNames.includes('CarGlass') || CAR_GLASS_RE.test(fullName) || isTransGlass) {
        bucket = 'glass';
      } else if (matNames.includes('BrakeCaliper') || CAR_CALIPER_RE.test(fullName)) {
        bucket = 'caliper';
      } else if (CAR_TYRE_RE.test(fullName)) {
        bucket = 'tyre';
      } else if (matNames.includes('AlloyRim') || (CAR_RIM_RE.test(fullName) && !/steering/i.test(fullName))) {
        bucket = 'rim';
      } else if (CAR_EXCLUDED_RE.test(fullName) || isEmissiveLight) {
        bucket = 'excluded';
      } else if (inWheelZone && matColorLum < 0.1 && matRough > 0.62 && matMetal < 0.3) {
        bucket = 'tyre';
      } else if (inWheelZone && matMetal >= 0.48) {
        bucket = 'rim';
      } else {
        bucket = 'excluded'; // Candidate for fallback if no explicit paint was named
      }
    } else if (category === 'phone') {
      const nearFrontZ =
        mBox.max.z >= bounds.max.z - Math.max(size.z * 0.18, 0.025) &&
        mSize.z <= Math.max(size.z * 0.35, 0.04) &&
        mSize.x >= size.x * 0.55 &&
        mSize.y >= size.y * 0.55;

      if (PHONE_SCREEN_RE.test(fullName) || nearFrontZ) {
        bucket = 'screen';
      } else if (PHONE_LENS_RE.test(fullName)) {
        bucket = 'lens';
      } else {
        bucket = 'body';
      }
    } else {
      // Laptop
      const isScreenByName =
        LAPTOP_SCREEN_RE.test(fullName) && !LAPTOP_BEZEL_RE.test(mesh.name || '');
      const relY = (mCenter.y - bounds.min.y) / Math.max(size.y, 0.001);
      const isUpperDisplayPlane =
        relY > 0.42 &&
        Boolean(primaryMat?.map || (primaryMat?.emissiveIntensity ?? 0) > 0.2) &&
        mSize.x > size.x * 0.55 &&
        mSize.y > size.y * 0.38 &&
        Math.min(mSize.z, mSize.y) < size.z * 0.35;

      if (isScreenByName || isUpperDisplayPlane) {
        bucket = 'screen';
      } else if (LAPTOP_KEYBOARD_RE.test(fullName)) {
        bucket = 'keyboard';
      } else {
        bucket = 'body';
      }
    }

    meshInfos.push({
      mesh,
      box: mBox,
      size: mSize,
      center: mCenter,
      areaScore,
      fullName,
      bucket,
    });
  });

  // Fallback heuristics for generic / unnamed / single-mesh imported GLBs:
  if (category === 'car') {
    const hasExplicitPaint = meshInfos.some((info) => info.bucket === 'paint');
    if (!hasExplicitPaint) {
      const candidates = meshInfos
        .filter((info) => {
          if (
            info.bucket === 'glass' ||
            info.bucket === 'tyre' ||
            info.bucket === 'rim' ||
            info.bucket === 'caliper'
          ) {
            return false;
          }
          if (CAR_EXCLUDED_RE.test(info.fullName)) return false;
          return true;
        })
        .sort((a, b) => b.areaScore - a.areaScore);

      if (candidates.length > 0) {
        const topArea = candidates[0].areaScore;
        candidates.forEach((c, idx) => {
          if (idx === 0 || c.areaScore >= topArea * 0.14) {
            c.bucket = 'paint';
          }
        });
      } else if (meshInfos.length > 0) {
        // Single-mesh scanned car fallback
        const largest = [...meshInfos].sort((a, b) => b.areaScore - a.areaScore)[0];
        largest.bucket = 'paint';
      }
    }
  } else if (category === 'phone') {
    const hasBody = meshInfos.some((info) => info.bucket === 'body');
    if (!hasBody && meshInfos.length > 0) {
      // Single-mesh phone scan: allow material wrap while screen guard sits cleanly in front
      meshInfos.forEach((info) => {
        if (info.bucket !== 'lens') info.bucket = 'body';
      });
    }
  } else if (category === 'laptop') {
    const hasBody = meshInfos.some((info) => info.bucket === 'body');
    if (!hasBody && meshInfos.length > 0) {
      meshInfos.forEach((info) => {
        if (info.bucket !== 'screen') info.bucket = 'body';
      });
    }
  }

  // Isolate shared material instances across conflicting buckets so changing body never tints screen/glass
  const materialOwnerBucket = new Map<THREE.Material, SemanticBucket>();
  const bucketSnapshots: Record<SemanticBucket, MaterialSnapshot[]> = {
    paint: [],
    rim: [],
    glass: [],
    caliper: [],
    tyre: [],
    screen: [],
    lens: [],
    keyboard: [],
    body: [],
    excluded: [],
  };
  const seenSnapshots = new Map<THREE.Material, MaterialSnapshot>();

  const registerMaterial = (mat: THREE.Material, bucket: SemanticBucket): THREE.Material => {
    const existingBucket = materialOwnerBucket.get(mat);
    let targetMat = mat;
    if (existingBucket && existingBucket !== bucket) {
      targetMat = mat.clone();
      disposables.push(targetMat);
    }
    materialOwnerBucket.set(targetMat, bucket);
    let snap = seenSnapshots.get(targetMat);
    if (!snap) {
      snap = snapshotMaterial(targetMat, shared.maxAnisotropy);
      seenSnapshots.set(targetMat, snap);
      bucketSnapshots[bucket].push(snap);
    }
    return targetMat;
  };

  meshInfos.forEach((info) => {
    if (info.bucket === 'excluded') return;
    if (Array.isArray(info.mesh.material)) {
      info.mesh.material = info.mesh.material.map((m) =>
        m ? registerMaterial(m, info.bucket) : m
      );
    } else if (info.mesh.material) {
      info.mesh.material = registerMaterial(info.mesh.material, info.bucket);
    }
  });

  // =========================================================================
  // 4. Category-Specific Bounding-Box-Fitted Zero-Lag 3D Accessory Overlays
  // =========================================================================

  // --- A) CAR OVERLAYS ---
  let carRig: ReturnType<typeof buildCarAccessoriesRig> | null = null;
  if (category === 'car') {
    const isSedan = options.isBuiltInCarGlb
      ? Boolean(options.isMercedes)
      : size.y / Math.max(size.z, 0.001) < 0.35;
    carRig = buildCarAccessoriesRig(isSedan);
    disposables.push(...carRig.disposables);

    if (options.isBuiltInCarGlb) {
      // Built-in car GLBs match showroom reference units directly inside root
      root.add(carRig.group);
    } else {
      // Dynamically fit rig to any imported car GLB's exact bounding box
      const refW = 1.06;
      const refL = 2.74;
      const refH = isSedan ? 0.9 : 1.08;
      const refMinY = isSedan ? -0.45 : -0.46;

      const sx = THREE.MathUtils.clamp(size.x / refW, 0.55, 2.1);
      const sy = THREE.MathUtils.clamp(size.y / refH, 0.55, 2.1);
      const sz = THREE.MathUtils.clamp(size.z / refL, 0.55, 2.2);

      carRig.group.scale.set(sx, sy, sz);
      carRig.group.position.set(
        center.x,
        bounds.min.y - refMinY * sy,
        center.z
      );
      overlayGroup.add(carRig.group);
    }
  }

  // --- B) PHONE OVERLAYS (Slim Protective Case Rim + MagSafe + Screen Guard + Lens Rings) ---
  let phoneCaseGroup: THREE.Group | null = null;
  let phoneCaseMat: THREE.MeshPhysicalMaterial | null = null;
  let phoneMagSafeGroup: THREE.Group | null = null;
  let phoneScreenGuardMesh: THREE.Mesh | null = null;
  let phoneScreenGuardBorderMesh: THREE.Mesh | null = null;
  let phoneScreenGuardMat: THREE.MeshPhysicalMaterial | null = null;
  let phoneScreenGuardBorderMat: THREE.MeshBasicMaterial | null = null;
  let phoneLensGroup: THREE.Group | null = null;
  let phoneLensMat: THREE.MeshPhysicalMaterial | null = null;

  if (category === 'phone') {
    const pw = Math.max(size.x, 0.45);
    const ph = Math.max(size.y, 0.85);
    const pd = Math.max(size.z, 0.06);
    const cornerR = Math.min(pw, ph) * 0.12;

    // 1) Precision Perimeter Bumper & Rear Protective Case Frame
    phoneCaseGroup = new THREE.Group();
    phoneCaseGroup.visible = false;
    overlayGroup.add(phoneCaseGroup);

    phoneCaseMat = new THREE.MeshPhysicalMaterial({
      color: '#1e2430',
      roughness: 0.52,
      metalness: 0.08,
      clearcoat: 0.25,
      envMapIntensity: 0.55,
    });
    disposables.push(phoneCaseMat);

    const outerW = pw + 0.028;
    const outerH = ph + 0.028;
    const outerShape = createRoundedRectShape(outerW, outerH, cornerR + 0.012);
    const innerHole = createRoundedRectShape(pw - 0.022, ph - 0.022, Math.max(0.02, cornerR - 0.008));
    outerShape.holes.push(innerHole);

    const bumperGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: pd + 0.016,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 14,
    });
    bumperGeo.center();
    const bumperMesh = new THREE.Mesh(bumperGeo, phoneCaseMat);
    bumperMesh.position.copy(center);
    phoneCaseGroup.add(bumperMesh);
    disposables.push(bumperGeo);

    // Subtle back protective plate with upper camera cutout window
    const backShape = createRoundedRectShape(outerW - 0.004, outerH - 0.004, cornerR + 0.01);
    const camCutW = pw * 0.44;
    const camCutH = ph * 0.29;
    const camCutX = pw * 0.17;
    const camCutY = ph * 0.27;
    const camPath = new THREE.Path();
    const cx0 = camCutX - camCutW / 2;
    const cy0 = camCutY - camCutH / 2;
    const cr = 0.04;
    camPath.moveTo(cx0 + cr, cy0);
    camPath.lineTo(cx0 + camCutW - cr, cy0);
    camPath.quadraticCurveTo(cx0 + camCutW, cy0, cx0 + camCutW, cy0 + cr);
    camPath.lineTo(cx0 + camCutW, cy0 + camCutH - cr);
    camPath.quadraticCurveTo(cx0 + camCutW, cy0 + camCutH, cx0 + camCutW - cr, cy0 + camCutH);
    camPath.lineTo(cx0 + cr, cy0 + camCutH);
    camPath.quadraticCurveTo(cx0, cy0 + camCutH, cx0, cy0 + camCutH - cr);
    camPath.lineTo(cx0, cy0 + cr);
    camPath.quadraticCurveTo(cx0, cy0, cx0 + cr, cy0);
    backShape.holes.push(camPath);

    const backPlateGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 14,
    });
    backPlateGeo.center();
    const bpPos = backPlateGeo.attributes.position;
    const bpUv = backPlateGeo.attributes.uv;
    for (let i = 0; i < bpPos.count; i++) {
      bpUv.setXY(i, (bpPos.getX(i) + outerW / 2) / outerW, (bpPos.getY(i) + outerH / 2) / outerH);
    }
    const backPlateMesh = new THREE.Mesh(backPlateGeo, phoneCaseMat);
    backPlateMesh.position.set(center.x, center.y, bounds.min.z - 0.01);
    phoneCaseGroup.add(backPlateMesh);
    disposables.push(backPlateGeo);

    // 2) MagSafe Ring on rear face (for Crystal Clear shell)
    phoneMagSafeGroup = new THREE.Group();
    phoneMagSafeGroup.visible = false;
    const magMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.1,
      transparent: true,
      opacity: 0.84,
    });
    const magRingGeo = new THREE.RingGeometry(pw * 0.22, pw * 0.275, 40);
    const magRing = new THREE.Mesh(magRingGeo, magMat);
    magRing.rotation.y = Math.PI;
    magRing.position.set(center.x, center.y + ph * 0.015, bounds.min.z - 0.02);
    const magBarGeo = new THREE.PlaneGeometry(pw * 0.052, ph * 0.085);
    const magBar = new THREE.Mesh(magBarGeo, magMat);
    magBar.rotation.y = Math.PI;
    magBar.position.set(center.x, center.y - ph * 0.17, bounds.min.z - 0.02);
    phoneMagSafeGroup.add(magRing, magBar);
    overlayGroup.add(phoneMagSafeGroup);
    disposables.push(magMat, magRingGeo, magBarGeo);

    // 3) Front Screen Guard + Crisp Edge Border
    const guardShape = createRoundedRectShape(pw * 0.94, ph * 0.96, cornerR * 0.85);
    const guardGeo = new THREE.ShapeGeometry(guardShape, 14);
    phoneScreenGuardMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 0.8,
      iridescence: 0.18,
      depthWrite: false,
    });
    phoneScreenGuardMesh = new THREE.Mesh(guardGeo, phoneScreenGuardMat);
    phoneScreenGuardMesh.position.set(center.x, center.y, bounds.max.z + 0.012);
    phoneScreenGuardMesh.visible = false;
    overlayGroup.add(phoneScreenGuardMesh);

    const guardBorderOuter = createRoundedRectShape(pw * 0.955, ph * 0.975, cornerR * 0.88);
    const guardBorderInner = createRoundedRectShape(pw * 0.925, ph * 0.945, cornerR * 0.82);
    guardBorderOuter.holes.push(guardBorderInner);
    const guardBorderGeo = new THREE.ShapeGeometry(guardBorderOuter, 14);
    phoneScreenGuardBorderMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    phoneScreenGuardBorderMesh = new THREE.Mesh(guardBorderGeo, phoneScreenGuardBorderMat);
    phoneScreenGuardBorderMesh.position.set(center.x, center.y, bounds.max.z + 0.014);
    phoneScreenGuardBorderMesh.visible = false;
    overlayGroup.add(phoneScreenGuardBorderMesh);
    disposables.push(guardGeo, phoneScreenGuardMat, guardBorderGeo, phoneScreenGuardBorderMat);

    // 4) Rear Camera Lens Protector Rings (snap to detected lenses or flagship rear island)
    phoneLensGroup = new THREE.Group();
    phoneLensGroup.visible = false;
    phoneLensMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8d2c6,
      metalness: 0.94,
      roughness: 0.2,
      clearcoat: 0.65,
      iridescence: 0.14,
    });
    disposables.push(phoneLensMat);

    const detectedLenses = meshInfos.filter(
      (i) => i.bucket === 'lens' && i.center.z <= center.z + size.z * 0.15
    );
    const ringRadius = Math.max(pw * 0.088, 0.058);
    const lensRingGeo = new THREE.TorusGeometry(ringRadius, ringRadius * 0.18, 12, 28);
    disposables.push(lensRingGeo);

    if (detectedLenses.length > 0 && detectedLenses.length <= 6) {
      detectedLenses.forEach((lInfo) => {
        const ring = new THREE.Mesh(lensRingGeo, phoneLensMat!);
        ring.position.set(lInfo.center.x, lInfo.center.y, Math.min(lInfo.box.min.z, bounds.min.z) - 0.014);
        phoneLensGroup!.add(ring);
      });
    } else {
      const lx = center.x + pw * 0.24;
      [0.36, 0.24, 0.12].forEach((ry) => {
        const ring = new THREE.Mesh(lensRingGeo, phoneLensMat!);
        ring.position.set(lx, center.y + ph * ry, bounds.min.z - 0.018);
        phoneLensGroup!.add(ring);
      });
    }
    overlayGroup.add(phoneLensGroup);
  }

  // --- C) LAPTOP OVERLAYS (Privacy Filter + Keyboard Skin + USB-C Hub + Cooling Stand + Animated 65W Charger) ---
  let laptopPrivacyMesh: THREE.Mesh | null = null;
  let laptopKbSkinMesh: THREE.Mesh | null = null;
  let laptopUsbHubGroup: THREE.Group | null = null;
  let laptopCoolingStandGroup: THREE.Group | null = null;
  let laptopChargerGroup: THREE.Group | null = null;
  let laptopChargerTrimMat: THREE.MeshStandardMaterial | null = null;
  const laptopPivotBaseY = modelPivot.position.y;

  if (category === 'laptop') {
    const lw = Math.max(size.x, 1.2);
    const lh = Math.max(size.y, 0.55);
    const ld = Math.max(size.z, 0.75);

    // 1) Magnetic Anti-Spy Privacy Screen Filter
    const screenInfos = meshInfos.filter((i) => i.bucket === 'screen');
    const screenBox = new THREE.Box3();
    if (screenInfos.length > 0) {
      screenInfos.forEach((sInfo) => screenBox.union(sInfo.box));
    } else {
      screenBox.min.set(bounds.min.x + lw * 0.06, bounds.min.y + lh * 0.16, bounds.min.z + ld * 0.06);
      screenBox.max.set(bounds.max.x - lw * 0.06, bounds.max.y - lh * 0.05, bounds.min.z + ld * 0.14);
    }
    const sbSize = new THREE.Vector3();
    const sbCenter = new THREE.Vector3();
    screenBox.getSize(sbSize);
    screenBox.getCenter(sbCenter);

    const privGeo = new THREE.PlaneGeometry(Math.max(sbSize.x, lw * 0.82), Math.max(sbSize.y, lh * 0.65));
    const privMat = new THREE.MeshBasicMaterial({
      color: 0x050814,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    laptopPrivacyMesh = new THREE.Mesh(privGeo, privMat);
    laptopPrivacyMesh.position.set(sbCenter.x, sbCenter.y, screenBox.max.z + 0.015);
    laptopPrivacyMesh.visible = false;
    modelPivot.add(laptopPrivacyMesh);
    disposables.push(privGeo, privMat);

    // 2) Translucent Silicone Keyboard Skin
    const kbInfos = meshInfos.filter((i) => i.bucket === 'keyboard');
    const kbBox = new THREE.Box3();
    if (kbInfos.length > 0) {
      kbInfos.forEach((kInfo) => kbBox.union(kInfo.box));
    } else {
      kbBox.min.set(bounds.min.x + lw * 0.12, bounds.min.y + lh * 0.05, bounds.min.z + ld * 0.25);
      kbBox.max.set(bounds.max.x - lw * 0.12, bounds.min.y + lh * 0.09, bounds.max.z - ld * 0.26);
    }
    const kbSize = new THREE.Vector3();
    const kbCenter = new THREE.Vector3();
    kbBox.getSize(kbSize);
    kbBox.getCenter(kbCenter);

    const kbGeo = new THREE.BoxGeometry(
      Math.max(kbSize.x, lw * 0.72),
      0.014,
      Math.max(kbSize.z, ld * 0.42)
    );
    const kbMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.36,
      roughness: 0.65,
      clearcoat: 0.18,
    });
    laptopKbSkinMesh = new THREE.Mesh(kbGeo, kbMat);
    laptopKbSkinMesh.position.set(kbCenter.x, kbBox.max.y + 0.008, kbCenter.z);
    laptopKbSkinMesh.visible = false;
    modelPivot.add(laptopKbSkinMesh);
    disposables.push(kbGeo, kbMat);

    // 3) Side USB-C 7-in-1 Aluminum Hub
    laptopUsbHubGroup = new THREE.Group();
    laptopUsbHubGroup.visible = false;
    const hubMat = new THREE.MeshPhysicalMaterial({
      color: 0x9aa4b2,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.3,
    });
    const hubDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e222a, roughness: 0.75 });
    const hubLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const hubBodyGeo = new THREE.BoxGeometry(0.14, 0.044, 0.42);
    const hubCableGeo = new THREE.BoxGeometry(0.14, 0.018, 0.022);
    const hubLedGeo = new THREE.SphereGeometry(0.012, 8, 8);
    const hubY = bounds.min.y + 0.04;
    const hubBody = new THREE.Mesh(hubBodyGeo, hubMat);
    hubBody.position.set(bounds.min.x - 0.19, hubY, center.z + ld * 0.08);
    const hubCable = new THREE.Mesh(hubCableGeo, hubDarkMat);
    hubCable.position.set(bounds.min.x - 0.06, hubY, center.z + ld * 0.08);
    const hubLed = new THREE.Mesh(hubLedGeo, hubLedMat);
    hubLed.position.set(bounds.min.x - 0.19, hubY + 0.026, center.z + ld * 0.08 - 0.14);
    laptopUsbHubGroup.add(hubBody, hubCable, hubLed);
    modelPivot.add(laptopUsbHubGroup);
    disposables.push(hubMat, hubDarkMat, hubLedMat, hubBodyGeo, hubCableGeo, hubLedGeo);

    // 4) Brushed Aluminum Cooling Riser Stand (stationary on desk while laptopPivot tilts up)
    laptopCoolingStandGroup = new THREE.Group();
    laptopCoolingStandGroup.visible = false;
    const standMat = new THREE.MeshPhysicalMaterial({
      color: 0x9aa4b2,
      metalness: 0.88,
      roughness: 0.26,
      clearcoat: 0.25,
    });
    const footGeo = new THREE.BoxGeometry(0.11, 0.026, ld * 0.86);
    const armGeo = new THREE.BoxGeometry(0.11, 0.028, ld * 0.9);
    const strutGeo = new THREE.BoxGeometry(0.09, 0.22, 0.032);
    const standY = bounds.min.y - 0.02;
    [-lw * 0.34, lw * 0.34].forEach((sx) => {
      const foot = new THREE.Mesh(footGeo, standMat);
      foot.position.set(center.x + sx, standY, center.z);
      const arm = new THREE.Mesh(armGeo, standMat);
      arm.position.set(center.x + sx, standY + 0.14, center.z);
      arm.rotation.x = 0.14;
      const strut = new THREE.Mesh(strutGeo, standMat);
      strut.position.set(center.x + sx, standY + 0.09, center.z - ld * 0.28);
      strut.rotation.x = -0.22;
      laptopCoolingStandGroup!.add(foot, arm, strut);
    });
    const slatGeo = new THREE.BoxGeometry(lw * 0.68, 0.018, 0.09);
    [-ld * 0.18, 0, ld * 0.18].forEach((sz) => {
      const slat = new THREE.Mesh(slatGeo, standMat);
      slat.position.set(center.x, standY + 0.14 - sz * 0.14, center.z + sz);
      slat.rotation.x = 0.14;
      laptopCoolingStandGroup!.add(slat);
    });
    overlayGroup.add(laptopCoolingStandGroup);
    disposables.push(standMat, footGeo, armGeo, strutGeo, slatGeo);

    // 5) 65W USB-C Power Adapter + Live Plug-In / Plug-Out Connector
    laptopChargerGroup = new THREE.Group();
    laptopChargerGroup.name = 'laptopIncludedChargerRoot';
    laptopChargerGroup.visible = false;
    modelPivot.add(laptopChargerGroup);

    const brickMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e222b,
      roughness: 0.42,
      metalness: 0.18,
      clearcoat: 0.25,
    });
    laptopChargerTrimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.78 });
    const metalTipMat = new THREE.MeshStandardMaterial({
      color: 0xd8dee9,
      metalness: 0.92,
      roughness: 0.18,
    });
    const brickLedMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: new THREE.Color(0x34d399),
      emissiveIntensity: 0.3,
      roughness: 0.2,
    });

    const portY = bounds.min.y + 0.04;
    const portZ = center.z - ld * 0.22;
    const brickGeo = new THREE.BoxGeometry(0.34, 0.1, 0.2);
    const brick = new THREE.Mesh(brickGeo, brickMat);
    brick.position.set(bounds.min.x - 0.62, portY + 0.02, portZ);
    const stripeGeo = new THREE.BoxGeometry(0.3, 0.012, 0.018);
    const stripe = new THREE.Mesh(stripeGeo, laptopChargerTrimMat);
    stripe.position.set(bounds.min.x - 0.62, portY + 0.072, portZ);
    const ledGeo = new THREE.SphereGeometry(0.012, 8, 8);
    const led = new THREE.Mesh(ledGeo, brickLedMat);
    led.position.set(bounds.min.x - 0.5, portY + 0.072, portZ);
    led.userData.isChargerLed = true;

    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bounds.min.x - 0.45, portY, portZ),
      new THREE.Vector3(bounds.min.x - 0.34, portY - 0.01, portZ - 0.05),
      new THREE.Vector3(bounds.min.x - 0.22, portY, portZ - 0.02),
      new THREE.Vector3(bounds.min.x - 0.14, portY, portZ),
    ]);
    const cordGeo = new THREE.TubeGeometry(cordCurve, 16, 0.011, 8, false);
    const cord = new THREE.Mesh(cordGeo, cableMat);
    laptopChargerGroup.add(brick, stripe, led, cord);

    const plugGroup = new THREE.Group();
    plugGroup.name = 'chargerPlugGroup';
    plugGroup.userData.axis = 'x';
    plugGroup.userData.pluggedVal = bounds.min.x - 0.04;
    plugGroup.userData.unpluggedVal = bounds.min.x - 0.24;
    plugGroup.position.set(bounds.min.x - 0.04, portY, portZ);
    const plugGripGeo = new THREE.BoxGeometry(0.09, 0.036, 0.05);
    const plugGrip = new THREE.Mesh(plugGripGeo, brickMat);
    plugGrip.position.set(-0.02, 0, 0);
    const tipGeo = new THREE.BoxGeometry(0.055, 0.016, 0.034);
    const tip = new THREE.Mesh(tipGeo, metalTipMat);
    tip.position.set(0.044, 0, 0);
    plugGroup.add(plugGrip, tip);
    laptopChargerGroup.add(plugGroup);

    disposables.push(
      brickMat,
      laptopChargerTrimMat,
      cableMat,
      metalTipMat,
      brickLedMat,
      brickGeo,
      stripeGeo,
      ledGeo,
      cordGeo,
      plugGripGeo,
      tipGeo
    );
  }

  // =========================================================================
  // 5. Instantaneous <0.1ms State Applier (Zero Geometry Rebuilds, Zero Lag)
  // =========================================================================
  const applyState = (st: ImportedGlbApplyState) => {
    const isFactory = st.casePattern === 'none';
    const isCarbon = st.casePattern === 'carbon';
    const isClear = st.casePattern === 'clear';
    const isMatte = st.casePattern === 'matte';
    const isSilicone = st.casePattern === 'silicone';

    // --- CAR ---
    if (category === 'car') {
      const buffedClean = st.hasScreenGuard || !isFactory;
      const effectiveRimStyle: CarAccessoriesState['rimStyle'] =
        st.carRimStyle && st.carRimStyle !== 'none'
          ? st.carRimStyle
          : st.hasLensProtector
          ? 'gunmetal'
          : 'none';

      // Body Paint / Wrap / Carbon / 9H Ceramic
      bucketSnapshots.paint.forEach((snap) => {
        if (isFactory && !st.hasScreenGuard) {
          if (options.isBuiltInCarGlb) {
            const { map: paintMap, roughnessMap: paintRough } = shared.getCachedCarPaint(
              st.chassisFallbackHex,
              false
            );
            applyMaterialPatch(snap, {
              color: 0xffffff,
              map: paintMap,
              roughnessMap: paintRough,
              roughness: 0.36,
              clearcoat: 0.56,
              clearcoatRoughness: 0.32,
              envMapIntensity: 0.58,
            });
          } else {
            restoreMaterialSnapshot(snap);
          }
        } else if (isFactory && st.hasScreenGuard) {
          // 9H Ceramic Buff on top of original GLB finish
          if (options.isBuiltInCarGlb) {
            const { map: paintMap, roughnessMap: paintRough } = shared.getCachedCarPaint(
              st.chassisFallbackHex,
              true
            );
            applyMaterialPatch(snap, {
              color: 0xffffff,
              map: paintMap,
              roughnessMap: paintRough,
              roughness: 0.18,
              clearcoat: 0.94,
              clearcoatRoughness: 0.08,
              envMapIntensity: 0.72,
            });
          } else {
            restoreMaterialSnapshot(snap);
            applyMaterialPatch(snap, {
              roughness: Math.min(snap.roughness, 0.16),
              clearcoat: 0.96,
              clearcoatRoughness: 0.07,
              envMapIntensity: Math.max(snap.envMapIntensity, 0.85),
            });
          }
        } else if (isClear) {
          // PPF Clear Gloss Shield: preserve original GLB paint underneath with deep wet clearcoat
          restoreMaterialSnapshot(snap);
          applyMaterialPatch(snap, {
            roughness: 0.12,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            envMapIntensity: Math.max(snap.envMapIntensity, 0.95),
          });
        } else if (isCarbon) {
          applyMaterialPatch(snap, {
            color: 0xffffff,
            map: shared.carbonTex,
            roughnessMap: shared.carbonRough,
            metalnessMap: null,
            bumpMap: shared.carbonBump,
            bumpScale: 0.015,
            roughness: 0.32,
            metalness: 0.25,
            clearcoat: 0.72,
            clearcoatRoughness: 0.16,
            envMapIntensity: 0.68,
            vertexColors: false,
          });
        } else {
          const { map: paintMap, roughnessMap: paintRough } = shared.getCachedCarPaint(
            st.caseColorHex,
            buffedClean
          );
          applyMaterialPatch(snap, {
            color: 0xffffff,
            map: paintMap,
            roughnessMap: paintRough,
            metalnessMap: null,
            bumpMap: snap.bumpMap,
            roughness: isMatte ? 0.56 : buffedClean ? 0.2 : 0.32,
            metalness: isMatte ? 0.18 : 0.42,
            clearcoat: isMatte ? 0.18 : buffedClean ? 0.94 : 0.65,
            clearcoatRoughness: isMatte ? 0.48 : buffedClean ? 0.09 : 0.24,
            envMapIntensity: isMatte ? 0.48 : 0.68,
            vertexColors: false,
          });
        }

        // Fault Inspect Tint Overlay
        if (st.faultInspectMode) {
          applyMaterialPatch(snap, {
            emissive: st.hasFaults ? 0x7f1d1d : 0x064e3b,
            emissiveIntensity: st.hasFaults ? 0.38 : 0.2,
          });
        } else {
          applyMaterialPatch(snap, {
            emissive: snap.emissive,
            emissiveIntensity: snap.emissiveIntensity,
          });
        }
      });

      // Alloy Rims
      bucketSnapshots.rim.forEach((snap) => {
        if (effectiveRimStyle === 'gunmetal') {
          applyMaterialPatch(snap, {
            color: 0x3f4c5e,
            map: null,
            roughnessMap: null,
            metalnessMap: null,
            roughness: 0.28,
            metalness: 0.92,
            vertexColors: false,
          });
        } else if (effectiveRimStyle === 'bronze') {
          applyMaterialPatch(snap, {
            color: 0xc29352,
            map: null,
            roughnessMap: null,
            metalnessMap: null,
            roughness: 0.24,
            metalness: 0.9,
            vertexColors: false,
          });
        } else if (effectiveRimStyle === 'chrome') {
          applyMaterialPatch(snap, {
            color: 0xf8fafc,
            map: null,
            roughnessMap: null,
            metalnessMap: null,
            roughness: 0.08,
            metalness: 0.98,
            vertexColors: false,
          });
        } else if (options.isBuiltInCarGlb) {
          applyMaterialPatch(snap, {
            color: 0xd1d9e6,
            roughness: 0.22,
            metalness: 0.88,
          });
        } else {
          restoreMaterialSnapshot(snap);
        }
      });

      // Brake Calipers
      bucketSnapshots.caliper.forEach((snap) => {
        if (st.carTyreStyle === 'sport-pzero') {
          applyMaterialPatch(snap, { color: 0xef4444, map: null, vertexColors: false });
        } else if (effectiveRimStyle === 'bronze') {
          applyMaterialPatch(snap, { color: 0xd97706, map: null, vertexColors: false });
        } else if (options.isBuiltInCarGlb) {
          applyMaterialPatch(snap, { color: 0x64748b });
        } else {
          restoreMaterialSnapshot(snap);
        }
      });

      // Windows / Glass Tint
      bucketSnapshots.glass.forEach((snap) => {
        if (st.carWindowTint) {
          applyMaterialPatch(snap, {
            color: 0x04070d,
            transparent: true,
            opacity: 0.94,
            roughness: 0.06,
            vertexColors: false,
          });
        } else if (options.isBuiltInCarGlb) {
          applyMaterialPatch(snap, {
            color: 0x0b1422,
            transparent: true,
            opacity: 0.64,
            roughness: 0.12,
          });
        } else {
          restoreMaterialSnapshot(snap);
        }
      });

      if (carRig) {
        carRig.applyAccessories({
          frontBumper: st.carFrontBumper,
          rearBumper: st.carRearBumper,
          tyreStyle: st.carTyreStyle,
          rimStyle: effectiveRimStyle,
          aeroStyle: st.carAeroStyle,
          windowTint: st.carWindowTint,
        });
      }
      return;
    }

    // --- PHONE ---
    if (category === 'phone') {
      // Body & Back Skin / Wrap (leaves screen & lenses untouched!)
      bucketSnapshots.body.forEach((snap) => {
        if (isFactory) {
          restoreMaterialSnapshot(snap);
        } else if (isClear) {
          restoreMaterialSnapshot(snap);
          applyMaterialPatch(snap, {
            roughness: Math.min(snap.roughness, 0.14),
            clearcoat: 0.96,
            clearcoatRoughness: 0.08,
          });
        } else if (isCarbon) {
          applyMaterialPatch(snap, {
            color: 0xffffff,
            map: shared.carbonTex,
            bumpMap: shared.carbonBump,
            bumpScale: 0.014,
            roughnessMap: shared.carbonRough,
            metalnessMap: null,
            roughness: 0.52,
            metalness: 0.14,
            clearcoat: 0.12,
            vertexColors: false,
          });
        } else {
          applyMaterialPatch(snap, {
            color: st.caseColorHex,
            map: null,
            bumpMap: snap.bumpMap,
            roughnessMap: shared.frostedRoughMap,
            metalnessMap: null,
            roughness: isSilicone ? 0.76 : isMatte ? 0.58 : 0.42,
            metalness: isSilicone ? 0.04 : 0.16,
            clearcoat: isSilicone ? 0.05 : 0.22,
            vertexColors: false,
          });
        }

        if (st.faultInspectMode) {
          applyMaterialPatch(snap, {
            emissive: st.hasFaults ? 0x881322 : 0x065f46,
            emissiveIntensity: st.hasFaults ? 0.52 : 0.28,
          });
        } else {
          applyMaterialPatch(snap, {
            emissive: snap.emissive,
            emissiveIntensity: snap.emissiveIntensity,
          });
        }
      });

      // Physical 3D Protective Case Frame + MagSafe
      if (phoneCaseGroup && phoneCaseMat) {
        phoneCaseGroup.visible = !isFactory;
        if (!isFactory) {
          const prevMap = phoneCaseMat.map;
          const prevTrans = phoneCaseMat.transparent;
          if (isCarbon) {
            phoneCaseMat.map = shared.carbonTex;
            phoneCaseMat.bumpMap = shared.carbonBump;
            phoneCaseMat.bumpScale = 0.015;
            phoneCaseMat.roughnessMap = shared.carbonRough;
            phoneCaseMat.color.set('#ffffff');
            phoneCaseMat.roughness = 0.52;
            phoneCaseMat.metalness = 0.12;
            phoneCaseMat.clearcoat = 0.12;
            phoneCaseMat.transparent = false;
            phoneCaseMat.opacity = 1;
          } else if (isClear) {
            phoneCaseMat.map = null;
            phoneCaseMat.bumpMap = null;
            phoneCaseMat.roughnessMap = null;
            phoneCaseMat.color.set('#cbd5e1');
            phoneCaseMat.roughness = 0.08;
            phoneCaseMat.metalness = 0.04;
            phoneCaseMat.clearcoat = 0.82;
            phoneCaseMat.transparent = true;
            phoneCaseMat.opacity = 0.34;
          } else {
            phoneCaseMat.map = null;
            phoneCaseMat.bumpMap = null;
            phoneCaseMat.roughnessMap = shared.frostedRoughMap;
            phoneCaseMat.color.set(st.caseColorHex);
            phoneCaseMat.roughness = isSilicone ? 0.76 : 0.56;
            phoneCaseMat.metalness = 0.06;
            phoneCaseMat.clearcoat = 0.08;
            phoneCaseMat.transparent = false;
            phoneCaseMat.opacity = 1;
          }
          if (
            Boolean(prevMap) !== Boolean(phoneCaseMat.map) ||
            prevTrans !== phoneCaseMat.transparent
          ) {
            phoneCaseMat.needsUpdate = true;
          }
        }
      }
      if (phoneMagSafeGroup) {
        phoneMagSafeGroup.visible = isClear;
      }

      // Front Screen Guard Styles (9H Clear, Privacy Anti-Spy, Sapphire AR)
      if (
        phoneScreenGuardMesh &&
        phoneScreenGuardBorderMesh &&
        phoneScreenGuardMat &&
        phoneScreenGuardBorderMat
      ) {
        phoneScreenGuardMesh.visible = st.hasScreenGuard;
        phoneScreenGuardBorderMesh.visible = st.hasScreenGuard;
        if (st.hasScreenGuard) {
          if (st.screenGuardStyle === 'privacy') {
            phoneScreenGuardMat.color.setHex(0x050814);
            phoneScreenGuardMat.opacity = 0.58;
            phoneScreenGuardMat.roughness = 0.52;
            phoneScreenGuardMat.clearcoat = 0.15;
            phoneScreenGuardMat.iridescence = 0;
            phoneScreenGuardBorderMat.color.setHex(0x334155);
          } else if (st.screenGuardStyle === 'sapphire') {
            phoneScreenGuardMat.color.setHex(0x60a5fa);
            phoneScreenGuardMat.opacity = 0.28;
            phoneScreenGuardMat.roughness = 0.05;
            phoneScreenGuardMat.clearcoat = 0.92;
            phoneScreenGuardMat.iridescence = 0.88;
            phoneScreenGuardBorderMat.color.setHex(0x60a5fa);
          } else {
            phoneScreenGuardMat.color.setHex(0xe0f2fe);
            phoneScreenGuardMat.opacity = 0.22;
            phoneScreenGuardMat.roughness = 0.06;
            phoneScreenGuardMat.clearcoat = 0.8;
            phoneScreenGuardMat.iridescence = 0.18;
            phoneScreenGuardBorderMat.color.setHex(0xe2e8f0);
          }
        }
      }

      // Rear Camera Lens Protector Rings
      if (phoneLensGroup && phoneLensMat) {
        phoneLensGroup.visible = st.hasLensProtector;
        if (st.hasLensProtector) {
          if (st.lensProtectorStyle === 'sapphire-ar') {
            phoneLensMat.color.setHex(0x2563eb);
            phoneLensMat.metalness = 0.9;
            phoneLensMat.roughness = 0.12;
            phoneLensMat.iridescence = 0.85;
          } else {
            phoneLensMat.color.setHex(0xd8d2c6);
            phoneLensMat.metalness = 0.94;
            phoneLensMat.roughness = 0.2;
            phoneLensMat.iridescence = 0.12;
          }
        }
      }
      return;
    }

    // --- LAPTOP ---
    bucketSnapshots.body.forEach((snap) => {
      if (isFactory) {
        restoreMaterialSnapshot(snap);
      } else if (isClear) {
        restoreMaterialSnapshot(snap);
        applyMaterialPatch(snap, {
          roughness: 0.14,
          clearcoat: 0.95,
          clearcoatRoughness: 0.09,
        });
      } else if (isCarbon) {
        applyMaterialPatch(snap, {
          color: 0xffffff,
          map: shared.carbonTex,
          bumpMap: shared.carbonBump,
          bumpScale: 0.014,
          roughnessMap: shared.carbonRough,
          metalnessMap: null,
          roughness: 0.34,
          metalness: 0.34,
          clearcoat: 0.58,
          vertexColors: false,
        });
      } else {
        applyMaterialPatch(snap, {
          color: st.caseColorHex,
          map: null,
          bumpMap: snap.bumpMap,
          roughnessMap: shared.frostedRoughMap,
          metalnessMap: null,
          roughness: isMatte ? 0.54 : isSilicone ? 0.46 : 0.36,
          metalness: 0.45,
          clearcoat: 0.34,
          vertexColors: false,
        });
      }

      if (st.faultInspectMode) {
        applyMaterialPatch(snap, {
          emissive: st.hasFaults ? 0x7f1d1d : 0x064e3b,
          emissiveIntensity: st.hasFaults ? 0.42 : 0.22,
        });
      } else {
        applyMaterialPatch(snap, {
          emissive: snap.emissive,
          emissiveIntensity: snap.emissiveIntensity,
        });
      }
    });

    // Screen Privacy dimming on detected screen meshes
    bucketSnapshots.screen.forEach((snap) => {
      if (st.hasScreenGuard) {
        applyMaterialPatch(snap, {
          roughness: 0.48,
          emissiveIntensity: Math.min(snap.emissiveIntensity || 0.45, 0.26),
        });
      } else {
        restoreMaterialSnapshot(snap);
      }
    });

    if (laptopPrivacyMesh) laptopPrivacyMesh.visible = st.hasScreenGuard;
    if (laptopKbSkinMesh) laptopKbSkinMesh.visible = st.hasKeyboardSkin;
    if (laptopUsbHubGroup) laptopUsbHubGroup.visible = st.hasLensProtector;

    if (laptopCoolingStandGroup) {
      laptopCoolingStandGroup.visible = st.hasCoolingStand;
      modelPivot.position.y = st.hasCoolingStand ? laptopPivotBaseY + 0.14 : laptopPivotBaseY;
      modelPivot.rotation.x = st.hasCoolingStand ? 0.14 : 0;
    }

    if (laptopChargerGroup) {
      laptopChargerGroup.visible = st.showCharger;
    }
    if (laptopChargerTrimMat) {
      laptopChargerTrimMat.color.set(st.chargerAccentHex || '#38bdf8');
      laptopChargerTrimMat.emissive.set(st.chargerAccentHex || '#38bdf8');
    }
  };

  return {
    wrapperGroup,
    disposables,
    bounds,
    applyState,
  };
}
