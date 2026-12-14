import * as THREE from 'three';

export type CarModelVariant = 'mercedes-c300' | 'toyota-harrier';

export interface CarMaterialSet {
  paintMat: THREE.MeshPhysicalMaterial;
  glassMat: THREE.MeshPhysicalMaterial;
  interiorMat: THREE.MeshStandardMaterial;
  dashScreenMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  wheelWellMat: THREE.MeshStandardMaterial;
  claddingMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  rimMat: THREE.MeshStandardMaterial;
  rotorMat: THREE.MeshStandardMaterial;
  caliperMat: THREE.MeshStandardMaterial;
  tireMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshPhysicalMaterial;
  drlMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  amberMat: THREE.MeshStandardMaterial;
}

interface LoftStation {
  z: number;
  halfW: number;
  bottomY: number;
  rockerY: number;
  midY: number;
  beltY: number;
  crownH: number;
  flare: number;
  endTaper: number; // 1 = full width, <1 = smoothly curved nose/tail close
}

/**
 * Generates a high-density smooth automotive lower body shell (hood, fenders, doors, bumpers, trunk)
 * with continuous closed nose/tail curves, wheel arch cutouts, and planar-wrapped UVs.
 */
function createSculptedCarBodyGeometry(stations: LoftStation[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // 25 smooth points around cross-section (bottom-center -> +X rocker -> wheel arch -> shoulder -> crown -> -X)
  const stride = 25;

  for (let r = 0; r < stations.length; r++) {
    const st = stations[r];
    const uCoord = (st.z + 1.4) / 2.8;
    const tEnd = st.endTaper;

    const wBelly = Math.max(0.02, (st.halfW - 0.16) * tEnd);
    const wSill = Math.max(0.03, (st.halfW * 0.94 + st.flare * 0.022) * tEnd);
    const wLower = Math.max(0.035, (st.halfW + st.flare * 0.042) * tEnd);
    const wMid = Math.max(0.038, (st.halfW + 0.036 + st.flare * 0.034) * tEnd);
    const wShoulder = Math.max(0.032, (st.halfW - 0.008 + st.flare * 0.015) * tEnd);
    const wCrownOuter = Math.max(0.024, (st.halfW - 0.11) * tEnd);
    const wCrownMid = Math.max(0.012, (st.halfW - 0.27) * tEnd);

    const yBottom = st.bottomY;
    const ySill = st.bottomY + 0.024;
    const yLower = st.rockerY;
    const yMidLo = st.rockerY + (st.midY - st.rockerY) * 0.52;
    const yMid = st.midY;
    const yShoulder = st.beltY - 0.028;
    const yBelt = st.beltY;
    const yDeck1 = st.beltY + st.crownH * 0.45;
    const yDeck2 = st.beltY + st.crownH * 0.84;
    const yCenterTop = st.beltY + st.crownH;

    // 25 ordered CCW loop points looking from +Z
    const loop: Array<[number, number]> = [
      [0, yBottom],
      [wBelly * 0.55, yBottom + 0.004],
      [wBelly, ySill],
      [wSill, yLower - 0.012],
      [wLower, yLower + 0.022],
      [wMid * 0.99, yMidLo],
      [wMid, yMid],
      [wShoulder * 1.015, yShoulder],
      [wShoulder, yBelt],
      [wCrownOuter, yDeck1],
      [wCrownMid, yDeck2],
      [wCrownMid * 0.42, yCenterTop - 0.004],
      [0, yCenterTop],
      [-wCrownMid * 0.42, yCenterTop - 0.004],
      [-wCrownMid, yDeck2],
      [-wCrownOuter, yDeck1],
      [-wShoulder, yBelt],
      [-wShoulder * 1.015, yShoulder],
      [-wMid, yMid],
      [-wMid * 0.99, yMidLo],
      [-wLower, yLower + 0.022],
      [-wSill, yLower - 0.012],
      [-wBelly, ySill],
      [-wBelly * 0.55, yBottom + 0.004],
      [0, yBottom],
    ];

    for (let c = 0; c < stride; c++) {
      const [x, y] = loop[c];
      positions.push(x, y, st.z);
      uvs.push(uCoord, c / (stride - 1));
    }
  }

  for (let r = 0; r < stations.length - 1; r++) {
    for (let c = 0; c < stride - 1; c++) {
      const a = r * stride + c;
      const b = r * stride + c + 1;
      const d = (r + 1) * stride + c + 1;
      const e = (r + 1) * stride + c;
      indices.push(a, b, d, a, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface GreenhouseStation {
  z: number;
  baseW: number;
  shoulderW: number;
  roofW: number;
  baseY: number;
  roofY: number;
  crown: number;
}

function createSmoothGreenhouseGeometry(stations: GreenhouseStation[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const stride = 15;

  for (let r = 0; r < stations.length; r++) {
    const s = stations[r];
    const midY = s.baseY + (s.roofY - s.baseY) * 0.55;
    const loop: Array<[number, number]> = [
      [0, s.baseY],
      [s.baseW, s.baseY],
      [s.shoulderW, midY],
      [s.roofW, s.roofY],
      [s.roofW * 0.65, s.roofY + s.crown * 0.55],
      [s.roofW * 0.3, s.roofY + s.crown * 0.9],
      [0, s.roofY + s.crown],
      [-s.roofW * 0.3, s.roofY + s.crown * 0.9],
      [-s.roofW * 0.65, s.roofY + s.crown * 0.55],
      [-s.roofW, s.roofY],
      [-s.shoulderW, midY],
      [-s.baseW, s.baseY],
      [0, s.baseY],
      [0, s.baseY],
      [0, s.baseY],
    ];
    // Use exact 13 unique points + seam
    const cleanLoop = loop.slice(0, 13);
    for (let c = 0; c < cleanLoop.length; c++) {
      positions.push(cleanLoop[c][0], cleanLoop[c][1], s.z);
      uvs.push(r / Math.max(1, stations.length - 1), c / (cleanLoop.length - 1));
    }
  }

  const loopLen = 13;
  for (let r = 0; r < stations.length - 1; r++) {
    for (let c = 0; c < loopLen - 1; c++) {
      const a = r * loopLen + c;
      const b = r * loopLen + c + 1;
      const d = (r + 1) * loopLen + c + 1;
      const e = (r + 1) * loopLen + c;
      indices.push(a, b, d, a, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createLatheTireGeometry(outerR: number, width: number): THREE.BufferGeometry {
  const halfW = width * 0.5;
  const innerR = outerR * 0.71;
  const shoulderR = outerR - 0.022;
  const pts = [
    new THREE.Vector2(innerR, -halfW * 0.88),
    new THREE.Vector2(outerR * 0.86, -halfW * 0.98),
    new THREE.Vector2(shoulderR, -halfW * 0.95),
    new THREE.Vector2(outerR, -halfW * 0.74),
    new THREE.Vector2(outerR, halfW * 0.74),
    new THREE.Vector2(shoulderR, halfW * 0.95),
    new THREE.Vector2(outerR * 0.86, halfW * 0.98),
    new THREE.Vector2(innerR, halfW * 0.88),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createExhaustTipGeometry(radius: number, length: number, ovalX = 1.25): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(radius * 0.78, 0),
    new THREE.Vector2(radius, length * 0.15),
    new THREE.Vector2(radius, length * 0.92),
    new THREE.Vector2(radius * 0.9, length),
    new THREE.Vector2(radius * 0.74, length * 0.88),
    new THREE.Vector2(radius * 0.72, 0.01),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateX(-Math.PI / 2);
  geo.scale(ovalX, 0.82, 1);
  geo.computeVertexNormals();
  return geo;
}

function createSweptLampShape(w: number, h: number, sweep = 0.03): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, -h * 0.35);
  s.quadraticCurveTo(0, -h * 0.55, w * 0.5, -h * 0.1 + sweep);
  s.quadraticCurveTo(w * 0.54, h * 0.35 + sweep, w * 0.32, h * 0.48 + sweep);
  s.quadraticCurveTo(-w * 0.15, h * 0.52, -w * 0.48, h * 0.18);
  s.quadraticCurveTo(-w * 0.55, -h * 0.08, -w * 0.5, -h * 0.35);
  return s;
}

function createSharkFinGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.075, 0);
  s.quadraticCurveTo(-0.02, 0.025, 0.035, 0.068);
  s.quadraticCurveTo(0.06, 0.066, 0.055, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.009);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createMirrorHousingGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.065, -0.024);
  s.quadraticCurveTo(0, -0.034, 0.065, -0.014);
  s.quadraticCurveTo(0.072, 0.024, 0.02, 0.034);
  s.quadraticCurveTo(-0.055, 0.032, -0.068, 0.004);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.055);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createDefaultCarMaterials(
  variant: CarModelVariant,
  bodyHex: string
): { mats: CarMaterialSet; list: Array<{ dispose: () => void }> } {
  const isMercedes = variant === 'mercedes-c300';

  const paintMat = new THREE.MeshPhysicalMaterial({
    name: 'CarPaint',
    color: new THREE.Color(bodyHex),
    metalness: 0.45,
    roughness: 0.34,
    clearcoat: 0.68,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.55,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    name: 'CarGlass',
    color: 0x0b1422,
    metalness: 0.12,
    roughness: 0.07,
    clearcoat: 0.88,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.65,
    transparent: true,
    opacity: 0.64,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    name: 'CabinInterior',
    color: 0x1a1e28,
    roughness: 0.85,
    metalness: 0.06,
  });
  const dashScreenMat = new THREE.MeshStandardMaterial({
    name: 'DashScreen',
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    name: 'DarkTrim',
    color: 0x11151d,
    roughness: 0.58,
    metalness: 0.24,
  });
  const wheelWellMat = new THREE.MeshStandardMaterial({
    name: 'WheelWell',
    color: 0x080a0f,
    roughness: 0.94,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const claddingMat = new THREE.MeshStandardMaterial({
    name: 'SUVCladding',
    color: 0x181b23,
    roughness: 0.72,
    metalness: 0.1,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    name: 'ChromeTrim',
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.92,
    envMapIntensity: 0.75,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    name: 'AlloyRim',
    color: 0xd1d9e6,
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 0.68,
  });
  const rotorMat = new THREE.MeshStandardMaterial({
    name: 'BrakeRotor',
    color: 0x94a3b8,
    roughness: 0.36,
    metalness: 0.84,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    name: 'BrakeCaliper',
    color: isMercedes ? 0xb91c1c : 0x64748b,
    roughness: 0.32,
    metalness: 0.62,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    name: 'TireRubber',
    color: 0x14171c,
    roughness: 0.9,
    metalness: 0.04,
  });
  const headlightMat = new THREE.MeshPhysicalMaterial({
    name: 'HeadlightLens',
    color: 0xf1f5f9,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.42,
    roughness: 0.12,
    clearcoat: 0.85,
  });
  const drlMat = new THREE.MeshStandardMaterial({
    name: 'HeadlightDRL',
    color: 0xffffff,
    emissive: 0xf0f9ff,
    emissiveIntensity: 1.25,
    roughness: 0.14,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    name: 'Taillight',
    color: 0xb91c1c,
    emissive: 0xef4444,
    emissiveIntensity: 0.98,
    roughness: 0.18,
  });
  const amberMat = new THREE.MeshStandardMaterial({
    name: 'AmberSignal',
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.72,
    roughness: 0.22,
  });

  const mats: CarMaterialSet = {
    paintMat,
    glassMat,
    interiorMat,
    dashScreenMat,
    trimMat,
    wheelWellMat,
    claddingMat,
    chromeMat,
    rimMat,
    rotorMat,
    caliperMat,
    tireMat,
    headlightMat,
    drlMat,
    taillightMat,
    amberMat,
  };

  return { mats, list: Object.values(mats) };
}

export function buildDetailedCarModel(
  variant: CarModelVariant,
  bodyHex = variant === 'mercedes-c300' ? '#5e646e' : '#98a0aa'
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const isMercedes = variant === 'mercedes-c300';
  const group = new THREE.Group();
  group.name = isMercedes ? 'MercedesBenz_C300_W205' : 'Toyota_Harrier_XU60';

  const { mats, list: matList } = createDefaultCarMaterials(variant, bodyHex);
  const disposables: Array<{ dispose: () => void }> = [...matList];

  const frontAxleZ = 0.84;
  const rearAxleZ = -0.84;
  const wheelR = isMercedes ? 0.258 : 0.292;
  const wheelY = isMercedes ? -0.342 : -0.312;
  const archR = wheelR + 0.056;
  const baseSillY = isMercedes ? -0.415 : -0.365;
  const halfBodyW = isMercedes ? 0.545 : 0.575;

  // 1) High-Density 76-Station Sculpted Automotive Body Shell (zero flat box edges)
  const zSet = new Set<number>();
  for (let i = 0; i <= 56; i++) {
    zSet.add(Number((-1.36 + (2.74 * i) / 56).toFixed(4)));
  }
  // Extra dense samples right around wheel arches and nose/tail curvature
  [frontAxleZ, rearAxleZ].forEach((az) => {
    for (let k = -8; k <= 8; k++) {
      zSet.add(Number((az + (k / 8) * (archR + 0.03)).toFixed(4)));
    }
  });
  [-1.36, -1.35, -1.33, -1.3, 1.32, 1.35, 1.37, 1.38].forEach((z) => zSet.add(z));
  const zStations = Array.from(zSet).sort((a, b) => a - b);

  const stations: LoftStation[] = zStations.map((z) => {
    const frontDist = Math.abs(z - frontAxleZ);
    const rearDist = Math.abs(z - rearAxleZ);

    let archLift = 0;
    let flare = 0;
    if (frontDist < archR) {
      const archTop = wheelY + Math.sqrt(Math.max(0, archR * archR - frontDist * frontDist));
      archLift = Math.max(archLift, archTop - baseSillY);
      flare = Math.sin((1 - frontDist / archR) * Math.PI * 0.5) * 1.18;
    }
    if (rearDist < archR) {
      const archTop = wheelY + Math.sqrt(Math.max(0, archR * archR - rearDist * rearDist));
      archLift = Math.max(archLift, archTop - baseSillY);
      flare = Math.max(flare, Math.sin((1 - rearDist / archR) * Math.PI * 0.5) * 1.32);
    }

    // Plan-view body taper + rounded bumper cheeks
    let widthFactor = 1.0;
    if (z > 0.98) {
      const t = (z - 0.98) / 0.4;
      widthFactor = 1.0 - 0.17 * t * t;
    } else if (z < -1.0) {
      const t = (-1.0 - z) / 0.36;
      widthFactor = 1.0 - 0.15 * t * t;
    }

    // Smooth closed end-cap taper at extreme front & rear faces
    let endTaper = 1.0;
    if (z > 1.325) {
      const t = Math.min(1, (z - 1.325) / 0.058);
      endTaper = Math.max(0.06, Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
    } else if (z < -1.305) {
      const t = Math.min(1, (-1.305 - z) / 0.058);
      endTaper = Math.max(0.06, Math.sqrt(Math.max(0, 1 - t * t * 0.96)));
    }

    let beltY: number;
    let crownH = 0.05;
    if (isMercedes) {
      if (z > 0.46) {
        const t = (z - 0.46) / 0.92;
        beltY = 0.088 - 0.165 * Math.pow(t, 1.32);
        crownH = 0.062 * (1 - t * 0.55);
      } else if (z > -0.78) {
        const t = (0.46 - z) / 1.24;
        beltY = 0.088 + 0.028 * Math.sin(t * Math.PI * 0.65);
        crownH = 0.04;
      } else {
        const t = (-0.78 - z) / 0.58;
        beltY = 0.112 - 0.065 * Math.pow(t, 1.38);
        crownH = 0.044 * (1 - t * 0.45);
      }
    } else {
      if (z > 0.44) {
        const t = (z - 0.44) / 0.94;
        beltY = 0.175 - 0.145 * Math.pow(t, 1.35);
        crownH = 0.065 * (1 - t * 0.48);
      } else if (z > -0.9) {
        const t = (0.44 - z) / 1.34;
        beltY = 0.175 + 0.048 * t;
        crownH = 0.042;
      } else {
        const t = (-0.9 - z) / 0.46;
        beltY = 0.223 - 0.072 * Math.pow(t, 1.4);
        crownH = 0.045 * (1 - t * 0.4);
      }
    }

    let bumperRaise = 0;
    if (z > 1.18) bumperRaise = Math.pow((z - 1.18) / 0.2, 1.35) * 0.085;
    if (z < -1.16) bumperRaise = Math.pow((-1.16 - z) / 0.2, 1.35) * 0.095;

    const effectiveBottom = baseSillY + bumperRaise;
    const rockerY = Math.max(effectiveBottom + 0.042, effectiveBottom + archLift);
    const midY = Math.max(rockerY + 0.032, rockerY + (beltY - rockerY) * 0.55);

    return {
      z,
      halfW: halfBodyW * widthFactor,
      bottomY: effectiveBottom,
      rockerY,
      midY,
      beltY,
      crownH,
      flare,
      endTaper,
    };
  });

  const bodyGeo = createSculptedCarBodyGeometry(stations);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.paintMat);
  bodyMesh.name = 'CarBodyShell';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);
  disposables.push(bodyGeo);

  // Underbody Belly Pan (dark chassis underside)
  const bellyGeo = new THREE.PlaneGeometry(halfBodyW * 1.55, 2.48);
  bellyGeo.rotateX(Math.PI / 2);
  const bellyMesh = new THREE.Mesh(bellyGeo, mats.wheelWellMat);
  bellyMesh.position.set(0, baseSillY + 0.015, 0);
  group.add(bellyMesh);
  disposables.push(bellyGeo);

  // 2) Recessed Wheel-Well Tubs + Sculpted Arch Lip Moldings
  const tubGeo = new THREE.CylinderGeometry(archR * 0.96, archR * 0.96, 0.24, 28, 1, false, 0, Math.PI);
  tubGeo.rotateZ(Math.PI / 2);
  const archLipCurve = new THREE.CatmullRomCurve3(
    Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI;
      return new THREE.Vector3(0, Math.sin(a) * (archR + 0.012), Math.cos(a) * (archR + 0.012));
    })
  );
  const archLipGeo = new THREE.TubeGeometry(archLipCurve, 24, 0.018, 10, false);
  disposables.push(tubGeo, archLipGeo);

  [frontAxleZ, rearAxleZ].forEach((az) => {
    [-1, 1].forEach((side) => {
      const tub = new THREE.Mesh(tubGeo, mats.wheelWellMat);
      tub.position.set(side * (halfBodyW - 0.12), wheelY, az);
      group.add(tub);

      const lip = new THREE.Mesh(archLipGeo, isMercedes ? mats.paintMat : mats.claddingMat);
      lip.position.set(side * (halfBodyW + 0.025), wheelY, az);
      group.add(lip);
    });
  });

  // Sculpted Side Rocker Sill Moldings between wheels
  const sillCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, -0.5), new THREE.Vector3(0, 0, 0.5));
  const sillGeo = new THREE.TubeGeometry(sillCurve, 8, isMercedes ? 0.024 : 0.032, 10, false);
  disposables.push(sillGeo);
  [-1, 1].forEach((side) => {
    const sill = new THREE.Mesh(sillGeo, isMercedes ? mats.paintMat : mats.claddingMat);
    sill.position.set(side * (halfBodyW + 0.016), baseSillY + 0.04, 0);
    sill.scale.set(1.2, 0.85, 1.02);
    group.add(sill);
  });

  // 3) Smooth Curved Cabin Greenhouse Glass + Sculpted Roof Canopy + Window Trim Arches
  const glassStations: GreenhouseStation[] = isMercedes
    ? [
        { z: -1.04, baseW: 0.46, shoulderW: 0.42, roofW: 0.35, baseY: 0.085, roofY: 0.16, crown: 0.02 },
        { z: -0.9, baseW: 0.485, shoulderW: 0.445, roofW: 0.375, baseY: 0.1, roofY: 0.275, crown: 0.028 },
        { z: -0.72, baseW: 0.5, shoulderW: 0.455, roofW: 0.39, baseY: 0.105, roofY: 0.385, crown: 0.034 },
        { z: -0.46, baseW: 0.51, shoulderW: 0.465, roofW: 0.402, baseY: 0.105, roofY: 0.445, crown: 0.038 },
        { z: -0.14, baseW: 0.51, shoulderW: 0.465, roofW: 0.405, baseY: 0.1, roofY: 0.452, crown: 0.04 },
        { z: 0.12, baseW: 0.5, shoulderW: 0.455, roofW: 0.39, baseY: 0.095, roofY: 0.405, crown: 0.032 },
        { z: 0.32, baseW: 0.49, shoulderW: 0.435, roofW: 0.375, baseY: 0.088, roofY: 0.27, crown: 0.022 },
        { z: 0.5, baseW: 0.47, shoulderW: 0.41, roofW: 0.35, baseY: 0.075, roofY: 0.115, crown: 0.012 },
      ]
    : [
        { z: -1.16, baseW: 0.475, shoulderW: 0.435, roofW: 0.36, baseY: 0.175, roofY: 0.34, crown: 0.022 },
        { z: -1.04, baseW: 0.505, shoulderW: 0.46, roofW: 0.395, baseY: 0.2, roofY: 0.47, crown: 0.03 },
        { z: -0.84, baseW: 0.525, shoulderW: 0.48, roofW: 0.415, baseY: 0.208, roofY: 0.545, crown: 0.036 },
        { z: -0.52, baseW: 0.53, shoulderW: 0.485, roofW: 0.422, baseY: 0.2, roofY: 0.57, crown: 0.04 },
        { z: -0.12, baseW: 0.53, shoulderW: 0.485, roofW: 0.422, baseY: 0.19, roofY: 0.57, crown: 0.04 },
        { z: 0.16, baseW: 0.515, shoulderW: 0.47, roofW: 0.405, baseY: 0.18, roofY: 0.49, crown: 0.032 },
        { z: 0.34, baseW: 0.505, shoulderW: 0.45, roofW: 0.385, baseY: 0.17, roofY: 0.33, crown: 0.02 },
        { z: 0.5, baseW: 0.485, shoulderW: 0.425, roofW: 0.36, baseY: 0.15, roofY: 0.185, crown: 0.012 },
      ];

  const cabinGeo = createSmoothGreenhouseGeometry(glassStations);
  const cabinMesh = new THREE.Mesh(cabinGeo, mats.glassMat);
  cabinMesh.name = 'GreenhouseGlass';
  group.add(cabinMesh);
  disposables.push(cabinGeo);

  // Curved Cambered Paint Roof Panel + Panoramic Glass Insert
  const roofStations: GreenhouseStation[] = (isMercedes
    ? [
        { z: -0.78, baseW: 0.388, shoulderW: 0.36, roofW: 0.32, baseY: 0.378, roofY: 0.402, crown: 0.018 },
        { z: -0.46, baseW: 0.405, shoulderW: 0.38, roofW: 0.34, baseY: 0.442, roofY: 0.468, crown: 0.022 },
        { z: -0.14, baseW: 0.408, shoulderW: 0.382, roofW: 0.342, baseY: 0.448, roofY: 0.474, crown: 0.024 },
        { z: 0.12, baseW: 0.392, shoulderW: 0.365, roofW: 0.325, baseY: 0.402, roofY: 0.426, crown: 0.018 },
      ]
    : [
        { z: -0.96, baseW: 0.405, shoulderW: 0.375, roofW: 0.335, baseY: 0.525, roofY: 0.552, crown: 0.018 },
        { z: -0.58, baseW: 0.426, shoulderW: 0.396, roofW: 0.352, baseY: 0.568, roofY: 0.594, crown: 0.022 },
        { z: -0.14, baseW: 0.426, shoulderW: 0.396, roofW: 0.352, baseY: 0.568, roofY: 0.594, crown: 0.022 },
        { z: 0.14, baseW: 0.408, shoulderW: 0.378, roofW: 0.336, baseY: 0.495, roofY: 0.52, crown: 0.016 },
      ]);
  const roofCapGeo = createSmoothGreenhouseGeometry(roofStations);
  const roofCapMesh = new THREE.Mesh(roofCapGeo, mats.paintMat);
  roofCapMesh.castShadow = true;
  group.add(roofCapMesh);
  disposables.push(roofCapGeo);

  // Sculpted Curved A/B/C Pillars + Continuous Chrome Window Frame Arches
  const aPillarCurve = (side: number) =>
    new THREE.CatmullRomCurve3(
      isMercedes
        ? [
            new THREE.Vector3(side * 0.47, 0.095, 0.48),
            new THREE.Vector3(side * 0.44, 0.27, 0.31),
            new THREE.Vector3(side * 0.395, 0.415, 0.11),
            new THREE.Vector3(side * 0.405, 0.46, -0.22),
            new THREE.Vector3(side * 0.395, 0.42, -0.58),
            new THREE.Vector3(side * 0.455, 0.24, -0.88),
            new THREE.Vector3(side * 0.485, 0.115, -1.0),
          ]
        : [
            new THREE.Vector3(side * 0.485, 0.175, 0.48),
            new THREE.Vector3(side * 0.45, 0.36, 0.31),
            new THREE.Vector3(side * 0.41, 0.525, 0.12),
            new THREE.Vector3(side * 0.422, 0.578, -0.3),
            new THREE.Vector3(side * 0.41, 0.555, -0.82),
            new THREE.Vector3(side * 0.465, 0.39, -1.04),
            new THREE.Vector3(side * 0.495, 0.205, -1.14),
          ]
    );

  [-1, 1].forEach((side) => {
    const archGeo = new THREE.TubeGeometry(aPillarCurve(side), 36, 0.016, 10, false);
    const archMesh = new THREE.Mesh(archGeo, mats.chromeMat);
    group.add(archMesh);
    disposables.push(archGeo);

    // Beltline lower chrome window strip
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (isMercedes ? 0.505 : 0.525), isMercedes ? 0.095 : 0.18, 0.46),
      new THREE.Vector3(side * (isMercedes ? 0.515 : 0.535), isMercedes ? 0.105 : 0.2, -0.24),
      new THREE.Vector3(side * (isMercedes ? 0.49 : 0.51), isMercedes ? 0.112 : 0.205, isMercedes ? -0.96 : -1.08),
    ]);
    const beltGeo = new THREE.TubeGeometry(beltCurve, 20, 0.011, 8, false);
    const beltMesh = new THREE.Mesh(beltGeo, mats.chromeMat);
    group.add(beltMesh);
    disposables.push(beltGeo);

    // Painted C-pillar structural sail panel
    const cPillarCurve = new THREE.CatmullRomCurve3(
      isMercedes
        ? [
            new THREE.Vector3(side * 0.39, 0.435, -0.58),
            new THREE.Vector3(side * 0.445, 0.28, -0.82),
            new THREE.Vector3(side * 0.485, 0.115, -1.01),
          ]
        : [
            new THREE.Vector3(side * 0.405, 0.56, -0.82),
            new THREE.Vector3(side * 0.46, 0.39, -1.03),
            new THREE.Vector3(side * 0.49, 0.2, -1.14),
          ]
    );
    const cpGeo = new THREE.TubeGeometry(cPillarCurve, 12, 0.032, 10, false);
    const cpMesh = new THREE.Mesh(cpGeo, mats.paintMat);
    group.add(cpMesh);
    disposables.push(cpGeo);

    // Flush Gloss-Black B-pillar
    const bpCurve = new THREE.LineCurve3(
      new THREE.Vector3(side * (isMercedes ? 0.495 : 0.515), isMercedes ? 0.11 : 0.2, -0.2),
      new THREE.Vector3(side * (isMercedes ? 0.415 : 0.43), isMercedes ? 0.445 : 0.565, -0.2)
    );
    const bpGeo = new THREE.TubeGeometry(bpCurve, 6, 0.025, 8, false);
    const bpMesh = new THREE.Mesh(bpGeo, mats.trimMat);
    group.add(bpMesh);
    disposables.push(bpGeo);
  });

  // SUV Satin-Silver Roof Rails + Extended Rear Spoiler on Toyota Harrier
  if (!isMercedes) {
    [-1, 1].forEach((side) => {
      const railCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.35, 0.555, 0.06),
        new THREE.Vector3(side * 0.36, 0.605, -0.35),
        new THREE.Vector3(side * 0.35, 0.575, -0.88),
      ]);
      const railGeo = new THREE.TubeGeometry(railCurve, 20, 0.013, 8, false);
      const railMesh = new THREE.Mesh(railGeo, mats.chromeMat);
      group.add(railMesh);
      disposables.push(railGeo);
    });

    const spoilerShape = new THREE.Shape();
    spoilerShape.moveTo(-0.42, 0);
    spoilerShape.quadraticCurveTo(0, 0.02, 0.42, 0);
    spoilerShape.lineTo(0.39, -0.14);
    spoilerShape.quadraticCurveTo(0, -0.16, -0.39, -0.14);
    spoilerShape.closePath();
    const spGeo = new THREE.ExtrudeGeometry(spoilerShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    spGeo.rotateX(Math.PI / 2 - 0.15);
    const spoiler = new THREE.Mesh(spGeo, mats.paintMat);
    spoiler.position.set(0, 0.565, -0.94);
    group.add(spoiler);
    disposables.push(spGeo);
  }

  // Sculpted Shark-Fin Antenna
  const finGeo = createSharkFinGeometry();
  const finMesh = new THREE.Mesh(finGeo, mats.paintMat);
  finMesh.position.set(0, isMercedes ? 0.44 : 0.562, isMercedes ? -0.66 : -0.86);
  group.add(finMesh);
  disposables.push(finGeo);

  // 4) Realistic Cabin Interior (Front/Rear Seats + Headrests + Steering Wheel + Glowing Infotainment)
  const seatBackGeo = new THREE.CapsuleGeometry(0.085, 0.17, 6, 12);
  const headrestGeo = new THREE.CapsuleGeometry(0.042, 0.04, 4, 10);
  const steerGeo = new THREE.TorusGeometry(0.09, 0.014, 10, 24);
  const dashBodyGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.86, 16);
  dashBodyGeo.rotateZ(Math.PI / 2);
  const screenGeo = new THREE.PlaneGeometry(0.16, 0.075);
  disposables.push(seatBackGeo, headrestGeo, steerGeo, dashBodyGeo, screenGeo);

  const seatBaseY = isMercedes ? 0.14 : 0.24;
  [-0.21, 0.21].forEach((sx) => {
    const fSeat = new THREE.Mesh(seatBackGeo, mats.interiorMat);
    fSeat.position.set(sx, seatBaseY, -0.16);
    fSeat.rotation.x = -0.22;
    const fHead = new THREE.Mesh(headrestGeo, mats.interiorMat);
    fHead.position.set(sx, seatBaseY + 0.17, -0.2);

    const rSeat = new THREE.Mesh(seatBackGeo, mats.interiorMat);
    rSeat.position.set(sx, seatBaseY, -0.62);
    rSeat.rotation.x = -0.18;
    group.add(fSeat, fHead, rSeat);
  });

  const dash = new THREE.Mesh(dashBodyGeo, mats.interiorMat);
  dash.position.set(0, seatBaseY - 0.02, 0.26);
  const steer = new THREE.Mesh(steerGeo, mats.interiorMat);
  steer.position.set(0.22, seatBaseY + 0.05, 0.16);
  steer.rotation.x = 0.45;
  const infScreen = new THREE.Mesh(screenGeo, mats.dashScreenMat);
  infScreen.position.set(0, seatBaseY + 0.06, 0.22);
  infScreen.rotation.y = Math.PI;
  group.add(dash, steer, infScreen);

  // 5) Aerodynamic Wing Mirrors + Curved Door Handles
  const mirrorShellGeo = createMirrorHousingGeometry();
  const mirrorStalkCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.065, 0.032, -0.01));
  const mirrorStalkGeo = new THREE.TubeGeometry(mirrorStalkCurve, 6, 0.013, 8, false);
  const mirrorSigGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.085, 8);
  mirrorSigGeo.rotateZ(Math.PI / 2);
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.06),
    new THREE.Vector3(0.012, 0, 0),
    new THREE.Vector3(0, 0, 0.06),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 10, 0.01, 8, false);
  disposables.push(mirrorShellGeo, mirrorStalkGeo, mirrorSigGeo, handleGeo);

  [-1, 1].forEach((side) => {
    const my = isMercedes ? 0.125 : 0.22;
    const stalk = new THREE.Mesh(mirrorStalkGeo, mats.trimMat);
    stalk.position.set(side * halfBodyW, my - 0.025, 0.34);
    if (side < 0) stalk.scale.x = -1;

    const shell = new THREE.Mesh(mirrorShellGeo, mats.paintMat);
    shell.position.set(side * (halfBodyW + 0.072), my + 0.008, 0.33);
    shell.rotation.y = side * -0.18;

    const msig = new THREE.Mesh(mirrorSigGeo, mats.drlMat);
    msig.position.set(side * (halfBodyW + 0.072), my + 0.006, 0.388);
    msig.rotation.y = side * -0.18;
    group.add(stalk, shell, msig);

    [0.03, -0.45].forEach((hz) => {
      const h = new THREE.Mesh(handleGeo, mats.paintMat);
      h.position.set(side * (halfBodyW + 0.024), isMercedes ? 0.015 : 0.105, hz);
      if (side < 0) h.scale.x = -1;
      group.add(h);
    });
  });

  // 6) Authentic Sculpted Front Fascia (+Z)
  if (isMercedes) {
    // Rounded-Trapezoidal Mercedes Diamond Grille
    const gShape = new THREE.Shape();
    gShape.moveTo(-0.24, -0.078);
    gShape.quadraticCurveTo(0, -0.095, 0.24, -0.078);
    gShape.quadraticCurveTo(0.285, 0, 0.22, 0.078);
    gShape.quadraticCurveTo(0, 0.092, -0.22, 0.078);
    gShape.quadraticCurveTo(-0.285, 0, -0.24, -0.078);

    const grilleGeo = new THREE.ExtrudeGeometry(gShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    const grille = new THREE.Mesh(grilleGeo, mats.trimMat);
    grille.position.set(0, -0.135, 1.312);
    group.add(grille);

    const surroundGeo = new THREE.ExtrudeGeometry(gShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.015,
      bevelSegments: 4,
    });
    const surround = new THREE.Mesh(surroundGeo, mats.chromeMat);
    surround.position.set(0, -0.135, 1.304);
    surround.scale.set(1.06, 1.09, 1);
    group.add(surround);

    // Horizontal Chrome Wing Louver + Floating 3-Pointed Star
    const wingGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.49, 12);
    wingGeo.rotateZ(Math.PI / 2);
    const wing = new THREE.Mesh(wingGeo, mats.chromeMat);
    wing.position.set(0, -0.135, 1.356);
    wing.scale.z = 1.6;
    group.add(wing);

    const starRingGeo = new THREE.TorusGeometry(0.056, 0.008, 12, 32);
    const starRing = new THREE.Mesh(starRingGeo, mats.chromeMat);
    starRing.position.set(0, -0.135, 1.366);
    group.add(starRing);

    const spokeGeo = new THREE.ConeGeometry(0.008, 0.052, 6);
    [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
      const sp = new THREE.Mesh(spokeGeo, mats.chromeMat);
      sp.position.set(Math.sin(ang) * 0.025, -0.135 + Math.cos(ang) * 0.025, 1.366);
      sp.rotation.z = -ang;
      group.add(sp);
    });

    // Lower AMG Air Dam + Chrome Splitter Lip
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.44, -0.26, 1.24),
      new THREE.Vector3(-0.22, -0.295, 1.335),
      new THREE.Vector3(0.22, -0.295, 1.335),
      new THREE.Vector3(0.44, -0.26, 1.24),
    ]);
    const splitterGeo = new THREE.TubeGeometry(lowerCurve, 20, 0.012, 10, false);
    const splitter = new THREE.Mesh(splitterGeo, mats.chromeMat);
    splitter.position.y = -0.05;
    group.add(splitter);

    const damShape = createSweptLampShape(0.56, 0.095, 0);
    const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
    const dam = new THREE.Mesh(damGeo, mats.trimMat);
    dam.position.set(0, -0.295, 1.31);
    group.add(dam);

    // Swept Multibeam LED Headlights + Bi-LED Projectors + C-Shaped DRL Fiber Tube
    const hlShape = createSweptLampShape(0.22, 0.075, 0.022);
    const hlGeo = new THREE.ExtrudeGeometry(hlShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 3 });
    const projGeo = new THREE.SphereGeometry(0.02, 14, 12);
    const drlCurve = (side: number) =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-side * 0.08, -0.02, 0.038),
        new THREE.Vector3(0, 0.022, 0.045),
        new THREE.Vector3(side * 0.09, 0.024, 0.032),
      ]);
    disposables.push(grilleGeo, surroundGeo, wingGeo, starRingGeo, spokeGeo, splitterGeo, damGeo, hlGeo, projGeo);

    [-1, 1].forEach((side) => {
      const pod = new THREE.Group();
      pod.position.set(side * 0.365, -0.11, 1.265);
      pod.rotation.y = side * 0.3;
      pod.rotation.z = side * 0.06;

      const housing = new THREE.Mesh(hlGeo, mats.headlightMat);
      if (side < 0) housing.scale.x = -1;
      pod.add(housing);

      [-0.035, 0.038].forEach((px) => {
        const pr = new THREE.Mesh(projGeo, mats.drlMat);
        pr.position.set(px, 0, 0.036);
        pod.add(pr);
      });

      const dGeo = new THREE.TubeGeometry(drlCurve(side), 14, 0.006, 8, false);
      const drl = new THREE.Mesh(dGeo, mats.drlMat);
      pod.add(drl);
      disposables.push(dGeo);

      group.add(pod);
    });
  } else {
    // Toyota Harrier XU60 Smoked Acrylic Upper Shield Grille + Wide Lower Intake
    const shieldShape = createSweptLampShape(0.58, 0.082, 0.014);
    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008 });
    const shield = new THREE.Mesh(shieldGeo, mats.trimMat);
    shield.position.set(0, -0.04, 1.31);

    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.005, 1.29),
      new THREE.Vector3(0, -0.004, 1.352),
      new THREE.Vector3(0.34, 0.005, 1.29),
    ]);
    const browGeo = new THREE.TubeGeometry(browCurve, 18, 0.01, 8, false);
    const brow = new THREE.Mesh(browGeo, mats.chromeMat);

    const emblemGeo = new THREE.TorusGeometry(0.036, 0.007, 10, 24);
    const emblem = new THREE.Mesh(emblemGeo, mats.chromeMat);
    emblem.position.set(0, -0.04, 1.352);

    const intakeShape = createSweptLampShape(0.66, 0.135, 0);
    const intakeGeo = new THREE.ExtrudeGeometry(intakeShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008 });
    const intake = new THREE.Mesh(intakeGeo, mats.trimMat);
    intake.position.set(0, -0.22, 1.305);

    const hlShape = createSweptLampShape(0.24, 0.068, 0.025);
    const hlGeo = new THREE.ExtrudeGeometry(hlShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008 });
    const projGeo = new THREE.SphereGeometry(0.018, 12, 10);
    const fogGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.032, 16);
    fogGeo.rotateX(Math.PI / 2);

    group.add(shield, brow, emblem, intake);
    disposables.push(shieldGeo, browGeo, emblemGeo, intakeGeo, hlGeo, projGeo, fogGeo);

    [-1, 1].forEach((side) => {
      const pod = new THREE.Group();
      pod.position.set(side * 0.378, -0.035, 1.268);
      pod.rotation.y = side * 0.32;
      pod.rotation.z = side * 0.08;

      const hl = new THREE.Mesh(hlGeo, mats.headlightMat);
      if (side < 0) hl.scale.x = -1;
      pod.add(hl);

      [-0.045, 0, 0.045].forEach((px) => {
        const pr = new THREE.Mesh(projGeo, mats.drlMat);
        pr.position.set(px, 0, 0.036);
        pod.add(pr);
      });
      group.add(pod);

      const fog = new THREE.Mesh(fogGeo, mats.drlMat);
      fog.position.set(side * 0.42, -0.225, 1.265);
      group.add(fog);
    });
  }

  // 7) Authentic Sculpted Rear Fascia (-Z): Taillights, Diffuser, Twin Lathe Exhausts & Plate
  if (isMercedes) {
    const tlShape = createSweptLampShape(0.23, 0.072, 0.018);
    const tlGeo = new THREE.ExtrudeGeometry(tlShape, { depth: 0.038, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008 });
    const trunkBarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, -0.04, -1.325),
      new THREE.Vector3(0, -0.038, -1.35),
      new THREE.Vector3(0.24, -0.04, -1.325),
    ]);
    const trunkBarGeo = new THREE.TubeGeometry(trunkBarCurve, 14, 0.008, 8, false);
    const trunkBar = new THREE.Mesh(trunkBarGeo, mats.chromeMat);
    group.add(trunkBar);
    disposables.push(tlGeo, trunkBarGeo);

    [-1, 1].forEach((side) => {
      const tl = new THREE.Mesh(tlGeo, mats.taillightMat);
      tl.position.set(side * 0.345, -0.055, -1.31);
      tl.rotation.y = Math.PI + side * -0.24;
      if (side < 0) tl.scale.x = -1;
      group.add(tl);
    });
  } else {
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 0.01, -1.275),
      new THREE.Vector3(-0.25, 0.02, -1.33),
      new THREE.Vector3(0, 0.022, -1.345),
      new THREE.Vector3(0.25, 0.02, -1.33),
      new THREE.Vector3(0.46, 0.01, -1.275),
    ]);
    const barGeo = new THREE.TubeGeometry(barCurve, 24, 0.025, 10, false);
    const bar = new THREE.Mesh(barGeo, mats.taillightMat);

    const trimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, -0.02, -1.28),
      new THREE.Vector3(0, -0.012, -1.348),
      new THREE.Vector3(0.42, -0.02, -1.28),
    ]);
    const trimGeo = new THREE.TubeGeometry(trimCurve, 20, 0.008, 8, false);
    const trim = new THREE.Mesh(trimGeo, mats.chromeMat);
    group.add(bar, trim);
    disposables.push(barGeo, trimGeo);
  }

  // Rear Diffuser + Twin Beveled Chrome Exhaust Tips
  const diffuserShape = createSweptLampShape(0.76, 0.085, 0);
  const diffuserGeo = new THREE.ExtrudeGeometry(diffuserShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
  const diffuser = new THREE.Mesh(diffuserGeo, mats.trimMat);
  diffuser.position.set(0, baseSillY + 0.095, -1.325);
  group.add(diffuser);

  const exhaustGeo = createExhaustTipGeometry(0.036, 0.065, isMercedes ? 1.45 : 1.0);
  [-0.29, 0.29].forEach((ex) => {
    const tip = new THREE.Mesh(exhaustGeo, mats.chromeMat);
    tip.position.set(ex, baseSillY + 0.09, -1.295);
    group.add(tip);
  });

  const plateShape = createSweptLampShape(0.25, 0.056, 0);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003 });
  const plate = new THREE.Mesh(plateGeo, mats.chromeMat);
  plate.position.set(0, isMercedes ? -0.14 : -0.11, -1.345);
  group.add(plate);
  disposables.push(diffuserGeo, exhaustGeo, plateGeo);

  // 8) 4 Lathe-Turned Radial Tires + Ventilated Rotors + Sculpted Y-Twin-Spoke Alloy Wheels
  const tireWidth = 0.185;
  const tireGeo = createLatheTireGeometry(wheelR, tireWidth);
  const barrelGeo = new THREE.CylinderGeometry(wheelR * 0.72, wheelR * 0.72, tireWidth * 0.88, 32);
  barrelGeo.rotateZ(Math.PI / 2);
  const lipGeo = new THREE.TorusGeometry(wheelR * 0.72, 0.012, 12, 36);
  lipGeo.rotateY(Math.PI / 2);
  const rotorGeo = new THREE.CylinderGeometry(wheelR * 0.56, wheelR * 0.56, 0.022, 28);
  rotorGeo.rotateZ(Math.PI / 2);
  const caliperGeo = new THREE.CapsuleGeometry(0.028, 0.055, 6, 12);
  const hubGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.036, 20);
  hubGeo.rotateZ(Math.PI / 2);

  // Tapered Y-spoke ExtrudeGeometry
  const spokeShape = new THREE.Shape();
  spokeShape.moveTo(-0.012, 0.035);
  spokeShape.lineTo(0.012, 0.035);
  spokeShape.lineTo(0.008, wheelR * 0.7);
  spokeShape.lineTo(-0.008, wheelR * 0.7);
  spokeShape.closePath();
  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  spokeGeo.translate(0, 0, -0.007);
  spokeGeo.rotateY(Math.PI / 2);

  disposables.push(tireGeo, barrelGeo, lipGeo, rotorGeo, caliperGeo, hubGeo, spokeGeo);

  const wheelCoords: Array<[number, number]> = [
    [-halfBodyW + 0.02, frontAxleZ],
    [halfBodyW - 0.02, frontAxleZ],
    [-halfBodyW + 0.02, rearAxleZ],
    [halfBodyW - 0.02, rearAxleZ],
  ];

  wheelCoords.forEach(([wx, wz]) => {
    const sideSign = wx > 0 ? 1 : -1;
    const outerFaceX = wx + sideSign * (tireWidth * 0.48);

    const tire = new THREE.Mesh(tireGeo, mats.tireMat);
    tire.position.set(wx, wheelY, wz);
    tire.castShadow = true;

    const barrel = new THREE.Mesh(barrelGeo, mats.trimMat);
    barrel.position.set(wx, wheelY, wz);

    const lip = new THREE.Mesh(lipGeo, mats.rimMat);
    lip.position.set(outerFaceX, wheelY, wz);

    const rotor = new THREE.Mesh(rotorGeo, mats.rotorMat);
    rotor.position.set(wx + sideSign * 0.022, wheelY, wz);

    const caliper = new THREE.Mesh(caliperGeo, mats.caliperMat);
    caliper.position.set(wx + sideSign * 0.026, wheelY + 0.042, wz - 0.072);
    caliper.rotation.x = 0.45;

    const hub = new THREE.Mesh(hubGeo, mats.chromeMat);
    hub.position.set(outerFaceX - sideSign * 0.006, wheelY, wz);

    group.add(tire, barrel, lip, rotor, caliper, hub);

    for (let s = 0; s < 5; s++) {
      const baseAng = (s * Math.PI * 2) / 5;
      [-0.16, 0.16].forEach((offset) => {
        const sp = new THREE.Mesh(spokeGeo, mats.rimMat);
        sp.position.set(outerFaceX - sideSign * 0.008, wheelY, wz);
        sp.rotation.x = baseAng + offset;
        group.add(sp);
      });
    }
  });

  return { group, disposables };
}
