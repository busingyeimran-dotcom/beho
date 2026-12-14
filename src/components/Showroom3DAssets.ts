import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AccessoryItem, isMercedesProduct, PhoneProduct } from '../data/catalog';
import { buildDetailedCarModel } from './ShowroomCarBuilder';
import shopBackWallImg from '../assets/images/shop_wall_glass_laptops_1797150112235.jpg';
import shopSideWallImg from '../assets/images/shop_side_wall_showcase_1797150112473.jpg';
import shopStorefrontImg from '../assets/images/shop_storefront_window_1797150113790.jpg';
import varnishedWalnutImg from '../assets/images/varnished_walnut_tabletop_1797150113232.jpg';
import kampalaArcadeInteriorImg from '../assets/images/kampala_arcade_interior_1797151388807.jpg';
import kampalaStreetStorefrontImg from '../assets/images/kampala_street_storefront_1797151391671.jpg';
import kampalaPlazaInteriorImg from '../assets/images/kampala_plaza_interior_1797151392113.jpg';
import kampalaPlazaOutsideImg from '../assets/images/kampala_plaza_outside_1797151391390.jpg';
import kampalaRoadInteriorImg from '../assets/images/kampala_road_interior_1797151394353.jpg';
import kampalaCbdOutsideImg from '../assets/images/kampala_cbd_outside_1797151393860.jpg';
import kampalaArcadeAccessoriesWallImg from '../assets/images/kampala_arcade_accessories_wall_1797152014160.jpg';
import kampalaPlazaAccessoriesWallImg from '../assets/images/kampala_plaza_accessories_wall_1797152019163.jpg';
import kampalaRoadAccessoriesWallImg from '../assets/images/kampala_road_accessories_wall_1797152017714.jpg';
import boutiqueAccessoriesSidewallImg from '../assets/images/boutique_accessories_sidewall_1797152019500.jpg';
import ugandaGlassCounterShelfStockImg from '../assets/images/uganda_glass_counter_shelf_stock_1797152021490.jpg';
import mahoganyWoodCounterImg from '../assets/images/mahogany_wood_counter_texture_1797152021167.jpg';
import ugandaNakawaCarBondImg from '../assets/images/uganda_nakawa_car_bond_1797152716374.jpg';
import ugandaJinjaRoadCoveredBondImg from '../assets/images/uganda_jinja_road_covered_bond_1797152715593.jpg';
import ugandaKololoCarShowroomImg from '../assets/images/uganda_kololo_car_showroom_1797152716059.jpg';
import ugandaEntebbeRoadCarBondImg from '../assets/images/uganda_entebbe_road_car_bond_1797152717146.jpg';
import ugandaCabroPaverGroundImg from '../assets/images/uganda_cabro_paver_ground_1797152720094.jpg';
import ugandaBondAsphaltGravelImg from '../assets/images/uganda_bond_asphalt_gravel_1797152720125.jpg';

function drawMicroScratches(ctx: CanvasRenderingContext2D, W: number, H: number, count: number, seedStart = 42) {
  let seed = seedStart;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x1 = rand() * W;
    const y1 = rand() * H;
    const len = 18 + rand() * 88;
    const ang = (rand() - 0.5) * 0.9;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(225, 232, 240, 0.24)' : 'rgba(25, 28, 34, 0.28)';
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

// Authentic iPhone 11 Pro Max Midnight Green iOS Lock Screen (compressed 512x1024 for zero-lag load)
export function createIPhone11WallpaperTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const W = 1024;
  const H = 2048;

  // Deep obsidian + Midnight Green fluid glass ribbons (classic iPhone 11 Pro silhouette)
  ctx.fillStyle = '#040807';
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(340, 740, 30, 440, 820, 620);
  g1.addColorStop(0, '#5a8268');
  g1.addColorStop(0.38, '#284535');
  g1.addColorStop(0.75, '#0c1813');
  g1.addColorStop(1, 'rgba(4,8,7,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  // Flowing emerald-silver ribbon loop
  ctx.save();
  const rib = ctx.createLinearGradient(120, 340, 920, 1680);
  rib.addColorStop(0, 'rgba(138, 179, 150, 0.55)');
  rib.addColorStop(0.45, 'rgba(54, 98, 74, 0.72)');
  rib.addColorStop(1, 'rgba(15, 28, 22, 0.9)');
  ctx.fillStyle = rib;
  ctx.beginPath();
  ctx.moveTo(140, 520);
  ctx.bezierCurveTo(680, 380, 960, 940, 520, 1280);
  ctx.bezierCurveTo(180, 1540, 140, 1820, 640, 1860);
  ctx.bezierCurveTo(360, 1640, 460, 1340, 760, 1020);
  ctx.bezierCurveTo(920, 760, 540, 460, 140, 520);
  ctx.fill();
  ctx.restore();

  // Subtle iOS status bar flanking notch ears
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '700 28px -apple-system, "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('09:41', 64, 70);
  ctx.textAlign = 'right';
  ctx.fillText('5G · 86%', W - 64, 70);

  // Authentic iOS Lock Screen Date ABOVE Clock + Thick Rounded SF Clock
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(236, 253, 245, 0.88)';
  ctx.font = '600 38px -apple-system, "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Friday, December 5', W / 2, 278);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(232, 248, 238, 0.96)';
  ctx.font = '800 226px -apple-system, "Plus Jakarta Sans", sans-serif';
  ctx.fillText('09:41', W / 2, 488);
  ctx.restore();

  // iOS Lock Screen Circular Widgets Row (Battery + Weather)
  ctx.save();
  [
    { cx: 356, title: '86%', sub: 'Battery' },
    { cx: 512, title: '24°', sub: 'Kampala' },
    { cx: 668, title: 'A13', sub: 'Face ID' },
  ].forEach((w) => {
    ctx.fillStyle = 'rgba(18, 30, 24, 0.56)';
    ctx.strokeStyle = 'rgba(190, 225, 200, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.cx, 578, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 26px -apple-system, sans-serif';
    ctx.fillText(w.title, w.cx, 576);
    ctx.fillStyle = 'rgba(209, 250, 229, 0.78)';
    ctx.font = '500 18px -apple-system, sans-serif';
    ctx.fillText(w.sub, w.cx, 602);
  });
  ctx.restore();

  // Flashlight (Bottom-Left) & Camera (Bottom-Right) + Home Bar
  [124, W - 124].forEach((cx, i) => {
    ctx.fillStyle = 'rgba(12, 22, 17, 0.65)';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, H - 140, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? '⚡' : '📷', cx, H - 130);
  });

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 175, H - 44, 350, 12, 6);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Authentic Used Tecno Camon 20 Predawn Black HiOS 13 Lock Screen (compressed 512x1024)
export function createTecnoCamon20WallpaperTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const W = 1024;
  const H = 2048;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(0.5, '#0d1b36');
  bg.addColorStop(1, '#04070e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Geometric Predawn Black & Cyan-Blue HiOS Light Shards
  const shards = [
    { pts: [0, 320, 740, 620, 240, 1080], c1: '#06b6d4', c2: '#0f172a' },
    { pts: [1024, 520, 360, 960, 1024, 1460], c1: '#2563eb', c2: '#081226' },
    { pts: [180, 1180, 940, 1340, 420, 1920], c1: '#22d3ee', c2: '#090f1d' },
  ];
  shards.forEach((s) => {
    const g = ctx.createLinearGradient(s.pts[0], s.pts[1], s.pts[4], s.pts[5]);
    g.addColorStop(0, s.c1);
    g.addColorStop(1, s.c2);
    ctx.fillStyle = g;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(s.pts[0], s.pts[1]);
    ctx.lineTo(s.pts[2], s.pts[3]);
    ctx.lineTo(s.pts[4], s.pts[5]);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.38)';
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // HiOS Status bar
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Airtel 4G+', 56, 70);
  ctx.textAlign = 'right';
  ctx.fillText('79%', W - 56, 70);

  // HiOS Stacked Bold Lock Clock (09 above 41)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 184px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('09', W / 2, 390);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('41', W / 2, 558);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Fri, Dec 5 · 24°C Kampala', W / 2, 626);
  ctx.restore();

  // In-display fingerprint ring & Used condition micro-scuffs on edges
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, 1730, 46, 0, Math.PI * 2);
  ctx.stroke();

  drawMicroScratches(ctx, W, H, 10, 77);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 120, H - 44, 240, 9, 5);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Tecno Camon 20 Predawn Black Geometric Faceted PU-Leather Back Texture (with realistic minor wear)
export function createTecnoBackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181b22';
  ctx.fillRect(0, 0, 512, 1024);

  // Signature Camon 20 geometric faceted leather polygons
  const facets = [
    [0, 260, 290, 410, 0, 620, '#222732'],
    [290, 410, 512, 280, 512, 690, '#14171d'],
    [0, 620, 290, 410, 340, 820, '#1c202a'],
    [340, 820, 512, 690, 512, 1024, '#242a36'],
    [0, 620, 340, 820, 180, 1024, '#13161c'],
  ] as const;

  facets.forEach(([x1, y1, x2, y2, x3, y3, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Subtle vertical CAMON mark
  ctx.save();
  ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('T E C N O   C A M O N', 160, 910);
  ctx.restore();

  drawMicroScratches(ctx, 512, 1024, 14, 109);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Windows 11 Desktop Texture for Laptops (compressed 720x450 scaled cleanly to 1440x900)
function createLaptopScreenTexture(product: PhoneProduct, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 450;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);
  const W = 1440;
  const H = 900;

  const isDell = product.id === 'dell-gen10';

  // Windows 11 Bloom / Business Slate Gradient Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  if (isDell) {
    bg.addColorStop(0, '#09111f');
    bg.addColorStop(0.55, '#132746');
    bg.addColorStop(1, '#070b14');
  } else {
    bg.addColorStop(0, '#0b1838');
    bg.addColorStop(0.5, '#1d4ed8');
    bg.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Windows 11 Blue Glass Bloom Ribbons
  for (let i = 0; i < 4; i++) {
    const g = ctx.createRadialGradient(
      W * (0.45 + i * 0.06),
      H * (0.42 + (i % 2) * 0.1),
      20,
      W * 0.5,
      H * 0.45,
      360 - i * 45
    );
    g.addColorStop(0, isDell ? 'rgba(56, 189, 248, 0.34)' : 'rgba(96, 165, 250, 0.48)');
    g.addColorStop(0.65, 'rgba(37, 99, 235, 0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(W * 0.52 + (i - 1.5) * 70, H * 0.45 + (i % 2 === 0 ? -35 : 35), 260, 0, Math.PI * 2);
    ctx.fill();
  }

  // Desktop Left Shortcut Icons
  const shortcuts = ['This PC', 'Specs', 'Edge', 'OptiTech'];
  shortcuts.forEach((label, idx) => {
    const sy = 56 + idx * 102;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.roundRect(42, sy, 52, 48, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 68, sy + 72);
  });

  // Floating System Spec Window Preview on Desktop
  ctx.save();
  ctx.fillStyle = 'rgba(12, 18, 32, 0.84)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(380, 170, 680, 440, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(product.name, 424, 240);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${product.processor} · ${product.ram}`, 424, 282);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Storage: ${product.storage}`, 424, 344);
  ctx.fillText(`Display: ${product.display}`, 424, 386);
  ctx.fillText(`Condition: ${product.condition || 'Verified'}`, 424, 428);
  ctx.restore();

  // Centered Windows 11 Taskbar
  ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
  ctx.fillRect(0, H - 68, W, 68);
  ctx.fillStyle = '#38bdf8';
  // Start 4-pane square icon
  const sx = W / 2 - 110;
  ctx.fillRect(sx, H - 46, 12, 12);
  ctx.fillRect(sx + 15, H - 46, 12, 12);
  ctx.fillRect(sx, H - 31, 12, 12);
  ctx.fillRect(sx + 15, H - 31, 12, 12);

  // Taskbar clock right
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('09:41  ·  05/12/2026', W - 34, H - 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Laptop Keyboard Deck Texture (compressed 512x340 scaled cleanly)
function createKeyboardTexture(isDell: boolean, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = isDell ? '#313640' : '#b7bfc9';
  ctx.fillRect(0, 0, 1024, 680);

  // Recessed Keyboard Well
  ctx.fillStyle = isDell ? '#1f232b' : '#8f98a6';
  ctx.beginPath();
  ctx.roundRect(76, 48, 872, 326, 14);
  ctx.fill();

  // Key rows
  const rows = 5;
  const cols = 14;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 4 && c >= 4 && c <= 8) continue; // Spacebar slot
      const kx = 92 + c * 60;
      const ky = 64 + r * 60;
      ctx.fillStyle = '#11141b';
      ctx.beginPath();
      ctx.roundRect(kx, ky, 52, 50, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.stroke();
    }
  }
  // Spacebar
  ctx.fillStyle = '#11141b';
  ctx.beginPath();
  ctx.roundRect(332, 304, 292, 50, 6);
  ctx.fill();

  // Dell signature blue TrackPoint nub between G/H/B keys
  if (isDell) {
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(470, 206, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Large Glass Precision Trackpad
  ctx.fillStyle = isDell ? '#252932' : '#9aa3b0';
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(332, 412, 360, 224, 16);
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Used Car Natural Metallic Paint + Realistic Minor Scratches & Scuffs Map (fast 512px)
export function createUsedCarPaintTexture(
  baseHex: string,
  maxAnisotropy: number,
  buffedClean: boolean
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 512;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const actx = albedo.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = size;
  rough.height = size;
  const rctx = rough.getContext('2d')!;

  const base = new THREE.Color(baseHex);
  const lighter = base.clone().offsetHSL(0, 0, 0.08).getStyle();
  const darker = base.clone().offsetHSL(0, 0, -0.09).getStyle();

  const grad = actx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, lighter);
  grad.addColorStop(0.5, base.getStyle());
  grad.addColorStop(1, darker);
  actx.fillStyle = grad;
  actx.fillRect(0, 0, size, size);

  rctx.fillStyle = buffedClean ? '#464646' : '#646464';
  rctx.fillRect(0, 0, size, size);

  // Subtle metallic paint flake variation (fast 700 flakes)
  let seed = 9001;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 700; i++) {
    const x = rand() * size;
    const y = rand() * size;
    actx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.045)';
    actx.fillRect(x, y, 2, 2);
  }

  // Realistic minor used-car clearcoat scratches & bumper scuffs (unless buffed clean with 9H Ceramic upgrade)
  if (!buffedClean) {
    const scratchClusters = [
      { x: 110, y: 155, len: 74, angle: 0.08 },
      { x: 118, y: 164, len: 50, angle: -0.04 },
      { x: 320, y: 290, len: 62, angle: 0.14 },
      { x: 328, y: 299, len: 44, angle: 0.09 },
      { x: 210, y: 380, len: 56, angle: -0.11 },
    ];
    scratchClusters.forEach((sc) => {
      actx.save();
      actx.strokeStyle = 'rgba(218, 222, 228, 0.52)';
      actx.lineWidth = 2;
      actx.lineCap = 'round';
      actx.beginPath();
      actx.moveTo(sc.x, sc.y);
      actx.lineTo(sc.x + Math.cos(sc.angle) * sc.len, sc.y + Math.sin(sc.angle) * sc.len);
      actx.stroke();

      actx.strokeStyle = 'rgba(30, 34, 42, 0.45)';
      actx.lineWidth = 1.1;
      actx.beginPath();
      actx.moveTo(sc.x + 1, sc.y + 2);
      actx.lineTo(sc.x + Math.cos(sc.angle) * (sc.len - 4), sc.y + Math.sin(sc.angle) * (sc.len - 4) + 2);
      actx.stroke();
      actx.restore();

      rctx.save();
      rctx.strokeStyle = '#d4d4d4';
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.moveTo(sc.x, sc.y);
      rctx.lineTo(sc.x + Math.cos(sc.angle) * sc.len, sc.y + Math.sin(sc.angle) * sc.len);
      rctx.stroke();
      rctx.restore();
    });
  }

  const map = new THREE.CanvasTexture(albedo);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(maxAnisotropy, 4);

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = Math.min(maxAnisotropy, 4);

  return { map, roughnessMap };
}

function createLaptopCarbonTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f1219';
  ctx.fillRect(0, 0, size, size);
  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const twill = ((x / cell + y / cell) % 4) < 2;
      const g = twill
        ? ctx.createLinearGradient(x, y, x + cell, y)
        : ctx.createLinearGradient(x, y, x, y + cell);
      g.addColorStop(0, twill ? '#171b26' : '#10141c');
      g.addColorStop(0.5, twill ? '#3b4459' : '#262d3d');
      g.addColorStop(1, twill ? '#141822' : '#0e1118');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cell - 0.5, cell - 0.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  return tex;
}

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export interface LaptopCustomizeOptions {
  casePattern: AccessoryItem['pattern'];
  caseColorHex: string;
  hasScreenGuard: boolean;
  hasUsbHub?: boolean;
  hasKeyboardSkin?: boolean;
  hasCoolingStand?: boolean;
  showIncludedCharger?: boolean;
  chargerAccentHex?: string;
}

export function buildLaptopShowroomGroup(
  product: PhoneProduct,
  maxAnisotropy: number,
  initialOptions: LaptopCustomizeOptions
): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
  updateOptions: (opts: LaptopCustomizeOptions) => void;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const isDell = product.id === 'dell-gen10';

  const laptopPivot = new THREE.Group();
  group.add(laptopPivot);

  const screenTex = createLaptopScreenTexture(product, maxAnisotropy);
  const keyTex = createKeyboardTexture(isDell, maxAnisotropy);
  const carbonTex = createLaptopCarbonTexture(maxAnisotropy);
  disposables.push(screenTex, keyTex, carbonTex);

  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(product.chassisColor),
    metalness: 0.76,
    roughness: 0.32,
    clearcoat: 0.18,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.62,
  });
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(product.backColor),
    metalness: 0.74,
    roughness: 0.34,
    clearcoat: 0.22,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.62,
  });
  const shellTrimMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1c1f26'),
    roughness: 0.44,
    metalness: 0.22,
    clearcoat: 0.25,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    map: keyTex,
    roughness: 0.62,
    metalness: 0.18,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0a0c10,
    roughness: 0.45,
    metalness: 0.08,
  });
  const displayMat = new THREE.MeshPhysicalMaterial({
    map: screenTex,
    color: 0xffffff,
    emissive: new THREE.Color('#dbeafe'),
    emissiveMap: screenTex,
    emissiveIntensity: 0.58,
    roughness: 0.16,
    envMapIntensity: 0.2,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.45, metalness: 0.7 });
  disposables.push(chassisMat, lidMat, shellTrimMat, deckMat, bezelMat, displayMat, darkMetalMat);

  // Base Deck
  const baseW = 1.82;
  const baseH = 0.065;
  const baseD = 1.22;
  const baseGeo = new THREE.BoxGeometry(baseW, baseH, baseD);
  const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
  baseMesh.position.set(0, -0.34, 0.12);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  laptopPivot.add(baseMesh);
  disposables.push(baseGeo);

  // Pre-built Snap-on Protective Shell (toggled via .visible in 0ms)
  const bottomShellGeo = new THREE.BoxGeometry(baseW + 0.04, 0.028, baseD + 0.04);
  const bottomShell = new THREE.Mesh(bottomShellGeo, shellTrimMat);
  bottomShell.position.set(0, -0.34 - baseH / 2 - 0.008, 0.12);
  laptopPivot.add(bottomShell);
  disposables.push(bottomShellGeo);

  // Keyboard & Trackpad Top Plate
  const deckGeo = new THREE.PlaneGeometry(baseW - 0.08, baseD - 0.08);
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.rotation.x = -Math.PI / 2;
  deckMesh.position.set(0, -0.34 + baseH / 2 + 0.002, 0.12);
  laptopPivot.add(deckMesh);
  disposables.push(deckGeo);

  // Pre-built 3D Molded Silicone Keyboard Protector Skin (toggled in 0ms)
  const keyboardSkinGroup = new THREE.Group();
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#38bdf8'),
    transparent: true,
    opacity: 0.46,
    roughness: 0.56,
    metalness: 0.04,
    clearcoat: 0.22,
  });
  const skinGeo = new THREE.BoxGeometry(1.48, 0.011, 0.54);
  const skinMesh = new THREE.Mesh(skinGeo, skinMat);
  skinMesh.position.set(0, -0.34 + baseH / 2 + 0.009, -0.14);
  keyboardSkinGroup.add(skinMesh);
  const keyBarGeo = new THREE.BoxGeometry(1.42, 0.007, 0.055);
  for (let r = 0; r < 5; r++) {
    const rowStrip = new THREE.Mesh(keyBarGeo, skinMat);
    rowStrip.position.set(0, -0.34 + baseH / 2 + 0.016, -0.34 + r * 0.1);
    keyboardSkinGroup.add(rowStrip);
  }
  laptopPivot.add(keyboardSkinGroup);
  disposables.push(skinMat, skinGeo, keyBarGeo);

  // Side USB-C Charging Port & Auxiliary Ports + Live Charging LED beside port
  const portGeo = new THREE.BoxGeometry(0.018, 0.022, 0.09);
  [-0.28, -0.14].forEach((pz) => {
    const p = new THREE.Mesh(portGeo, darkMetalMat);
    p.position.set(-baseW / 2 - 0.002, -0.34, pz);
    laptopPivot.add(p);
  });
  disposables.push(portGeo);

  const portLedGeo = new THREE.SphereGeometry(0.013, 10, 10);
  const portLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 0.0,
    roughness: 0.2,
  });
  const portLedMesh = new THREE.Mesh(portLedGeo, portLedMat);
  portLedMesh.position.set(-baseW / 2 - 0.004, -0.335, -0.36);
  portLedMesh.userData.isChargePortLed = true;
  laptopPivot.add(portLedMesh);
  disposables.push(portLedGeo, portLedMat);

  // Pre-built 3D Anodized Aluminum 7-in-1 USB-C Hub (toggled in 0ms)
  const usbHubGroup = new THREE.Group();
  const hubMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b7280,
    metalness: 0.86,
    roughness: 0.26,
    clearcoat: 0.35,
    envMapIntensity: 0.7,
  });
  const hubBodyGeo = new THREE.BoxGeometry(0.18, 0.056, 0.54);
  const hubBody = new THREE.Mesh(hubBodyGeo, hubMat);
  hubBody.position.set(-baseW / 2 - 0.24, -0.342, 0);
  hubBody.castShadow = true;
  usbHubGroup.add(hubBody);

  const hubCableGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.18, 10);
  hubCableGeo.rotateZ(Math.PI / 2);
  const hubCableMesh = new THREE.Mesh(hubCableGeo, darkMetalMat);
  hubCableMesh.position.set(-baseW / 2 - 0.09, -0.342, -0.04);
  usbHubGroup.add(hubCableMesh);

  const hubLedGeo = new THREE.SphereGeometry(0.011, 8, 8);
  const hubLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const hubLedMesh = new THREE.Mesh(hubLedGeo, hubLedMat);
  hubLedMesh.position.set(-baseW / 2 - 0.24, -0.312, -0.18);
  usbHubGroup.add(hubLedMesh);
  laptopPivot.add(usbHubGroup);
  disposables.push(hubMat, hubBodyGeo, hubCableGeo, hubLedGeo, hubLedMat);

  // Pre-built 3D Laptop USB-C Power Adapter + Animated Plug-In / Plug-Out Connector (toggled in 0ms)
  const chargerRoot = new THREE.Group();
  chargerRoot.name = 'laptopIncludedChargerRoot';
  laptopPivot.add(chargerRoot);

  const brickMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e222b,
    roughness: 0.42,
    metalness: 0.18,
    clearcoat: 0.25,
  });
  const brickTrimMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x11141a,
    roughness: 0.78,
    metalness: 0.08,
  });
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
  disposables.push(brickMat, brickTrimMat, cableMat, metalTipMat, brickLedMat);

  const brickShape = createRoundedBoxShape(0.36, 0.22, 0.032);
  const brickGeo = new THREE.ExtrudeGeometry(brickShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  brickGeo.center();
  const brickMesh = new THREE.Mesh(brickGeo, brickMat);
  brickMesh.rotation.x = Math.PI / 2;
  brickMesh.position.set(-baseW / 2 - 0.68, -0.32, -0.28);
  brickMesh.castShadow = true;
  chargerRoot.add(brickMesh);

  const brickStripeGeo = new THREE.BoxGeometry(0.32, 0.012, 0.018);
  const brickStripe = new THREE.Mesh(brickStripeGeo, brickTrimMat);
  brickStripe.position.set(-baseW / 2 - 0.68, -0.26, -0.28);
  chargerRoot.add(brickStripe);

  const brickLedGeo = new THREE.SphereGeometry(0.012, 8, 8);
  const brickLed = new THREE.Mesh(brickLedGeo, brickLedMat);
  brickLed.position.set(-baseW / 2 - 0.56, -0.258, -0.28);
  brickLed.userData.isChargerLed = true;
  chargerRoot.add(brickLed);

  const prongGeo = new THREE.BoxGeometry(0.07, 0.014, 0.022);
  [-0.045, 0.045].forEach((pz) => {
    const prong = new THREE.Mesh(prongGeo, metalTipMat);
    prong.position.set(-baseW / 2 - 0.9, -0.32, -0.28 + pz);
    chargerRoot.add(prong);
  });

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-baseW / 2 - 0.5, -0.34, -0.28),
    new THREE.Vector3(-baseW / 2 - 0.39, -0.35, -0.34),
    new THREE.Vector3(-baseW / 2 - 0.27, -0.345, -0.3),
    new THREE.Vector3(-baseW / 2 - 0.18, -0.34, -0.28),
  ]);
  const cordGeo = new THREE.TubeGeometry(cordCurve, 18, 0.011, 8, false);
  const cordMesh = new THREE.Mesh(cordGeo, cableMat);
  chargerRoot.add(cordMesh);

  const plugGroup = new THREE.Group();
  plugGroup.name = 'chargerPlugGroup';
  plugGroup.userData.axis = 'x';
  plugGroup.userData.pluggedVal = -baseW / 2 - 0.048;
  plugGroup.userData.unpluggedVal = -baseW / 2 - 0.25;
  plugGroup.position.set(-baseW / 2 - 0.048, -0.34, -0.28);
  chargerRoot.add(plugGroup);

  const plugGripGeo = new THREE.BoxGeometry(0.095, 0.036, 0.052);
  const plugGrip = new THREE.Mesh(plugGripGeo, brickMat);
  plugGrip.position.set(-0.02, 0, 0);
  plugGroup.add(plugGrip);

  const strainGeo = new THREE.CylinderGeometry(0.015, 0.018, 0.055, 10);
  strainGeo.rotateZ(Math.PI / 2);
  const strain = new THREE.Mesh(strainGeo, cableMat);
  strain.position.set(-0.09, 0, 0);
  plugGroup.add(strain);

  const tipGeo = new THREE.BoxGeometry(0.056, 0.016, 0.036);
  const tip = new THREE.Mesh(tipGeo, metalTipMat);
  tip.position.set(0.046, 0, 0);
  plugGroup.add(tip);

  const tailGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8);
  tailGeo.rotateZ(Math.PI / 2);
  const tail = new THREE.Mesh(tailGeo, cableMat);
  tail.position.set(-0.21, 0, 0);
  plugGroup.add(tail);

  disposables.push(
    brickGeo,
    brickStripeGeo,
    brickLedGeo,
    prongGeo,
    cordGeo,
    plugGripGeo,
    strainGeo,
    tipGeo,
    tailGeo
  );

  // Rear Hinge Bar
  const hingeGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.38, 16);
  hingeGeo.rotateZ(Math.PI / 2);
  const hingeMesh = new THREE.Mesh(hingeGeo, darkMetalMat);
  hingeMesh.position.set(0, -0.31, -0.47);
  laptopPivot.add(hingeMesh);
  disposables.push(hingeGeo);

  // Hinged Lid Pivot Group tilted at 112 deg
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, -0.31, -0.48);
  lidGroup.rotation.x = -0.32;
  laptopPivot.add(lidGroup);

  const lidW = 1.82;
  const lidH = 1.16;
  const lidT = 0.032;
  const lidGeo = new THREE.BoxGeometry(lidW, lidH, lidT);
  const lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.position.set(0, lidH / 2, 0);
  lidMesh.castShadow = true;
  lidGroup.add(lidMesh);
  disposables.push(lidGeo);

  const bezelGeo = new THREE.PlaneGeometry(lidW - 0.04, lidH - 0.04);
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.set(0, lidH / 2, lidT / 2 + 0.001);
  lidGroup.add(bezelMesh);
  disposables.push(bezelGeo);

  const screenGeo = new THREE.PlaneGeometry(lidW - 0.11, lidH - 0.13);
  const screenMesh = new THREE.Mesh(screenGeo, displayMat);
  screenMesh.position.set(0, lidH / 2 + 0.012, lidT / 2 + 0.0025);
  lidGroup.add(screenMesh);
  disposables.push(screenGeo);

  // Pre-built Magnetic Privacy Filter Overlay (toggled in 0ms)
  const privGeo = new THREE.PlaneGeometry(lidW - 0.1, lidH - 0.12);
  const privMat = new THREE.MeshBasicMaterial({
    color: 0x050814,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const privMesh = new THREE.Mesh(privGeo, privMat);
  privMesh.position.set(0, lidH / 2 + 0.012, lidT / 2 + 0.0045);
  lidGroup.add(privMesh);
  disposables.push(privGeo, privMat);

  // Subtle metallic logo disc on outer lid back
  const badgeGeo = new THREE.CircleGeometry(0.08, 22);
  const badgeMat = new THREE.MeshStandardMaterial({
    color: isDell ? 0x94a3b8 : 0xe2e8f0,
    metalness: 0.88,
    roughness: 0.24,
  });
  const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
  badgeMesh.rotation.y = Math.PI;
  badgeMesh.position.set(0, lidH / 2 + 0.04, -lidT / 2 - 0.002);
  lidGroup.add(badgeMesh);
  disposables.push(badgeGeo, badgeMat);

  // Pre-built 3D Brushed Aluminum Cooling Riser Stand (toggled in 0ms)
  const coolingStandGroup = new THREE.Group();
  const standMat = new THREE.MeshPhysicalMaterial({
    color: 0x9aa4b2,
    metalness: 0.88,
    roughness: 0.26,
    clearcoat: 0.25,
    envMapIntensity: 0.72,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e222a, roughness: 0.85, metalness: 0.05 });

  const footGeo = new THREE.BoxGeometry(0.11, 0.026, 1.06);
  const armGeo = new THREE.BoxGeometry(0.11, 0.028, 1.12);
  const strutGeo = new THREE.BoxGeometry(0.09, 0.26, 0.032);
  const lipGeo = new THREE.BoxGeometry(0.11, 0.075, 0.024);
  [-0.64, 0.64].forEach((sx) => {
    const foot = new THREE.Mesh(footGeo, standMat);
    foot.position.set(sx, -0.43, 0.06);
    foot.castShadow = true;
    coolingStandGroup.add(foot);

    const arm = new THREE.Mesh(armGeo, standMat);
    arm.position.set(sx, -0.25, 0.06);
    arm.rotation.x = 0.16;
    arm.castShadow = true;
    coolingStandGroup.add(arm);

    const strut = new THREE.Mesh(strutGeo, standMat);
    strut.position.set(sx, -0.31, -0.38);
    strut.rotation.x = -0.24;
    coolingStandGroup.add(strut);

    const lip = new THREE.Mesh(lipGeo, rubberMat);
    lip.position.set(sx, -0.3, 0.62);
    coolingStandGroup.add(lip);
  });

  const slatGeo = new THREE.BoxGeometry(1.22, 0.018, 0.1);
  [-0.24, 0.04, 0.32].forEach((sz) => {
    const slat = new THREE.Mesh(slatGeo, standMat);
    slat.position.set(0, -0.25 - sz * 0.16, sz);
    slat.rotation.x = 0.16;
    coolingStandGroup.add(slat);
  });
  group.add(coolingStandGroup);
  disposables.push(standMat, rubberMat, footGeo, armGeo, strutGeo, lipGeo, slatGeo);

  // Instantaneous 0ms in-place updater (zero geometry rebuild, zero texture re-creation!)
  const updateOptions = (opts: LaptopCustomizeOptions) => {
    const hasCustomShell = opts.casePattern !== 'none';
    const isCarbon = opts.casePattern === 'carbon';
    const isClearShell = opts.casePattern === 'clear';
    const shellColorHex =
      hasCustomShell && !isClearShell ? opts.caseColorHex : product.chassisColor;
    const lidColorHex =
      hasCustomShell && !isClearShell ? opts.caseColorHex : product.backColor;

    const prevMap = chassisMat.map;
    chassisMat.color.set(isCarbon ? '#ffffff' : shellColorHex);
    chassisMat.map = isCarbon ? carbonTex : null;
    chassisMat.metalness = isCarbon ? 0.34 : isClearShell ? 0.58 : hasCustomShell ? 0.48 : 0.76;
    chassisMat.roughness =
      opts.casePattern === 'matte'
        ? 0.54
        : opts.casePattern === 'silicone'
        ? 0.46
        : isCarbon
        ? 0.34
        : isClearShell
        ? 0.16
        : 0.32;
    chassisMat.clearcoat = isClearShell ? 0.95 : isCarbon ? 0.58 : hasCustomShell ? 0.32 : 0.18;
    chassisMat.clearcoatRoughness = isClearShell ? 0.1 : 0.24;
    if (prevMap !== chassisMat.map) chassisMat.needsUpdate = true;

    const prevLidMap = lidMat.map;
    lidMat.color.set(isCarbon ? '#ffffff' : lidColorHex);
    lidMat.map = isCarbon ? carbonTex : null;
    lidMat.metalness = isCarbon ? 0.38 : isClearShell ? 0.55 : hasCustomShell ? 0.42 : 0.74;
    lidMat.roughness =
      opts.casePattern === 'matte'
        ? 0.52
        : opts.casePattern === 'silicone'
        ? 0.44
        : isCarbon
        ? 0.32
        : isClearShell
        ? 0.14
        : 0.34;
    lidMat.clearcoat = isClearShell ? 0.95 : isCarbon ? 0.62 : hasCustomShell ? 0.36 : 0.22;
    lidMat.clearcoatRoughness = isClearShell ? 0.1 : 0.22;
    if (prevLidMap !== lidMat.map) lidMat.needsUpdate = true;

    bottomShell.visible = hasCustomShell;
    if (hasCustomShell) {
      const prevTrans = shellTrimMat.transparent;
      shellTrimMat.color.set(isClearShell ? '#e2e8f0' : isCarbon ? '#1e2430' : opts.caseColorHex);
      shellTrimMat.transparent = isClearShell;
      shellTrimMat.opacity = isClearShell ? 0.45 : 1;
      shellTrimMat.roughness = isClearShell ? 0.12 : 0.44;
      shellTrimMat.clearcoat = isClearShell ? 0.9 : 0.25;
      if (prevTrans !== shellTrimMat.transparent) shellTrimMat.needsUpdate = true;
    }

    displayMat.emissiveIntensity = opts.hasScreenGuard ? 0.3 : 0.58;
    displayMat.roughness = opts.hasScreenGuard ? 0.48 : 0.16;
    privMesh.visible = Boolean(opts.hasScreenGuard);

    keyboardSkinGroup.visible = Boolean(opts.hasKeyboardSkin);
    usbHubGroup.visible = Boolean(opts.hasUsbHub);
    usbHubGroup.position.z = opts.showIncludedCharger ? 0.22 : -0.14;

    chargerRoot.visible = Boolean(opts.showIncludedCharger);
    if (opts.chargerAccentHex) {
      brickTrimMat.color.set(opts.chargerAccentHex);
      brickTrimMat.emissive.set(opts.chargerAccentHex);
    }

    coolingStandGroup.visible = Boolean(opts.hasCoolingStand);
    if (opts.hasCoolingStand) {
      laptopPivot.rotation.x = 0.16;
      laptopPivot.position.set(0, 0.14, 0.02);
    } else {
      laptopPivot.rotation.x = 0;
      laptopPivot.position.set(0, 0, 0);
    }
  };

  updateOptions(initialOptions);
  group.position.set(0, -0.05, 0);
  return { group, disposables, updateOptions };
}

export type PhoneChargerStyle = 'cable' | 'wireless-pad' | 'powerbank';

export function buildPhoneChargerGroup(
  portType: 'usb-c' | 'lightning' = 'usb-c'
): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
  setStyle: (style: PhoneChargerStyle, accentHex?: string) => void;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const brickMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.26,
    metalness: 0.06,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.42,
    roughness: 0.25,
  });
  const darkBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b202b,
    roughness: 0.34,
    metalness: 0.42,
    clearcoat: 0.35,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.68,
    metalness: 0.05,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.16,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: new THREE.Color(0x34d399),
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  const portGlowMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  disposables.push(brickMat, accentMat, darkBodyMat, cableMat, metalMat, ledMat, portGlowMat);

  // 1) Wall Brick + Braided Cable Group
  const wallBrickGroup = new THREE.Group();
  group.add(wallBrickGroup);

  const brickShape = createRoundedBoxShape(0.24, 0.28, 0.036);
  const brickGeo = new THREE.ExtrudeGeometry(brickShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  brickGeo.center();
  const brickMesh = new THREE.Mesh(brickGeo, brickMat);
  brickMesh.position.set(0.68, -1.16, 0.02);
  brickMesh.rotation.y = -0.28;
  wallBrickGroup.add(brickMesh);

  const accentBarGeo = new THREE.BoxGeometry(0.16, 0.022, 0.018);
  const accentBar = new THREE.Mesh(accentBarGeo, accentMat);
  accentBar.position.set(0.66, -1.16, 0.105);
  accentBar.rotation.y = -0.28;
  wallBrickGroup.add(accentBar);

  const prongGeo = new THREE.BoxGeometry(0.02, 0.06, 0.09);
  [-0.045, 0.045].forEach((px) => {
    const prong = new THREE.Mesh(prongGeo, metalMat);
    prong.position.set(0.75 + px * 0.5, -1.16, -0.09);
    wallBrickGroup.add(prong);
  });

  const ledGeo = new THREE.SphereGeometry(0.012, 8, 8);
  const ledMesh = new THREE.Mesh(ledGeo, ledMat);
  ledMesh.position.set(0.62, -1.07, 0.11);
  ledMesh.userData.isChargerLed = true;
  wallBrickGroup.add(ledMesh);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.55, -1.16, 0.02),
    new THREE.Vector3(0.36, -1.26, 0.04),
    new THREE.Vector3(0.14, -1.32, 0.02),
    new THREE.Vector3(0.0, -1.27, 0.0),
  ]);
  const cordGeo = new THREE.TubeGeometry(cordCurve, 18, 0.011, 8, false);
  const cordMesh = new THREE.Mesh(cordGeo, cableMat);
  wallBrickGroup.add(cordMesh);

  // 2) 20,000mAh Fast Powerbank Group (sits neatly beside phone with glowing % bar)
  const powerbankGroup = new THREE.Group();
  powerbankGroup.visible = false;
  group.add(powerbankGroup);

  const pbShape = createRoundedBoxShape(0.34, 0.64, 0.045);
  const pbGeo = new THREE.ExtrudeGeometry(pbShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  pbGeo.center();
  const pbMesh = new THREE.Mesh(pbGeo, darkBodyMat);
  pbMesh.position.set(0.72, -0.84, 0.02);
  pbMesh.rotation.y = -0.22;
  powerbankGroup.add(pbMesh);

  const pbDisplayGeo = new THREE.PlaneGeometry(0.18, 0.1);
  const pbDisplay = new THREE.Mesh(pbDisplayGeo, accentMat);
  pbDisplay.position.set(0.7, -0.68, 0.098);
  pbDisplay.rotation.y = -0.22;
  powerbankGroup.add(pbDisplay);

  const pbCordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.66, -1.17, 0.02),
    new THREE.Vector3(0.38, -1.31, 0.03),
    new THREE.Vector3(0.0, -1.27, 0.0),
  ]);
  const pbCordGeo = new THREE.TubeGeometry(pbCordCurve, 16, 0.011, 8, false);
  const pbCord = new THREE.Mesh(pbCordGeo, cableMat);
  powerbankGroup.add(pbCord);

  // 3) 15W Magnetic Wireless Charging Pad (snaps onto rear center of phone!)
  const wirelessPadGroup = new THREE.Group();
  wirelessPadGroup.visible = false;
  group.add(wirelessPadGroup);

  const puckGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.032, 32);
  puckGeo.rotateX(Math.PI / 2);
  const puckMesh = new THREE.Mesh(puckGeo, metalMat);
  puckMesh.position.set(0, -0.05, -0.096);
  wirelessPadGroup.add(puckMesh);

  const puckRingGeo = new THREE.TorusGeometry(0.18, 0.011, 10, 32);
  const puckRing = new THREE.Mesh(puckRingGeo, accentMat);
  puckRing.position.set(0, -0.05, -0.114);
  wirelessPadGroup.add(puckRing);

  const puckCordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.28, -0.098),
    new THREE.Vector3(0.04, -0.82, -0.11),
    new THREE.Vector3(0.18, -1.24, -0.06),
  ]);
  const puckCordGeo = new THREE.TubeGeometry(puckCordCurve, 16, 0.01, 8, false);
  const puckCord = new THREE.Mesh(puckCordGeo, cableMat);
  wirelessPadGroup.add(puckCord);

  // Shared Charging Ring Halo + Animated Sliding Bottom Port Plug
  const portRingGeo = new THREE.RingGeometry(0.045, 0.068, 22);
  const portRing = new THREE.Mesh(portRingGeo, portGlowMat);
  portRing.rotation.x = Math.PI / 2;
  portRing.position.set(0, -1.0, 0);
  portRing.userData.isPortHalo = true;
  group.add(portRing);

  const plugGroup = new THREE.Group();
  plugGroup.name = 'chargerPlugGroup';
  plugGroup.userData.axis = 'y';
  plugGroup.userData.pluggedVal = -1.03;
  plugGroup.userData.unpluggedVal = -1.34;
  plugGroup.position.set(0, -1.03, 0);
  group.add(plugGroup);

  const gripGeo = new THREE.BoxGeometry(0.072, 0.105, 0.036);
  const grip = new THREE.Mesh(gripGeo, brickMat);
  grip.position.set(0, -0.02, 0);
  plugGroup.add(grip);

  const collarGeo = new THREE.CylinderGeometry(0.016, 0.013, 0.055, 10);
  const collar = new THREE.Mesh(collarGeo, cableMat);
  collar.position.set(0, -0.095, 0);
  plugGroup.add(collar);

  const tipGeo =
    portType === 'lightning'
      ? new THREE.BoxGeometry(0.036, 0.052, 0.014)
      : new THREE.BoxGeometry(0.048, 0.052, 0.022);
  const tip = new THREE.Mesh(tipGeo, metalMat);
  tip.position.set(0, 0.054, 0);
  plugGroup.add(tip);

  const tailGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.25, 8);
  const tail = new THREE.Mesh(tailGeo, cableMat);
  tail.position.set(0, -0.21, 0);
  plugGroup.add(tail);

  disposables.push(
    brickGeo,
    accentBarGeo,
    prongGeo,
    ledGeo,
    cordGeo,
    pbGeo,
    pbDisplayGeo,
    pbCordGeo,
    puckGeo,
    puckRingGeo,
    puckCordGeo,
    portRingGeo,
    gripGeo,
    collarGeo,
    tipGeo,
    tailGeo
  );

  const setStyle = (style: PhoneChargerStyle, accentHex = '#38bdf8') => {
    wallBrickGroup.visible = style === 'cable';
    powerbankGroup.visible = style === 'powerbank';
    wirelessPadGroup.visible = style === 'wireless-pad';
    plugGroup.visible = style !== 'wireless-pad';
    portRing.visible = style !== 'wireless-pad';
    accentMat.color.set(accentHex);
    accentMat.emissive.set(accentHex);
  };

  return { group, disposables, setStyle };
}

export function buildAirPodsCaseGroup(
  colorHex = '#f8fafc',
  style: 'pro' | 'stem' | 'buds' = 'pro'
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const isDark = colorHex.toLowerCase() === '#334155' || colorHex.toLowerCase() === '#1e293b';
  const caseMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness: isDark ? 0.42 : 0.12,
    metalness: isDark ? 0.16 : 0.04,
    clearcoat: isDark ? 0.35 : 0.92,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.72,
  });
  const innerTrayMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x1e2430 : 0xe2e8f0,
    roughness: 0.55,
    metalness: 0.08,
  });
  const hingeMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe5,
    metalness: 0.95,
    roughness: 0.14,
  });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const tipMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x0f172a : 0xffffff,
    roughness: 0.7,
    metalness: 0.02,
  });
  disposables.push(caseMat, innerTrayMat, hingeMat, ledMat, tipMat);

  const w = style === 'pro' ? 0.44 : style === 'buds' ? 0.38 : 0.36;
  const h = style === 'pro' ? 0.33 : style === 'buds' ? 0.36 : 0.38;
  const d = 0.16;

  // Lower Case Shell
  const bodyShape = createRoundedBoxShape(w, h * 0.68, 0.085);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 4,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, caseMat);
  bodyMesh.position.set(0, -h * 0.14, 0);
  group.add(bodyMesh);

  // Slightly Opened Hinged Top Lid (tilted back ~42 deg to showcase earbuds inside!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h * 0.21, -d * 0.5);
  lidPivot.rotation.x = -0.78;
  group.add(lidPivot);

  const lidShape = createRoundedBoxShape(w, h * 0.3, 0.075);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 4,
  });
  lidGeo.center();
  const lidMesh = new THREE.Mesh(lidGeo, caseMat);
  lidMesh.position.set(0, h * 0.14, d * 0.5);
  lidPivot.add(lidMesh);

  // Chrome Rear Hinge
  const hingeGeo = new THREE.BoxGeometry(w * 0.56, 0.036, 0.018);
  const hinge = new THREE.Mesh(hingeGeo, hingeMat);
  hinge.position.set(0, h * 0.2, -d / 2 - 0.024);
  group.add(hinge);

  // Front Pairing Status LED
  const ledGeo = new THREE.CircleGeometry(0.012, 16);
  const led = new THREE.Mesh(ledGeo, ledMat);
  led.position.set(0, 0.02, d / 2 + 0.029);
  group.add(led);

  // Twin Sculpted Earbuds peeking cleanly from top wells
  const budHeadGeo = new THREE.SphereGeometry(0.056, 20, 16);
  const stemGeo = new THREE.CylinderGeometry(0.015, 0.013, 0.14, 14);
  const earTipGeo = new THREE.SphereGeometry(0.034, 14, 12);

  [-0.095, 0.095].forEach((bx, idx) => {
    const bud = new THREE.Group();
    bud.position.set(bx, h * 0.26, 0.01);
    bud.rotation.z = idx === 0 ? 0.14 : -0.14;

    const head = new THREE.Mesh(budHeadGeo, caseMat);
    head.scale.set(1.0, 0.92, 0.88);
    bud.add(head);

    if (style !== 'buds') {
      const stem = new THREE.Mesh(stemGeo, caseMat);
      stem.position.set(0, -0.07, 0);
      bud.add(stem);
    }

    if (style === 'pro' || style === 'buds') {
      const earTip = new THREE.Mesh(earTipGeo, tipMat);
      earTip.position.set(idx === 0 ? 0.044 : -0.044, 0.01, 0.028);
      bud.add(earTip);
    }

    group.add(bud);
  });

  // Position gracefully beside phone right side
  group.position.set(0.84, -0.42, 0.08);
  group.rotation.set(0.08, -0.44, 0.04);

  disposables.push(bodyGeo, lidGeo, hingeGeo, ledGeo, budHeadGeo, stemGeo, earTipGeo);
  return { group, disposables };
}

export function buildFaultOverlayGroup(
  faults: Array<{ id: string; position3D: [number, number, number]; severity: string }>,
  layout: PhoneProduct['cameraLayout']
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const isCar = layout === 'car';
  const isLaptop = layout === 'laptop';
  const hasFaults = faults.length > 0;

  // Diagnostic Wireframe Danger Cage hugging device
  const cageGeo = isCar
    ? new THREE.BoxGeometry(2.05, 0.85, 2.75)
    : isLaptop
    ? new THREE.BoxGeometry(1.94, 1.24, 1.38)
    : new THREE.BoxGeometry(1.04, 2.08, 0.18);
  const cageEdges = new THREE.EdgesGeometry(cageGeo);
  const cageMat = new THREE.LineBasicMaterial({
    color: hasFaults ? 0xef4444 : 0x10b981,
    transparent: true,
    opacity: hasFaults ? 0.55 : 0.45,
  });
  const cageLines = new THREE.LineSegments(cageEdges, cageMat);
  if (isLaptop) cageLines.position.set(0, 0.18, 0);
  if (isCar) cageLines.position.set(0, -0.1, 0);
  group.add(cageLines);
  disposables.push(cageGeo, cageEdges, cageMat);

  if (!hasFaults) {
    // Clean 100% Healthy Verified Halo
    const okGeo = new THREE.TorusGeometry(isLaptop ? 1.15 : 0.65, 0.014, 14, 48);
    const okMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.72,
    });
    const okRing = new THREE.Mesh(okGeo, okMat);
    okRing.rotation.x = Math.PI / 2;
    okRing.position.set(0, isLaptop ? -0.4 : -1.04, 0);
    okRing.userData.isFaultRing = true;
    okRing.userData.phase = 0;
    group.add(okRing);
    disposables.push(okGeo, okMat);
    return { group, disposables };
  }

  // Crimson Red-Danger Pinpoint Beacons at every exact physical fault coordinate
  const coreGeo = new THREE.SphereGeometry(isCar ? 0.055 : 0.036, 16, 16);
  const ringGeo = new THREE.TorusGeometry(isCar ? 0.11 : 0.072, isCar ? 0.012 : 0.009, 12, 32);
  const outerRingGeo = new THREE.TorusGeometry(isCar ? 0.17 : 0.115, isCar ? 0.008 : 0.006, 10, 32);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xff2a3c,
    emissive: new THREE.Color(0xff1e2d),
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xff3b4e,
    transparent: true,
    opacity: 0.92,
  });
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0xf87171,
    transparent: true,
    opacity: 0.55,
  });
  disposables.push(coreGeo, ringGeo, outerRingGeo, coreMat, ringMat, outerRingMat);

  faults.forEach((f, idx) => {
    const marker = new THREE.Group();
    marker.position.set(f.position3D[0], f.position3D[1], f.position3D[2]);

    const core = new THREE.Mesh(coreGeo, coreMat);
    const r1 = new THREE.Mesh(ringGeo, ringMat);
    const r2 = new THREE.Mesh(outerRingGeo, outerRingMat);
    r1.userData.isFaultRing = true;
    r1.userData.phase = idx * 1.1;
    r2.userData.isFaultRing = true;
    r2.userData.phase = idx * 1.1 + 0.55;

    // Orient ring nicely toward exterior normal
    if (Math.abs(f.position3D[0]) > 0.36 && !isLaptop && !isCar) {
      r1.rotation.y = Math.PI / 2;
      r2.rotation.y = Math.PI / 2;
    } else if (f.position3D[1] < -0.9 && !isLaptop && !isCar) {
      r1.rotation.x = Math.PI / 2;
      r2.rotation.x = Math.PI / 2;
    }

    marker.add(core, r1, r2);
    group.add(marker);
  });

  return { group, disposables };
}

export interface CarAccessoriesState {
  frontBumper?: 'none' | 'sport-splitter' | 'bullbar';
  rearBumper?: 'none' | 'sport-diffuser' | 'rear-guard';
  tyreStyle?: 'none' | 'sport-pzero' | 'all-terrain' | 'luxury-whitewall';
  rimStyle?: 'none' | 'gunmetal' | 'bronze' | 'chrome';
  aeroStyle?: 'none' | 'gt-wing' | 'roof-rack';
  windowTint?: boolean;
}

/**
 * Pre-built Zero-Lag 3D Automotive Accessory Rig attached directly to any car GLB or procedural vehicle.
 * All front/rear bumpers, performance/all-terrain tyres, forged rim lips, GT wing, and roof bars
 * are constructed ONCE and toggled in <0.05ms with zero geometry rebuild or frame drops.
 */
export function buildCarAccessoriesRig(isMercedes: boolean): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
  applyAccessories: (state: CarAccessoriesState) => void;
} {
  const group = new THREE.Group();
  group.name = 'CarAccessoriesRig';
  const disposables: Array<{ dispose: () => void }> = [];

  const frontAxleZ = 0.84;
  const rearAxleZ = -0.84;
  const wheelR = isMercedes ? 0.258 : 0.292;
  const wheelY = isMercedes ? -0.342 : -0.312;
  const halfBodyW = isMercedes ? 0.545 : 0.575;
  const baseSillY = isMercedes ? -0.415 : -0.365;
  const tireWidth = 0.185;

  // Shared PBR Materials
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x161922,
    metalness: 0.36,
    roughness: 0.3,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.65,
  });
  const chromeSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.94,
    roughness: 0.16,
    envMapIntensity: 0.82,
  });
  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.32,
  });
  const matteRubberMat = new THREE.MeshStandardMaterial({
    color: 0x12151b,
    roughness: 0.92,
    metalness: 0.04,
  });
  const redAccentMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0x991b1b),
    emissiveIntensity: 0.32,
    roughness: 0.24,
    metalness: 0.25,
  });
  const whitewallMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.55,
    metalness: 0.02,
  });
  const fogLedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xe0f2fe),
    emissiveIntensity: 1.5,
    roughness: 0.12,
  });
  const rimAccentMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.9,
    roughness: 0.2,
    envMapIntensity: 0.78,
  });
  disposables.push(
    carbonMat,
    chromeSteelMat,
    brushedSteelMat,
    matteRubberMat,
    redAccentMat,
    whitewallMat,
    fogLedMat,
    rimAccentMat
  );

  // =========================================================================
  // 1) FRONT BUMPER A: AMG Carbon Sport Front Chin Splitter & Aero Canards
  // =========================================================================
  const frontSplitterGroup = new THREE.Group();
  frontSplitterGroup.visible = false;
  group.add(frontSplitterGroup);

  const lipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-(halfBodyW + 0.02), baseSillY + 0.075, 1.18),
    new THREE.Vector3(-(halfBodyW * 0.72), baseSillY + 0.052, 1.36),
    new THREE.Vector3(0, baseSillY + 0.045, 1.43),
    new THREE.Vector3(halfBodyW * 0.72, baseSillY + 0.052, 1.36),
    new THREE.Vector3(halfBodyW + 0.02, baseSillY + 0.075, 1.18),
  ]);
  const splitterBladeGeo = new THREE.TubeGeometry(lipCurve, 22, 0.028, 8, false);
  splitterBladeGeo.scale(1, 0.45, 1);
  const splitterBlade = new THREE.Mesh(splitterBladeGeo, carbonMat);
  splitterBlade.position.y = -0.17;
  frontSplitterGroup.add(splitterBlade);

  const lipAccentGeo = new THREE.TubeGeometry(lipCurve, 22, 0.008, 6, false);
  const lipAccent = new THREE.Mesh(lipAccentGeo, redAccentMat);
  lipAccent.position.set(0, -0.006, 0.02);
  frontSplitterGroup.add(lipAccent);

  // Sculpted lower chin tray + side aero winglets + twin chrome tie-rods
  const chinTrayGeo = new THREE.BoxGeometry(halfBodyW * 1.65, 0.022, 0.22);
  const chinTray = new THREE.Mesh(chinTrayGeo, carbonMat);
  chinTray.position.set(0, baseSillY + 0.052, 1.32);
  frontSplitterGroup.add(chinTray);

  const canardGeo = new THREE.BoxGeometry(0.022, 0.09, 0.16);
  const rodGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8);
  [-1, 1].forEach((side) => {
    const canard = new THREE.Mesh(canardGeo, carbonMat);
    canard.position.set(side * (halfBodyW + 0.005), baseSillY + 0.105, 1.24);
    canard.rotation.y = side * -0.18;
    canard.rotation.z = side * -0.12;
    frontSplitterGroup.add(canard);

    const rod = new THREE.Mesh(rodGeo, chromeSteelMat);
    rod.position.set(side * 0.22, baseSillY + 0.115, 1.365);
    rod.rotation.x = -0.35;
    frontSplitterGroup.add(rod);
  });
  disposables.push(splitterBladeGeo, lipAccentGeo, chinTrayGeo, canardGeo, rodGeo);

  // =========================================================================
  // 2) FRONT BUMPER B: Heavy-Duty Chrome Bull Bar & Front Protection Guard
  // =========================================================================
  const frontBullbarGroup = new THREE.Group();
  frontBullbarGroup.visible = false;
  group.add(frontBullbarGroup);

  const bullMainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-(halfBodyW * 0.88), baseSillY + 0.14, 1.26),
    new THREE.Vector3(-(halfBodyW * 0.62), baseSillY + 0.14, 1.42),
    new THREE.Vector3(0, baseSillY + 0.14, 1.45),
    new THREE.Vector3(halfBodyW * 0.62, baseSillY + 0.14, 1.42),
    new THREE.Vector3(halfBodyW * 0.88, baseSillY + 0.14, 1.26),
  ]);
  const bullMainGeo = new THREE.TubeGeometry(bullMainCurve, 22, 0.024, 10, false);
  const bullMain = new THREE.Mesh(bullMainGeo, chromeSteelMat);
  frontBullbarGroup.add(bullMain);

  const bullArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, baseSillY + 0.14, 1.43),
    new THREE.Vector3(-0.27, baseSillY + 0.34, 1.425),
    new THREE.Vector3(0, baseSillY + 0.355, 1.435),
    new THREE.Vector3(0.27, baseSillY + 0.34, 1.425),
    new THREE.Vector3(0.32, baseSillY + 0.14, 1.43),
  ]);
  const bullArchGeo = new THREE.TubeGeometry(bullArchCurve, 18, 0.02, 10, false);
  const bullArch = new THREE.Mesh(bullArchGeo, chromeSteelMat);
  frontBullbarGroup.add(bullArch);

  const skidPlateGeo = new THREE.BoxGeometry(0.62, 0.09, 0.03);
  const skidPlate = new THREE.Mesh(skidPlateGeo, brushedSteelMat);
  skidPlate.position.set(0, baseSillY + 0.085, 1.405);
  skidPlate.rotation.x = 0.42;
  frontBullbarGroup.add(skidPlate);

  const fogPodGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.034, 16);
  fogPodGeo.rotateX(Math.PI / 2);
  const fogLensGeo = new THREE.CircleGeometry(0.032, 16);
  [-0.17, 0.17].forEach((fx) => {
    const pod = new THREE.Mesh(fogPodGeo, matteRubberMat);
    pod.position.set(fx, baseSillY + 0.215, 1.43);
    const lens = new THREE.Mesh(fogLensGeo, fogLedMat);
    lens.position.set(fx, baseSillY + 0.215, 1.449);
    frontBullbarGroup.add(pod, lens);
  });
  disposables.push(bullMainGeo, bullArchGeo, skidPlateGeo, fogPodGeo, fogLensGeo);

  // =========================================================================
  // 3) REAR BUMPER A: Aero Carbon Rear Diffuser + Quad Chrome Exhaust Tips
  // =========================================================================
  const rearDiffuserGroup = new THREE.Group();
  rearDiffuserGroup.visible = false;
  group.add(rearDiffuserGroup);

  const rearValanceGeo = new THREE.BoxGeometry(halfBodyW * 1.66, 0.105, 0.14);
  const rearValance = new THREE.Mesh(rearValanceGeo, carbonMat);
  rearValance.position.set(0, baseSillY + 0.092, -1.34);
  rearDiffuserGroup.add(rearValance);

  const finGeo = new THREE.BoxGeometry(0.016, 0.095, 0.15);
  [-0.22, -0.11, 0, 0.11, 0.22].forEach((fx) => {
    const fin = new THREE.Mesh(finGeo, carbonMat);
    fin.position.set(fx, baseSillY + 0.088, -1.375);
    rearDiffuserGroup.add(fin);
  });

  const rearRedLineGeo = new THREE.BoxGeometry(halfBodyW * 1.62, 0.014, 0.02);
  const rearRedLine = new THREE.Mesh(rearRedLineGeo, redAccentMat);
  rearRedLine.position.set(0, baseSillY + 0.145, -1.402);
  rearDiffuserGroup.add(rearRedLine);

  // Quad Performance Exhaust Pipes (2 left + 2 right)
  const quadPipeGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.09, 14);
  quadPipeGeo.rotateX(Math.PI / 2);
  [-0.38, -0.31, 0.31, 0.38].forEach((ex) => {
    const pipe = new THREE.Mesh(quadPipeGeo, chromeSteelMat);
    pipe.position.set(ex, baseSillY + 0.085, -1.395);
    rearDiffuserGroup.add(pipe);
  });
  disposables.push(rearValanceGeo, finGeo, rearRedLineGeo, quadPipeGeo);

  // =========================================================================
  // 4) REAR BUMPER B: Heavy-Duty Brushed Steel Rear Bumper Guard & Step Bar
  // =========================================================================
  const rearGuardGroup = new THREE.Group();
  rearGuardGroup.visible = false;
  group.add(rearGuardGroup);

  const rearBarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-(halfBodyW * 0.9), baseSillY + 0.135, -1.24),
    new THREE.Vector3(-(halfBodyW * 0.65), baseSillY + 0.135, -1.41),
    new THREE.Vector3(0, baseSillY + 0.135, -1.43),
    new THREE.Vector3(halfBodyW * 0.65, baseSillY + 0.135, -1.41),
    new THREE.Vector3(halfBodyW * 0.9, baseSillY + 0.135, -1.24),
  ]);
  const rearBarGeo = new THREE.TubeGeometry(rearBarCurve, 22, 0.024, 10, false);
  const rearBar = new THREE.Mesh(rearBarGeo, chromeSteelMat);
  rearGuardGroup.add(rearBar);

  const stepPadGeo = new THREE.BoxGeometry(0.58, 0.022, 0.095);
  const stepPad = new THREE.Mesh(stepPadGeo, matteRubberMat);
  stepPad.position.set(0, baseSillY + 0.155, -1.395);
  rearGuardGroup.add(stepPad);

  const towHookGeo = new THREE.TorusGeometry(0.032, 0.009, 8, 18);
  const towHook = new THREE.Mesh(towHookGeo, redAccentMat);
  towHook.position.set(0, baseSillY + 0.09, -1.435);
  rearGuardGroup.add(towHook);
  disposables.push(rearBarGeo, stepPadGeo, towHookGeo);

  // =========================================================================
  // 5) TYRES & FORGED RIM RINGS (Mounted Precisely on All 4 Wheel Hubs)
  // =========================================================================
  const wheelCoords: Array<[number, number]> = [
    [-halfBodyW + 0.02, frontAxleZ],
    [halfBodyW - 0.02, frontAxleZ],
    [-halfBodyW + 0.02, rearAxleZ],
    [halfBodyW - 0.02, rearAxleZ],
  ];

  const tyresSportGroup = new THREE.Group();
  tyresSportGroup.visible = false;
  group.add(tyresSportGroup);

  const tyresOffroadGroup = new THREE.Group();
  tyresOffroadGroup.visible = false;
  group.add(tyresOffroadGroup);

  const tyresWhitewallGroup = new THREE.Group();
  tyresWhitewallGroup.visible = false;
  group.add(tyresWhitewallGroup);

  const rimRingsGroup = new THREE.Group();
  rimRingsGroup.visible = false;
  group.add(rimRingsGroup);

  // Shared wheel upgrade geometries (super lightweight)
  const redStripeGeo = new THREE.TorusGeometry(wheelR * 0.83, 0.009, 8, 32);
  redStripeGeo.rotateY(Math.PI / 2);

  const sportTreadGeo = new THREE.CylinderGeometry(wheelR + 0.008, wheelR + 0.008, tireWidth + 0.025, 28, 1, true);
  sportTreadGeo.rotateZ(Math.PI / 2);

  const offroadCasingGeo = new THREE.CylinderGeometry(wheelR + 0.026, wheelR + 0.026, tireWidth + 0.068, 24);
  offroadCasingGeo.rotateZ(Math.PI / 2);

  const lugGeo = new THREE.BoxGeometry(tireWidth + 0.082, 0.036, 0.044);

  const whitewallGeo = new THREE.RingGeometry(wheelR * 0.74, wheelR * 0.88, 32);
  whitewallGeo.rotateY(Math.PI / 2);

  const forgedLipGeo = new THREE.TorusGeometry(wheelR * 0.735, 0.017, 10, 32);
  forgedLipGeo.rotateY(Math.PI / 2);

  const centerLockGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.042, 16);
  centerLockGeo.rotateZ(Math.PI / 2);

  const beadRingGeo = new THREE.TorusGeometry(wheelR * 0.73, 0.012, 8, 24);
  beadRingGeo.rotateY(Math.PI / 2);

  disposables.push(
    redStripeGeo,
    sportTreadGeo,
    offroadCasingGeo,
    lugGeo,
    whitewallGeo,
    forgedLipGeo,
    centerLockGeo,
    beadRingGeo
  );

  wheelCoords.forEach(([wx, wz]) => {
    const sideSign = wx > 0 ? 1 : -1;
    const outerFaceX = wx + sideSign * (tireWidth * 0.505);

    // Sport Red-Line P-Zero Tyre
    const stripe = new THREE.Mesh(redStripeGeo, redAccentMat);
    stripe.position.set(outerFaceX + sideSign * 0.004, wheelY, wz);
    const sTread = new THREE.Mesh(sportTreadGeo, matteRubberMat);
    sTread.position.set(wx + sideSign * 0.006, wheelY, wz);
    tyresSportGroup.add(stripe, sTread);

    // Chunky All-Terrain Off-Road Tyre with 14 Radial Tread Lugs
    const atWheel = new THREE.Group();
    atWheel.position.set(wx + sideSign * 0.02, wheelY, wz);
    const casing = new THREE.Mesh(offroadCasingGeo, matteRubberMat);
    atWheel.add(casing);
    const bead = new THREE.Mesh(beadRingGeo, brushedSteelMat);
    bead.position.set(sideSign * (tireWidth * 0.5 + 0.025), 0, 0);
    atWheel.add(bead);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, matteRubberMat);
      lug.position.set(0, Math.sin(a) * (wheelR + 0.022), Math.cos(a) * (wheelR + 0.022));
      lug.rotation.x = -a;
      atWheel.add(lug);
    }
    tyresOffroadGroup.add(atWheel);

    // Executive Luxury Whitewall Band
    const ww = new THREE.Mesh(whitewallGeo, whitewallMat);
    ww.position.set(outerFaceX + sideSign * 0.006, wheelY, wz);
    if (sideSign < 0) ww.rotation.y = -Math.PI / 2;
    tyresWhitewallGroup.add(ww);

    // Forged Deep-Dish Outer Alloy Lip + Anodized Center Lock
    const lip = new THREE.Mesh(forgedLipGeo, rimAccentMat);
    lip.position.set(outerFaceX + sideSign * 0.005, wheelY, wz);
    const lock = new THREE.Mesh(centerLockGeo, rimAccentMat);
    lock.position.set(outerFaceX - sideSign * 0.002, wheelY, wz);
    rimRingsGroup.add(lip, lock);
  });

  // =========================================================================
  // 6) CARBON GT REAR WING SPOILER & ALUMINUM ROOF CARGO CROSSBARS
  // =========================================================================
  const gtWingGroup = new THREE.Group();
  gtWingGroup.visible = false;
  group.add(gtWingGroup);

  const wingY = isMercedes ? 0.245 : 0.655;
  const wingZ = isMercedes ? -1.16 : -1.04;
  const wingW = isMercedes ? 0.98 : 0.92;

  const wingBladeGeo = new THREE.BoxGeometry(wingW, 0.024, 0.16);
  const wingBlade = new THREE.Mesh(wingBladeGeo, carbonMat);
  wingBlade.position.set(0, wingY, wingZ);
  wingBlade.rotation.x = 0.12;
  gtWingGroup.add(wingBlade);

  const endPlateGeo = new THREE.BoxGeometry(0.016, 0.12, 0.2);
  const pylonGeo = new THREE.BoxGeometry(0.022, isMercedes ? 0.15 : 0.1, 0.08);
  [-1, 1].forEach((side) => {
    const ep = new THREE.Mesh(endPlateGeo, carbonMat);
    ep.position.set(side * (wingW / 2 + 0.004), wingY - 0.008, wingZ);
    gtWingGroup.add(ep);

    const pylon = new THREE.Mesh(pylonGeo, brushedSteelMat);
    pylon.position.set(side * 0.28, wingY - (isMercedes ? 0.08 : 0.055), wingZ + 0.02);
    pylon.rotation.x = -0.22;
    gtWingGroup.add(pylon);
  });
  disposables.push(wingBladeGeo, endPlateGeo, pylonGeo);

  const roofRackGroup = new THREE.Group();
  roofRackGroup.visible = false;
  group.add(roofRackGroup);

  const roofTopY = isMercedes ? 0.505 : 0.625;
  const barW = isMercedes ? 0.8 : 0.84;
  const crossBarGeo = new THREE.BoxGeometry(barW, 0.024, 0.06);
  const clampGeo = new THREE.BoxGeometry(0.048, 0.056, 0.075);
  const sideRailGeo = new THREE.BoxGeometry(0.024, 0.024, 0.72);
  [0.02, -0.54].forEach((bz) => {
    const bar = new THREE.Mesh(crossBarGeo, chromeSteelMat);
    bar.position.set(0, roofTopY, bz);
    roofRackGroup.add(bar);

    [-1, 1].forEach((side) => {
      const clamp = new THREE.Mesh(clampGeo, matteRubberMat);
      clamp.position.set(side * (barW / 2 - 0.03), roofTopY - 0.024, bz);
      roofRackGroup.add(clamp);
    });
  });
  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(sideRailGeo, brushedSteelMat);
    rail.position.set(side * (barW / 2 - 0.03), roofTopY + 0.012, -0.26);
    roofRackGroup.add(rail);
  });
  disposables.push(crossBarGeo, clampGeo, sideRailGeo);

  const applyAccessories = (state: CarAccessoriesState) => {
    frontSplitterGroup.visible = state.frontBumper === 'sport-splitter';
    frontBullbarGroup.visible = state.frontBumper === 'bullbar';
    rearDiffuserGroup.visible = state.rearBumper === 'sport-diffuser';
    rearGuardGroup.visible = state.rearBumper === 'rear-guard';

    tyresSportGroup.visible = state.tyreStyle === 'sport-pzero';
    tyresOffroadGroup.visible = state.tyreStyle === 'all-terrain';
    tyresWhitewallGroup.visible = state.tyreStyle === 'luxury-whitewall';

    const hasRim = Boolean(state.rimStyle && state.rimStyle !== 'none');
    rimRingsGroup.visible = hasRim;
    if (state.rimStyle === 'bronze') {
      rimAccentMat.color.set('#c4985a');
      rimAccentMat.roughness = 0.24;
    } else if (state.rimStyle === 'chrome') {
      rimAccentMat.color.set('#f8fafc');
      rimAccentMat.roughness = 0.1;
    } else {
      rimAccentMat.color.set('#475569');
      rimAccentMat.roughness = 0.26;
    }

    gtWingGroup.visible = state.aeroStyle === 'gt-wing';
    roofRackGroup.visible = state.aeroStyle === 'roof-rack';
  };

  return { group, disposables, applyAccessories };
}

export function buildCarShowroomGroup(
  product: PhoneProduct,
  maxAnisotropy: number,
  options: {
    casePattern: AccessoryItem['pattern'];
    caseColorHex: string;
    hasScreenGuard: boolean;
    hasLensProtector: boolean;
  }
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const isMercedes = isMercedesProduct(product);
  const bodyHex = options.casePattern !== 'none' ? options.caseColorHex : product.chassisColor;
  const buffedClean = options.hasScreenGuard || options.casePattern !== 'none';

  const { group, disposables } = buildDetailedCarModel(
    isMercedes ? 'mercedes-c300' : 'toyota-harrier',
    bodyHex
  );

  const { map: paintMap, roughnessMap: paintRough } = createUsedCarPaintTexture(
    bodyHex,
    maxAnisotropy,
    buffedClean
  );
  disposables.push(paintMap, paintRough);

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        if (!mat) return;
        if (mat.name === 'CarPaint') {
          const p = mat as THREE.MeshPhysicalMaterial;
          p.map = paintMap;
          p.roughnessMap = paintRough;
          p.color.set(0xffffff);
          p.roughness = buffedClean ? 0.25 : 0.36;
          p.clearcoat = buffedClean ? 0.85 : 0.56;
          p.clearcoatRoughness = buffedClean ? 0.14 : 0.32;
          p.needsUpdate = true;
        } else if (mat.name === 'AlloyRim') {
          const r = mat as THREE.MeshStandardMaterial;
          r.color.set(options.hasLensProtector ? 0x475569 : 0xd1d9e6);
          r.needsUpdate = true;
        }
      });
    }
  });

  group.scale.setScalar(0.92);
  group.position.set(0, -0.16, 0);
  return { group, disposables };
}

export type LaptopShopEnvironmentId =
  | 'luxury-boutique'
  | 'kampala-arcade'
  | 'kampala-plaza'
  | 'kampala-road';

export interface LaptopShopEnvironmentOption {
  id: LaptopShopEnvironmentId;
  label: string;
  subtitle: string;
  thumbnailUrl: string;
}

export const LAPTOP_SHOP_ENVIRONMENTS: LaptopShopEnvironmentOption[] = [
  {
    id: 'luxury-boutique',
    label: 'Boutique Shop',
    subtitle: 'Walnut Desk • Default',
    thumbnailUrl: shopBackWallImg,
  },
  {
    id: 'kampala-arcade',
    label: 'Kampala Arcade',
    subtitle: 'Glass Counter • Mabirizi',
    thumbnailUrl: kampalaArcadeAccessoriesWallImg,
  },
  {
    id: 'kampala-plaza',
    label: 'Ntinda Plaza',
    subtitle: 'Mahogany Glass • Hills',
    thumbnailUrl: kampalaPlazaAccessoriesWallImg,
  },
  {
    id: 'kampala-road',
    label: 'Kampala Road',
    subtitle: 'Bronze Counter • CBD',
    thumbnailUrl: kampalaRoadAccessoriesWallImg,
  },
];

type LaptopShopWoodTone = 'walnut' | 'honey-walnut' | 'mahogany';

function resolveLaptopPhotoRoomVariant(product: PhoneProduct): LaptopShopWoodTone {
  const id = (product.id || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const brand = (product.brand || '').toLowerCase();
  const img = (product.imageUrl || product.scanAssets?.heroPhotoUrl || '').toLowerCase();

  if (id.includes('hike') || name.includes('hike') || img.includes('hike')) {
    return 'honey-walnut';
  }
  if (
    id.includes('macbook') ||
    name.includes('macbook') ||
    brand === 'apple' ||
    img.includes('macbook')
  ) {
    return 'mahogany';
  }
  return 'walnut';
}

interface CachedRealShopTextures {
  backWallTex: THREE.Texture;
  leftWallTex: THREE.Texture;
  rightWallTex: THREE.Texture;
  frontWallTex: THREE.Texture;
  walnutTableTex: THREE.Texture;
  mahoganyWoodTex: THREE.Texture;
  glassCounterStockTex: THREE.Texture;
}

let cachedWalnutTableTex: THREE.Texture | null = null;
let cachedMahoganyWoodTex: THREE.Texture | null = null;
let cachedGlassCounterStockTex: THREE.Texture | null = null;
const cachedShopEnvTextures = new Map<LaptopShopEnvironmentId, CachedRealShopTextures>();

/**
 * Loads and caches real architectural boutique & Kampala laptop+accessories shop photographs,
 * glass display counter interior stock photography, and real wood counter textures for instant 0ms switching.
 */
function getRealShopPhotoTextures(
  envId: LaptopShopEnvironmentId,
  maxAnisotropy: number
): CachedRealShopTextures {
  const existing = cachedShopEnvTextures.get(envId);
  if (existing) return existing;

  const loader = new THREE.TextureLoader();

  if (!cachedWalnutTableTex) {
    const wt = loader.load(varnishedWalnutImg);
    wt.colorSpace = THREE.SRGBColorSpace;
    wt.anisotropy = maxAnisotropy;
    wt.wrapS = THREE.MirroredRepeatWrapping;
    wt.wrapT = THREE.MirroredRepeatWrapping;
    wt.minFilter = THREE.LinearMipmapLinearFilter;
    wt.magFilter = THREE.LinearFilter;
    wt.repeat.set(1.0, 1.0);
    cachedWalnutTableTex = wt;
  }

  if (!cachedMahoganyWoodTex) {
    const mt = loader.load(mahoganyWoodCounterImg);
    mt.colorSpace = THREE.SRGBColorSpace;
    mt.anisotropy = maxAnisotropy;
    mt.wrapS = THREE.MirroredRepeatWrapping;
    mt.wrapT = THREE.MirroredRepeatWrapping;
    mt.minFilter = THREE.LinearMipmapLinearFilter;
    mt.magFilter = THREE.LinearFilter;
    mt.repeat.set(1.0, 1.0);
    cachedMahoganyWoodTex = mt;
  }

  if (!cachedGlassCounterStockTex) {
    const st = loader.load(ugandaGlassCounterShelfStockImg);
    st.colorSpace = THREE.SRGBColorSpace;
    st.anisotropy = maxAnisotropy;
    st.wrapS = THREE.ClampToEdgeWrapping;
    st.wrapT = THREE.ClampToEdgeWrapping;
    st.minFilter = THREE.LinearMipmapLinearFilter;
    st.magFilter = THREE.LinearFilter;
    // Crop cleanly to the inner glass-counter merchandise bay (removes outer frame & top floor rim)
    st.repeat.set(0.92, 0.72);
    st.offset.set(0.04, 0.08);
    cachedGlassCounterStockTex = st;
  }

  const configureWallPhoto = (
    url: string,
    mirrorX: boolean,
    bottomCrop: number
  ): THREE.Texture => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = mirrorX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    const heightSpan = 1 - bottomCrop;
    tex.repeat.set(mirrorX ? -1 : 1, heightSpan);
    tex.offset.set(mirrorX ? 1 : 0, bottomCrop);
    return tex;
  };

  let bundle: CachedRealShopTextures;
  if (envId === 'kampala-arcade') {
    // Authentic Mabirizi Complex / Kampala Road laptop + accessories shop (chargers, HDMI, RAM, SSD, bags) + Kampala street outside
    bundle = {
      backWallTex: configureWallPhoto(kampalaArcadeAccessoriesWallImg, false, 0.085),
      leftWallTex: configureWallPhoto(kampalaArcadeInteriorImg, false, 0.11),
      rightWallTex: configureWallPhoto(kampalaStreetStorefrontImg, false, 0.03),
      frontWallTex: configureWallPhoto(kampalaStreetStorefrontImg, true, 0.03),
      walnutTableTex: cachedWalnutTableTex,
      mahoganyWoodTex: cachedMahoganyWoodTex,
      glassCounterStockTex: cachedGlassCounterStockTex,
    };
  } else if (envId === 'kampala-plaza') {
    // Authentic Ntinda / Acacia Plaza modern laptop + accessories shop (chargers, RAM, SSDs, mice, headphones) + Kampala hills outside
    bundle = {
      backWallTex: configureWallPhoto(kampalaPlazaAccessoriesWallImg, false, 0.095),
      leftWallTex: configureWallPhoto(kampalaPlazaInteriorImg, false, 0.13),
      rightWallTex: configureWallPhoto(kampalaPlazaOutsideImg, false, 0.03),
      frontWallTex: configureWallPhoto(kampalaPlazaOutsideImg, true, 0.03),
      walnutTableTex: cachedWalnutTableTex,
      mahoganyWoodTex: cachedMahoganyWoodTex,
      glassCounterStockTex: cachedGlassCounterStockTex,
    };
  } else if (envId === 'kampala-road') {
    // Authentic Kampala Road CBD dealer shop (laptops, stacked chargers, HDMI/Ethernet cables, RAM, routers, bags) + bustling Kampala CBD outside
    bundle = {
      backWallTex: configureWallPhoto(kampalaRoadAccessoriesWallImg, false, 0.085),
      leftWallTex: configureWallPhoto(kampalaRoadInteriorImg, false, 0.095),
      rightWallTex: configureWallPhoto(kampalaCbdOutsideImg, false, 0.03),
      frontWallTex: configureWallPhoto(kampalaCbdOutsideImg, true, 0.03),
      walnutTableTex: cachedWalnutTableTex,
      mahoganyWoodTex: cachedMahoganyWoodTex,
      glassCounterStockTex: cachedGlassCounterStockTex,
    };
  } else {
    // Default Embedded Luxury Boutique Shop (now also showing curated premium accessories on the side display wall)
    bundle = {
      backWallTex: configureWallPhoto(shopBackWallImg, false, 0.105),
      leftWallTex: configureWallPhoto(boutiqueAccessoriesSidewallImg, false, 0.095),
      rightWallTex: configureWallPhoto(shopSideWallImg, true, 0.105),
      frontWallTex: configureWallPhoto(shopStorefrontImg, false, 0.105),
      walnutTableTex: cachedWalnutTableTex,
      mahoganyWoodTex: cachedMahoganyWoodTex,
      glassCounterStockTex: cachedGlassCounterStockTex,
    };
  }

  cachedShopEnvTextures.set(envId, bundle);
  return bundle;
}

/**
 * Subtle linear varnish roughness & wood-pore micro-grain map paired with the real
 * walnut tabletop photograph so overhead shop lights shimmer naturally across the varnish.
 */
function createVarnishMicroRoughnessMap(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, W, H);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 180; i++) {
    const y = rand() * H;
    const h = 0.8 + rand() * 2.2;
    const v = Math.floor(42 + rand() * 38);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(0, y, W, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.0);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Warm brushed honey-oak plank flooring color-matched to the oak floorboards in the
 * default Luxury Boutique wall photographs.
 */
function createMatchedOakShopFloorTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughMap: THREE.CanvasTexture;
} {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = W;
  rc.height = H;
  const rctx = rc.getContext('2d')!;

  ctx.fillStyle = '#c49d70';
  ctx.fillRect(0, 0, W, H);
  rctx.fillStyle = '#8e8e8e';
  rctx.fillRect(0, 0, W, H);

  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const rows = 8;
  const rowH = H / rows;
  const plankColors = ['#c8a275', '#bd9668', '#cfa97d', '#b68e61', '#c29b6e'];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 128;
    for (let x = -128; x < W; x += 256) {
      const col = plankColors[Math.floor(rand() * plankColors.length)];
      ctx.fillStyle = col;
      ctx.fillRect(x + offset, y, 255, rowH - 1.5);

      for (let g = 0; g < 16; g++) {
        const gy = y + 2 + rand() * (rowH - 4);
        ctx.fillStyle = rand() > 0.5 ? 'rgba(92, 62, 34, 0.11)' : 'rgba(248, 224, 188, 0.11)';
        ctx.fillRect(x + offset, gy, 255, 1.1);
      }

      const rv = Math.floor(118 + rand() * 44);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x + offset, y, 255, rowH - 1.5);

      ctx.fillStyle = 'rgba(72, 48, 26, 0.34)';
      ctx.fillRect(x + offset, y, 256, 1.4);
      ctx.fillRect(x + offset, y, 1.4, rowH);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4.5, 4.5);
  map.anisotropy = maxAnisotropy;

  const roughMap = new THREE.CanvasTexture(rc);
  roughMap.wrapS = THREE.RepeatWrapping;
  roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(4.5, 4.5);
  roughMap.anisotropy = maxAnisotropy;

  return { map, roughMap };
}

/**
 * Authentic Kampala retail shop polished porcelain/ceramic floor tiles
 * (60x60cm cream/beige or light-gray tiles with subtle marble veining and realistic grout lines).
 */
function createKampalaCeramicTileFloorTexture(
  tileHex: string,
  groutHex: string,
  maxAnisotropy: number
): {
  map: THREE.CanvasTexture;
  roughMap: THREE.CanvasTexture;
} {
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = W;
  rc.height = H;
  const rctx = rc.getContext('2d')!;

  ctx.fillStyle = tileHex;
  ctx.fillRect(0, 0, W, H);
  rctx.fillStyle = '#525252';
  rctx.fillRect(0, 0, W, H);

  let seed = 3191;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Subtle organic porcelain marbling
  for (let i = 0; i < 90; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 18 + rand() * 72;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(
      0,
      rand() > 0.5 ? 'rgba(255, 252, 246, 0.09)' : 'rgba(110, 96, 78, 0.07)'
    );
    g.addColorStop(1, 'rgba(200, 190, 175, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Crisp 2x2 porcelain tile grout seams
  const tiles = 2;
  const step = W / tiles;
  ctx.fillStyle = groutHex;
  rctx.fillStyle = '#c8c8c8';
  for (let i = 0; i < tiles; i++) {
    const pos = i * step;
    ctx.fillRect(0, pos, W, 3.2);
    ctx.fillRect(pos, 0, 3.2, H);
    rctx.fillRect(0, pos, W, 4);
    rctx.fillRect(pos, 0, 4, H);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5.5, 5.5);
  map.anisotropy = maxAnisotropy;

  const roughMap = new THREE.CanvasTexture(rc);
  roughMap.wrapS = THREE.RepeatWrapping;
  roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.repeat.set(5.5, 5.5);
  roughMap.anisotropy = maxAnisotropy;

  return { map, roughMap };
}

/**
 * Soft radial contact shadow placed on the shop floor beneath the varnished walnut display table.
 */
function createTableFloorShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(W / 2, H / 2, 18, W / 2, H / 2, W / 2);
  g.addColorStop(0, 'rgba(26, 16, 8, 0.44)');
  g.addColorStop(0.62, 'rgba(26, 16, 8, 0.2)');
  g.addColorStop(1, 'rgba(26, 16, 8, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Soft warm specular laptop-display bounce texture projected onto the varnished walnut tabletop
 * right in front of the hero laptop.
 */
function createSoftScreenBounceTexture(
  rgb: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(W / 2, H / 2, 6, W / 2, H / 2, W / 2);
  g.addColorStop(0, `rgba(${rgb}, 0.26)`);
  g.addColorStop(0.55, `rgba(${rgb}, 0.09)`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Builds a photorealistic real-world Laptop Shop Interior for Page 1 of every Laptop Showroom:
 * - Default ('luxury-boutique'): Embedded luxury boutique with walnut glass showcases & storefront
 * - 'kampala-arcade': Authentic Mabirizi Complex / Kampala Road everyday laptop arcade + real Kampala street outside
 * - 'kampala-plaza': Authentic Ntinda / Acacia Kampala plaza laptop shop + real Kampala hills & parking outside
 * - 'kampala-road': Authentic Kampala Road CBD glass-cabinet dealer shop + real bustling Kampala CBD outside
 * Every environment features the high-end hand-rubbed varnished brown American walnut hardwood table.
 * Rendered ONLY on Page 1 of Laptop Showrooms (never on Explore in 3D).
 */
export function buildLaptopShopDeskGroup(
  product: PhoneProduct,
  maxAnisotropy: number,
  envId: LaptopShopEnvironmentId = 'luxury-boutique'
): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const woodTone = resolveLaptopPhotoRoomVariant(product);
  const realPhotos = getRealShopPhotoTextures(envId, maxAnisotropy);
  const isKampalaEnv = envId !== 'luxury-boutique';

  // Laptop bottom chassis sits at world Y = -0.4225; varnished walnut tabletop sits flush at -0.425
  const topY = -0.425;
  const floorY = -1.95;
  const roomW = 10.6;
  const roomD = 10.6;
  const roomH = 5.34;
  const ceilY = floorY + roomH; // +3.39
  const midY = floorY + roomH / 2;
  const halfW = roomW / 2; // ±5.3
  const backZ = -4.65;
  const frontZ = backZ + roomD; // +5.95
  const centerZ = backZ + roomD / 2;

  const varnishRoughMap = createVarnishMicroRoughnessMap(maxAnisotropy);
  const floorTex =
    envId === 'luxury-boutique'
      ? createMatchedOakShopFloorTexture(maxAnisotropy)
      : envId === 'kampala-road'
      ? createKampalaCeramicTileFloorTexture('#cfd2d3', '#8b8e90', maxAnisotropy)
      : envId === 'kampala-plaza'
      ? createKampalaCeramicTileFloorTexture('#dfd5c3', '#a69a86', maxAnisotropy)
      : createKampalaCeramicTileFloorTexture('#d7cab3', '#9d907b', maxAnisotropy);

  const floorShadowTex = createTableFloorShadowTexture(maxAnisotropy);
  const bounceTex = createSoftScreenBounceTexture('255, 226, 184', maxAnisotropy);
  disposables.push(varnishRoughMap, floorTex.map, floorTex.roughMap, floorShadowTex, bounceTex);

  // =========================================================================
  // 1. REAL PHOTOREALISTIC SHOP WALLS + DYNAMIC 3D GLASS REFLECTION OVERLAYS
  // =========================================================================
  const backWallMat = new THREE.MeshBasicMaterial({
    map: realPhotos.backWallTex,
    color: new THREE.Color('#f5f2ed'),
  });
  const leftWallMat = new THREE.MeshBasicMaterial({
    map: realPhotos.leftWallTex,
    color: new THREE.Color('#f5f2ed'),
  });
  const rightWallMat = new THREE.MeshBasicMaterial({
    map: realPhotos.rightWallTex,
    color: new THREE.Color('#f7f5f1'),
  });
  const frontWallMat = new THREE.MeshBasicMaterial({
    map: realPhotos.frontWallTex,
    color: new THREE.Color('#f7f5f1'),
  });

  const wallGeo = new THREE.PlaneGeometry(roomW, roomH);

  const backWall = new THREE.Mesh(wallGeo, backWallMat);
  backWall.position.set(0, midY, backZ);
  group.add(backWall);

  const leftWall = new THREE.Mesh(wallGeo, leftWallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-halfW, midY, centerZ);
  group.add(leftWall);

  const rightWall = new THREE.Mesh(wallGeo, rightWallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(halfW, midY, centerZ);
  group.add(rightWall);

  const frontWall = new THREE.Mesh(wallGeo, frontWallMat);
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, midY, frontZ);
  group.add(frontWall);

  // Dynamic real-time PBR clearcoat glass glint layers over the wall showcases & storefront windows
  const realGlassGlintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e8f6f8'),
    roughness: 0.03,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.085,
    envMapIntensity: 1.85,
    depthWrite: false,
  });

  const backGlassOverlayGeo = new THREE.PlaneGeometry(8.5, 3.35);
  const backGlassOverlay = new THREE.Mesh(backGlassOverlayGeo, realGlassGlintMat);
  backGlassOverlay.position.set(0, floorY + 2.45, backZ + 0.025);
  backGlassOverlay.renderOrder = 2;
  group.add(backGlassOverlay);

  const sideGlassOverlayGeo = new THREE.PlaneGeometry(7.2, 3.05);
  const leftGlassOverlay = new THREE.Mesh(sideGlassOverlayGeo, realGlassGlintMat);
  leftGlassOverlay.rotation.y = Math.PI / 2;
  leftGlassOverlay.position.set(-halfW + 0.025, floorY + 2.32, centerZ);
  leftGlassOverlay.renderOrder = 2;

  const rightGlassOverlay = new THREE.Mesh(sideGlassOverlayGeo, realGlassGlintMat);
  rightGlassOverlay.rotation.y = -Math.PI / 2;
  rightGlassOverlay.position.set(halfW - 0.025, floorY + 2.32, centerZ);
  rightGlassOverlay.renderOrder = 2;
  group.add(leftGlassOverlay, rightGlassOverlay);

  // Architectural wall corner pilasters matching each shop's plaster tone
  const pilasterHex =
    envId === 'kampala-road'
      ? '#ddd7cb'
      : envId === 'kampala-arcade'
      ? '#dfd5c0'
      : envId === 'kampala-plaza'
      ? '#dfd3c1'
      : '#dbd2c5';
  const cornerPilasterMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(pilasterHex),
    roughness: 0.88,
    metalness: 0.02,
  });
  const pilasterGeo = new THREE.BoxGeometry(0.24, roomH + 0.04, 0.24);
  const cornerCoords: Array<[number, number]> = [
    [-halfW + 0.08, backZ + 0.08],
    [halfW - 0.08, backZ + 0.08],
    [-halfW + 0.08, frontZ - 0.08],
    [halfW - 0.08, frontZ - 0.08],
  ];
  for (const [cx, cz] of cornerCoords) {
    const pil = new THREE.Mesh(pilasterGeo, cornerPilasterMat);
    pil.position.set(cx, midY, cz);
    group.add(pil);
  }

  // Matched shop flooring (glossy ceramic tiles for Kampala shops, warm honey-oak planks for Luxury Boutique)
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.roughMap,
    roughness: isKampalaEnv ? 0.24 : 0.38,
    metalness: 0.02,
    clearcoat: isKampalaEnv ? 0.56 : 0.34,
    clearcoatRoughness: isKampalaEnv ? 0.16 : 0.28,
  });
  const floorGeo = new THREE.PlaneGeometry(roomW, roomD);
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, floorY, centerZ);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isKampalaEnv ? '#e8e2d6' : '#dcd4c8'),
    roughness: 0.92,
    metalness: 0.0,
  });
  const ceilGeo = new THREE.PlaneGeometry(roomW, roomD);
  const ceilMesh = new THREE.Mesh(ceilGeo, ceilingMat);
  ceilMesh.rotation.x = Math.PI / 2;
  ceilMesh.position.set(0, ceilY, centerZ);
  group.add(ceilMesh);

  // Authentic ceiling light fixtures (daylight fluorescent LED tubes for Kampala Arcade/Road, bronze recessed slot for Boutique/Plaza)
  const ceilingFixtureMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(envId === 'kampala-arcade' || envId === 'kampala-road' ? '#f8fafc' : '#1c1917'),
    emissive: new THREE.Color(envId === 'kampala-arcade' || envId === 'kampala-road' ? '#fffaf0' : '#000000'),
    emissiveIntensity: envId === 'kampala-arcade' || envId === 'kampala-road' ? 1.4 : 0,
    roughness: 0.4,
    metalness: envId === 'kampala-arcade' || envId === 'kampala-road' ? 0.1 : 0.65,
  });
  const ceilingSlotGeo = new THREE.BoxGeometry(
    envId === 'kampala-arcade' || envId === 'kampala-road' ? 3.2 : 8.8,
    0.032,
    0.12
  );
  const ceilingSlot = new THREE.Mesh(ceilingSlotGeo, ceilingFixtureMat);
  ceilingSlot.position.set(0, ceilY - 0.016, 0.1);
  group.add(ceilingSlot);

  disposables.push(
    backWallMat,
    leftWallMat,
    rightWallMat,
    frontWallMat,
    wallGeo,
    realGlassGlintMat,
    backGlassOverlayGeo,
    sideGlassOverlayGeo,
    cornerPilasterMat,
    pilasterGeo,
    floorMat,
    floorGeo,
    ceilingMat,
    ceilGeo,
    ceilingFixtureMat,
    ceilingSlotGeo
  );

  // =========================================================================
  // 2. ENVIRONMENT-MATCHED RETAIL COUNTER DESK & 3D SHOP ACCESSORIES
  //    Each shop gets its own authentic Ugandan / boutique counter & stocked
  //    accessories (chargers, HDMI cables, RAM sticks, SSDs, mice, laptops).
  // =========================================================================
  const deskW = 5.2;
  const deskD = 2.32;
  const deskZ = 0.22;

  // Shared 3D accessory box-label texture helper (for authentic SSD, RAM, Charger & Hub retail boxes)
  const createRetailBoxTex = (
    bgHex: string,
    accentHex: string,
    title: string,
    subtitle: string
  ): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 256, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(title, 16, 28);
    ctx.fillStyle = bgHex === '#f4f6f8' || bgHex === '#f8fafc' ? '#1e293b' : '#e2e8f0';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, 16, 86);
    // Clean minimal hardware graphic stripe
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(16, 108, 224, 52);
    ctx.globalAlpha = 1;
    ctx.fillStyle = bgHex === '#f4f6f8' || bgHex === '#f8fafc' ? '#334155' : '#94a3b8';
    ctx.fillRect(16, 170, 88, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(maxAnisotropy, 4);
    disposables.push(tex);
    return tex;
  };

  // Shared realistic 3D retail accessory builder (populates glass showcase shelves & counter corners)
  const accessoryBlackMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#181b21'),
    roughness: 0.42,
    metalness: 0.14,
    clearcoat: 0.25,
  });
  const accessorySilverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfd6df'),
    roughness: 0.28,
    metalness: 0.84,
    clearcoat: 0.2,
  });
  const accessoryCharcoalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2c323c'),
    roughness: 0.34,
    metalness: 0.68,
    clearcoat: 0.22,
  });
  const ramPcbGreenMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1a6b42'),
    roughness: 0.44,
    metalness: 0.12,
  });
  const goldPinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8ae48'),
    roughness: 0.24,
    metalness: 0.92,
  });
  const blisterClearMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef7fb'),
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const cableJacketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#121418'),
    roughness: 0.62,
    metalness: 0.08,
  });
  const stickerWhiteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e8ecf0'),
    roughness: 0.72,
    metalness: 0.02,
  });
  const mouseRedMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#9f1d35'),
    roughness: 0.24,
    metalness: 0.16,
    clearcoat: 0.75,
  });
  const ssdBoxMat = new THREE.MeshStandardMaterial({
    map: createRetailBoxTex('#141821', '#2563eb', 'NVMe M.2 SSD', '1TB • PCIe Gen4'),
    roughness: 0.42,
    metalness: 0.04,
  });
  const chargerBoxMat = new THREE.MeshStandardMaterial({
    map: createRetailBoxTex('#f4f6f8', '#0284c7', '65W ADAPTER', 'Original Dell / HP'),
    roughness: 0.48,
    metalness: 0.02,
  });
  const ramBoxMat = new THREE.MeshStandardMaterial({
    map: createRetailBoxTex('#121927', '#16a34a', 'DDR4 / DDR5', '16GB SO-DIMM RAM'),
    roughness: 0.44,
    metalness: 0.05,
  });
  const hubBoxMat = new THREE.MeshStandardMaterial({
    map: createRetailBoxTex('#f8fafc', '#d97706', 'USB-C 8-IN-1', '4K HDMI + PD Hub'),
    roughness: 0.46,
    metalness: 0.02,
  });
  disposables.push(
    accessoryBlackMat,
    accessorySilverMat,
    accessoryCharcoalMat,
    ramPcbGreenMat,
    goldPinMat,
    blisterClearMat,
    cableJacketMat,
    stickerWhiteMat,
    mouseRedMat,
    ssdBoxMat,
    chargerBoxMat,
    ramBoxMat,
    hubBoxMat
  );

  // Reusable small accessory geometries
  const hdmiCoilGeo = new THREE.TorusGeometry(0.115, 0.017, 10, 26);
  hdmiCoilGeo.rotateX(Math.PI / 2);
  const hdmiPlugGeo = new THREE.BoxGeometry(0.055, 0.024, 0.036);
  const hdmiGoldGeo = new THREE.BoxGeometry(0.024, 0.014, 0.026);
  const brickBodyGeo = new THREE.BoxGeometry(0.28, 0.068, 0.13);
  const brickStickerGeo = new THREE.PlaneGeometry(0.16, 0.075);
  brickStickerGeo.rotateX(-Math.PI / 2);
  const cordCoilGeo = new THREE.TorusGeometry(0.072, 0.011, 8, 20);
  cordCoilGeo.rotateX(Math.PI / 2);
  const ramPcbGeo = new THREE.BoxGeometry(0.24, 0.012, 0.098);
  const ramChipGeo = new THREE.BoxGeometry(0.034, 0.016, 0.044);
  const ramGoldGeo = new THREE.BoxGeometry(0.23, 0.014, 0.016);
  const ramBlisterGeo = new THREE.BoxGeometry(0.28, 0.034, 0.135);
  const ssdRetailGeo = new THREE.BoxGeometry(0.26, 0.044, 0.32);
  const chargerRetailGeo = new THREE.BoxGeometry(0.32, 0.095, 0.24);
  const mouseBodyGeo = new THREE.SphereGeometry(0.075, 16, 12);
  mouseBodyGeo.scale(0.76, 0.46, 1.32);
  const foldedLapGeo = new THREE.BoxGeometry(0.68, 0.042, 0.46);
  const foldedLapSeamGeo = new THREE.BoxGeometry(0.682, 0.008, 0.462);
  const flashCardGeo = new THREE.BoxGeometry(0.14, 0.012, 0.19);
  const flashBodyGeo = new THREE.BoxGeometry(0.042, 0.022, 0.09);
  disposables.push(
    hdmiCoilGeo,
    hdmiPlugGeo,
    hdmiGoldGeo,
    brickBodyGeo,
    brickStickerGeo,
    cordCoilGeo,
    ramPcbGeo,
    ramChipGeo,
    ramGoldGeo,
    ramBlisterGeo,
    ssdRetailGeo,
    chargerRetailGeo,
    mouseBodyGeo,
    foldedLapGeo,
    foldedLapSeamGeo,
    flashCardGeo,
    flashBodyGeo
  );

  const addCoiledHdmi = (parent: THREE.Group, x: number, y: number, z: number, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const coil1 = new THREE.Mesh(hdmiCoilGeo, cableJacketMat);
    coil1.position.y = 0.018;
    const coil2 = new THREE.Mesh(hdmiCoilGeo, cableJacketMat);
    coil2.position.y = 0.042;
    coil2.scale.setScalar(0.92);
    const plug = new THREE.Mesh(hdmiPlugGeo, accessoryBlackMat);
    plug.position.set(0.115, 0.024, 0.04);
    plug.rotation.y = 0.45;
    const gold = new THREE.Mesh(hdmiGoldGeo, goldPinMat);
    gold.position.set(0.145, 0.024, 0.055);
    gold.rotation.y = 0.45;
    g.add(coil1, coil2, plug, gold);
    parent.add(g);
  };

  const addChargerBrick = (parent: THREE.Group, x: number, y: number, z: number, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const brick = new THREE.Mesh(brickBodyGeo, accessoryBlackMat);
    brick.position.y = 0.034;
    const sticker = new THREE.Mesh(brickStickerGeo, stickerWhiteMat);
    sticker.position.y = 0.0695;
    const coil = new THREE.Mesh(cordCoilGeo, cableJacketMat);
    coil.position.set(0.18, 0.016, 0.01);
    const plug = new THREE.Mesh(hdmiPlugGeo, accessoryBlackMat);
    plug.position.set(-0.18, 0.02, 0);
    g.add(brick, sticker, coil, plug);
    parent.add(g);
  };

  const addRamBlister = (parent: THREE.Group, x: number, y: number, z: number, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const pcb = new THREE.Mesh(ramPcbGeo, ramPcbGreenMat);
    pcb.position.y = 0.015;
    const gold = new THREE.Mesh(ramGoldGeo, goldPinMat);
    gold.position.set(0, 0.015, 0.044);
    g.add(pcb, gold);
    for (let c = -1.5; c <= 1.5; c += 1) {
      const chip = new THREE.Mesh(ramChipGeo, accessoryBlackMat);
      chip.position.set(c * 0.052, 0.021, -0.008);
      g.add(chip);
    }
    const blister = new THREE.Mesh(ramBlisterGeo, blisterClearMat);
    blister.position.y = 0.018;
    blister.renderOrder = 2;
    g.add(blister);
    parent.add(g);
  };

  const addFoldedLaptop = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    silver = true
  ) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(foldedLapGeo, silver ? accessorySilverMat : accessoryCharcoalMat);
    body.position.y = 0.021;
    const seam = new THREE.Mesh(foldedLapSeamGeo, accessoryBlackMat);
    seam.position.y = 0.021;
    g.add(body, seam);
    parent.add(g);
  };

  const addWirelessMouse = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    redAccent = false
  ) => {
    const mouse = new THREE.Mesh(
      mouseBodyGeo,
      redAccent ? mouseRedMat : accessoryCharcoalMat
    );
    mouse.position.set(x, y + 0.028, z);
    mouse.rotation.y = rotY;
    parent.add(mouse);
  };

  const populateGlassShelfMerchandise = (
    parent: THREE.Group,
    shelfY: number,
    halfSpanX: number,
    centerZPos: number,
    dense: boolean
  ) => {
    // Left zone: Coiled HDMI / VGA cables & Dell/HP Laptop Charger Bricks
    addCoiledHdmi(parent, -halfSpanX + 0.42, shelfY, centerZPos - 0.34, 0.2);
    addCoiledHdmi(parent, -halfSpanX + 0.44, shelfY, centerZPos + 0.24, -0.35);
    addChargerBrick(parent, -halfSpanX + 0.96, shelfY, centerZPos - 0.28, 0.08);
    addChargerBrick(parent, -halfSpanX + 0.98, shelfY, centerZPos + 0.26, -0.06);

    // Center-left zone: DDR4 / DDR5 RAM Blister Packs (clearly visible through glass top!)
    addRamBlister(parent, -0.46, shelfY, centerZPos - 0.36, 0.02);
    addRamBlister(parent, -0.46, shelfY, centerZPos - 0.06, -0.03);
    addRamBlister(parent, -0.46, shelfY, centerZPos + 0.24, 0.04);

    // Center-right zone: Boxed NVMe SSDs, USB-C Hubs, Wireless Mice & Flash Drives
    const ssd1 = new THREE.Mesh(ssdRetailGeo, ssdBoxMat);
    ssd1.position.set(0.18, shelfY + 0.022, centerZPos - 0.32);
    ssd1.rotation.y = 0.04;
    const hub1 = new THREE.Mesh(ssdRetailGeo, hubBoxMat);
    hub1.position.set(0.56, shelfY + 0.022, centerZPos - 0.32);
    hub1.rotation.y = -0.05;
    parent.add(ssd1, hub1);

    addWirelessMouse(parent, 0.14, shelfY, centerZPos + 0.16, 0.12, true);
    addWirelessMouse(parent, 0.38, shelfY, centerZPos + 0.16, -0.08, false);

    // Retail USB flash drive cards
    for (let f = 0; f < 3; f++) {
      const fx = 0.62 + f * 0.17;
      const card = new THREE.Mesh(flashCardGeo, hubBoxMat);
      card.position.set(fx, shelfY + 0.006, centerZPos + 0.28);
      const usb = new THREE.Mesh(flashBodyGeo, accessoryBlackMat);
      usb.position.set(fx, shelfY + 0.019, centerZPos + 0.26);
      parent.add(card, usb);
    }

    // Right zone: Folded silver & charcoal stock laptops + boxed charger
    addFoldedLaptop(parent, halfSpanX - 0.56, shelfY, centerZPos - 0.24, -0.03, true);
    addFoldedLaptop(parent, halfSpanX - 0.56, shelfY, centerZPos + 0.28, 0.04, false);

    if (dense) {
      const chBox = new THREE.Mesh(chargerRetailGeo, chargerBoxMat);
      chBox.position.set(-halfSpanX + 0.44, shelfY + 0.048, centerZPos - 0.05);
      const ramBox = new THREE.Mesh(ssdRetailGeo, ramBoxMat);
      ramBox.position.set(-0.08, shelfY + 0.022, centerZPos + 0.34);
      parent.add(chBox, ramBox);
    }
  };

  if (envId === 'luxury-boutique') {
    // -----------------------------------------------------------------------
    // ENVIRONMENT 1 (DEFAULT): HAND-RUBBED VARNISHED AMERICAN WALNUT TABLE
    // + Subtle Boutique Leatherette Accessory Tray (GaN Charger, HDMI, SSD)
    // -----------------------------------------------------------------------
    const woodTint =
      woodTone === 'honey-walnut'
        ? new THREE.Color('#fff0de')
        : woodTone === 'mahogany'
        ? new THREE.Color('#e0bea8')
        : new THREE.Color('#f0d8c4');

    const varnishedTableMat = new THREE.MeshPhysicalMaterial({
      map: realPhotos.walnutTableTex,
      roughnessMap: varnishRoughMap,
      color: woodTint,
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.055,
      envMapIntensity: 1.38,
    });

    const darkWalnutTrimMat = new THREE.MeshPhysicalMaterial({
      map: realPhotos.walnutTableTex,
      roughnessMap: varnishRoughMap,
      color: new THREE.Color('#a87e62'),
      roughness: 0.26,
      metalness: 0.03,
      clearcoat: 0.88,
      clearcoatRoughness: 0.09,
      envMapIntensity: 1.05,
    });

    const brushedBronzeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b8955a'),
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.25,
    });

    const leatherTrayMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2a211b'),
      roughness: 0.68,
      metalness: 0.06,
    });

    const deskH = 0.115;
    const slabGeo = new THREE.BoxGeometry(deskW, deskH, deskD);
    const slabMesh = new THREE.Mesh(slabGeo, varnishedTableMat);
    slabMesh.position.set(0, topY - deskH / 2, deskZ);
    slabMesh.receiveShadow = true;
    group.add(slabMesh);

    const brassRevealGeo = new THREE.BoxGeometry(deskW - 0.05, 0.016, deskD - 0.05);
    const brassReveal = new THREE.Mesh(brassRevealGeo, brushedBronzeMat);
    brassReveal.position.set(0, topY - deskH - 0.008, deskZ);
    group.add(brassReveal);

    const apronH = 0.18;
    const apronGeo = new THREE.BoxGeometry(deskW - 0.32, apronH, deskD - 0.32);
    const apronMesh = new THREE.Mesh(apronGeo, darkWalnutTrimMat);
    apronMesh.position.set(0, topY - deskH - 0.016 - apronH / 2, deskZ);
    group.add(apronMesh);

    const legH = topY - deskH - 0.016 - floorY;
    const legGeo = new THREE.CylinderGeometry(0.064, 0.042, legH, 20);
    const ferruleGeo = new THREE.CylinderGeometry(0.046, 0.042, 0.14, 20);
    const legCoords: Array<[number, number]> = [
      [-deskW / 2 + 0.3, deskZ - deskD / 2 + 0.28],
      [deskW / 2 - 0.3, deskZ - deskD / 2 + 0.28],
      [-deskW / 2 + 0.3, deskZ + deskD / 2 - 0.28],
      [deskW / 2 - 0.3, deskZ + deskD / 2 - 0.28],
    ];
    for (const [lx, lz] of legCoords) {
      const leg = new THREE.Mesh(legGeo, darkWalnutTrimMat);
      leg.position.set(lx, floorY + legH / 2, lz);
      group.add(leg);

      const ferrule = new THREE.Mesh(ferruleGeo, brushedBronzeMat);
      ferrule.position.set(lx, floorY + 0.07, lz);
      group.add(ferrule);
    }

    // Subtle luxury accessory tray at far right corner (well clear of the hero laptop)
    const trayGeo = new THREE.BoxGeometry(0.76, 0.022, 0.62);
    const trayMesh = new THREE.Mesh(trayGeo, leatherTrayMat);
    trayMesh.position.set(1.94, topY + 0.011, 0.32);
    group.add(trayMesh);
    addChargerBrick(group, 1.88, topY + 0.022, 0.14, 0.14);
    addCoiledHdmi(group, 1.82, topY + 0.022, 0.44, -0.25);
    const boutiqueSsd = new THREE.Mesh(ssdRetailGeo, ssdBoxMat);
    boutiqueSsd.position.set(2.14, topY + 0.044, 0.38);
    boutiqueSsd.scale.setScalar(0.8);
    boutiqueSsd.rotation.y = -0.18;
    group.add(boutiqueSsd);

    disposables.push(
      varnishedTableMat,
      darkWalnutTrimMat,
      brushedBronzeMat,
      leatherTrayMat,
      slabGeo,
      brassRevealGeo,
      apronGeo,
      legGeo,
      ferruleGeo,
      trayGeo
    );
  } else if (envId === 'kampala-arcade' || envId === 'kampala-road') {
    // -----------------------------------------------------------------------
    // ENVIRONMENTS 2 & 4: AUTHENTIC UGANDAN ALUMINUM & GLASS SHOWCASE COUNTERS
    // - 'kampala-arcade': Brushed Silver-Aluminum Frame + White Melamine Kick-Base (Mabirizi Complex style)
    // - 'kampala-road': Dark-Bronze Anodized Frame + Mahogany Laminated Base (Kampala Road CBD style)
    // Both feature crystal-clear glass tabletops, clear front/side viewing glass,
    // and TWO interior display shelves packed with real HDMI cables, chargers,
    // DDR4 RAM sticks, SSDs, wireless mice, flash drives & folded laptops!
    // -----------------------------------------------------------------------
    const isBronzeCbd = envId === 'kampala-road';

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isBronzeCbd ? '#4d3b2c' : '#cfd6de'),
      metalness: isBronzeCbd ? 0.78 : 0.88,
      roughness: isBronzeCbd ? 0.28 : 0.24,
      clearcoat: 0.35,
      envMapIntensity: 1.35,
    });

    const baseCabinetMat = isBronzeCbd
      ? new THREE.MeshPhysicalMaterial({
          map: realPhotos.mahoganyWoodTex,
          roughnessMap: varnishRoughMap,
          color: new THREE.Color('#c9a690'),
          roughness: 0.28,
          metalness: 0.04,
          clearcoat: 0.72,
        })
      : new THREE.MeshStandardMaterial({
          color: new THREE.Color('#e4e0d8'),
          roughness: 0.58,
          metalness: 0.04,
        });

    const plinthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1d1f23'),
      roughness: 0.78,
      metalness: 0.08,
    });

    const counterGlassTopMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e6f5f2'),
      roughness: 0.035,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.21,
      envMapIntensity: 1.95,
      depthWrite: false,
    });

    const counterGlassSideMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e0f3ef'),
      roughness: 0.04,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      transparent: true,
      opacity: 0.16,
      envMapIntensity: 1.65,
      depthWrite: false,
    });

    const glassEdgeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#6ca89e'),
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.62,
    });

    const innerShelfStockMat = new THREE.MeshStandardMaterial({
      map: realPhotos.glassCounterStockTex,
      roughness: 0.55,
      metalness: 0.04,
    });

    const innerShelfBoardMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isBronzeCbd ? '#dcd5ca' : '#ece9e3'),
      roughness: 0.62,
      metalness: 0.03,
    });

    const counterLedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      emissive: new THREE.Color(isBronzeCbd ? '#f4f8ff' : '#fffdf5'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });

    const counterH = topY - floorY; // 1.525m
    const baseH = 0.54;
    const showcaseH = counterH - baseH; // ~0.985m glass display section
    const showcaseBottomY = floorY + baseH; // -1.41
    const upperShelfY = topY - 0.43; // -0.855
    const lowerShelfY = showcaseBottomY + 0.06; // -1.35

    // 1) Lower solid storage cabinet & black rubber floor plinth
    const plinthGeo = new THREE.BoxGeometry(deskW - 0.08, 0.075, deskD - 0.08);
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.set(0, floorY + 0.0375, deskZ);
    group.add(plinthMesh);

    const baseCabGeo = new THREE.BoxGeometry(deskW - 0.04, baseH - 0.075, deskD - 0.04);
    const baseCabMesh = new THREE.Mesh(baseCabGeo, baseCabinetMat);
    baseCabMesh.position.set(0, floorY + 0.075 + (baseH - 0.075) / 2, deskZ);
    baseCabMesh.receiveShadow = true;
    group.add(baseCabMesh);

    // 2) Aluminum vertical corner posts + center mullion + perimeter rails
    const postGeo = new THREE.BoxGeometry(0.052, counterH, 0.052);
    const postCoords: Array<[number, number]> = [
      [-deskW / 2 + 0.026, deskZ - deskD / 2 + 0.026],
      [deskW / 2 - 0.026, deskZ - deskD / 2 + 0.026],
      [-deskW / 2 + 0.026, deskZ + deskD / 2 - 0.026],
      [deskW / 2 - 0.026, deskZ + deskD / 2 - 0.026],
    ];
    for (const [px, pz] of postCoords) {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(px, floorY + counterH / 2, pz);
      group.add(post);
    }

    const railXGeo = new THREE.BoxGeometry(deskW, 0.046, 0.046);
    const railZGeo = new THREE.BoxGeometry(0.046, 0.046, deskD);
    [topY - 0.023, showcaseBottomY + 0.023].forEach((ry) => {
      const rFront = new THREE.Mesh(railXGeo, frameMat);
      rFront.position.set(0, ry, deskZ + deskD / 2 - 0.023);
      const rBack = new THREE.Mesh(railXGeo, frameMat);
      rBack.position.set(0, ry, deskZ - deskD / 2 + 0.023);
      const rLeft = new THREE.Mesh(railZGeo, frameMat);
      rLeft.position.set(-deskW / 2 + 0.023, ry, deskZ);
      const rRight = new THREE.Mesh(railZGeo, frameMat);
      rRight.position.set(deskW / 2 - 0.023, ry, deskZ);
      group.add(rFront, rBack, rLeft, rRight);
    });

    // Mid-depth aluminum divider rail & rear sliding-door track strip
    const midRailXGeo = new THREE.BoxGeometry(deskW - 0.08, 0.028, 0.028);
    const midFrontRail = new THREE.Mesh(midRailXGeo, frameMat);
    midFrontRail.position.set(0, upperShelfY - 0.014, deskZ + deskD / 2 - 0.03);
    const midBackRail = new THREE.Mesh(midRailXGeo, frameMat);
    midBackRail.position.set(0, upperShelfY - 0.014, deskZ - deskD / 2 + 0.03);
    group.add(midFrontRail, midBackRail);

    // 3) TWO Interior Display Shelves inside the glass counter!
    // Upper display shelf (with photorealistic Kampala glass-counter stock liner + 3D accessories)
    const upperShelfBoardGeo = new THREE.BoxGeometry(deskW - 0.14, 0.026, deskD - 0.14);
    const upperShelfBoard = new THREE.Mesh(upperShelfBoardGeo, innerShelfBoardMat);
    upperShelfBoard.position.set(0, upperShelfY - 0.013, deskZ);
    upperShelfBoard.receiveShadow = true;
    group.add(upperShelfBoard);

    const stockMatPlaneGeo = new THREE.PlaneGeometry(deskW - 0.24, deskD - 0.24);
    stockMatPlaneGeo.rotateX(-Math.PI / 2);
    const stockMatPlane = new THREE.Mesh(stockMatPlaneGeo, innerShelfStockMat);
    stockMatPlane.position.set(0, upperShelfY + 0.002, deskZ);
    group.add(stockMatPlane);

    // Populate UPPER shelf with genuine 3D HDMI cables, laptop chargers, DDR4 RAM blisters, SSDs, mice & folded laptops
    populateGlassShelfMerchandise(
      group,
      upperShelfY + 0.004,
      deskW / 2 - 0.18,
      deskZ,
      isBronzeCbd
    );

    // Lower interior shelf floor (inside the glass viewing area) stocked with extra laptops & boxed accessories
    const lowerShelfGeo = new THREE.PlaneGeometry(deskW - 0.14, deskD - 0.14);
    lowerShelfGeo.rotateX(-Math.PI / 2);
    const lowerShelf = new THREE.Mesh(lowerShelfGeo, innerShelfBoardMat);
    lowerShelf.position.set(0, lowerShelfY, deskZ);
    group.add(lowerShelf);

    // Lower shelf stock (stacked boxed Dell/HP chargers, SSD/RAM packs, coiled cables & folded laptops)
    for (let i = -2; i <= 2; i++) {
      const bx = i * 0.92;
      if (i % 2 === 0) {
        const cBox = new THREE.Mesh(chargerRetailGeo, chargerBoxMat);
        cBox.position.set(bx - 0.18, lowerShelfY + 0.048, deskZ + 0.22);
        const cBox2 = new THREE.Mesh(chargerRetailGeo, chargerBoxMat);
        cBox2.position.set(bx - 0.16, lowerShelfY + 0.144, deskZ + 0.2);
        cBox2.rotation.y = 0.06;
        const rBox = new THREE.Mesh(ssdRetailGeo, ramBoxMat);
        rBox.position.set(bx + 0.22, lowerShelfY + 0.022, deskZ + 0.28);
        group.add(cBox, cBox2, rBox);
      } else {
        addFoldedLaptop(group, bx, lowerShelfY, deskZ + 0.18, 0.03 * i, i < 0);
        addFoldedLaptop(group, bx, lowerShelfY + 0.044, deskZ + 0.18, -0.02 * i, i > 0);
      }
      addCoiledHdmi(group, bx + 0.1, lowerShelfY, deskZ - 0.42, 0.2 * i);
    }

    // 4) Interior Under-Rail LED Strip Light illuminating the counter merchandise
    const ledStripGeo = new THREE.BoxGeometry(deskW - 0.22, 0.016, 0.022);
    const ledStrip = new THREE.Mesh(ledStripGeo, counterLedMat);
    ledStrip.position.set(0, topY - 0.052, deskZ + deskD / 2 - 0.07);
    group.add(ledStrip);

    const counterInnerLight = new THREE.PointLight(
      isBronzeCbd ? 0xeef6ff : 0xfffaf0,
      1.15,
      4.2
    );
    counterInnerLight.position.set(0, topY - 0.14, deskZ + 0.25);
    group.add(counterInnerLight);

    // 5) Crystal-Clear Tempered Plate Glass Top + Green Beveled Glass Edge + Front/Side Glass Panes
    const glassTopGeo = new THREE.BoxGeometry(deskW - 0.04, 0.016, deskD - 0.04);
    const glassTopMesh = new THREE.Mesh(glassTopGeo, counterGlassTopMat);
    glassTopMesh.position.set(0, topY - 0.008, deskZ);
    glassTopMesh.renderOrder = 4;
    group.add(glassTopMesh);

    const glassEdgeFrontGeo = new THREE.BoxGeometry(deskW - 0.04, 0.018, 0.012);
    const glassEdgeFront = new THREE.Mesh(glassEdgeFrontGeo, glassEdgeMat);
    glassEdgeFront.position.set(0, topY - 0.009, deskZ + deskD / 2 - 0.02);
    group.add(glassEdgeFront);

    const glassFrontGeo = new THREE.PlaneGeometry(deskW - 0.1, showcaseH - 0.08);
    const glassFront = new THREE.Mesh(glassFrontGeo, counterGlassSideMat);
    glassFront.position.set(0, showcaseBottomY + showcaseH / 2, deskZ + deskD / 2 - 0.024);
    glassFront.renderOrder = 4;
    const glassBack = new THREE.Mesh(glassFrontGeo, counterGlassSideMat);
    glassBack.rotation.y = Math.PI;
    glassBack.position.set(0, showcaseBottomY + showcaseH / 2, deskZ - deskD / 2 + 0.024);
    glassBack.renderOrder = 4;

    const glassSideGeo = new THREE.PlaneGeometry(deskD - 0.1, showcaseH - 0.08);
    const glassLeft = new THREE.Mesh(glassSideGeo, counterGlassSideMat);
    glassLeft.rotation.y = -Math.PI / 2;
    glassLeft.position.set(-deskW / 2 + 0.024, showcaseBottomY + showcaseH / 2, deskZ);
    glassLeft.renderOrder = 4;
    const glassRight = new THREE.Mesh(glassSideGeo, counterGlassSideMat);
    glassRight.rotation.y = Math.PI / 2;
    glassRight.position.set(deskW / 2 - 0.024, showcaseBottomY + showcaseH / 2, deskZ);
    glassRight.renderOrder = 4;
    group.add(glassFront, glassBack, glassLeft, glassRight);

    // Subtle boxed charger & RAM pack placed at the far counter corner (well clear of the hero laptop)
    const sideBoxX = isBronzeCbd ? -2.06 : 2.04;
    const topChargerBox = new THREE.Mesh(chargerRetailGeo, chargerBoxMat);
    topChargerBox.position.set(sideBoxX, topY + 0.048, deskZ - 0.36);
    topChargerBox.rotation.y = isBronzeCbd ? 0.18 : -0.22;
    const topRamPack = new THREE.Mesh(ssdRetailGeo, ramBoxMat);
    topRamPack.position.set(sideBoxX, topY + 0.022, deskZ + 0.12);
    topRamPack.rotation.y = isBronzeCbd ? -0.14 : 0.15;
    group.add(topChargerBox, topRamPack);

    disposables.push(
      frameMat,
      baseCabinetMat,
      plinthMat,
      counterGlassTopMat,
      counterGlassSideMat,
      glassEdgeMat,
      innerShelfStockMat,
      innerShelfBoardMat,
      counterLedMat,
      plinthGeo,
      baseCabGeo,
      postGeo,
      railXGeo,
      railZGeo,
      midRailXGeo,
      upperShelfBoardGeo,
      stockMatPlaneGeo,
      lowerShelfGeo,
      ledStripGeo,
      glassTopGeo,
      glassEdgeFrontGeo,
      glassFrontGeo,
      glassSideGeo
    );
  } else {
    // -----------------------------------------------------------------------
    // ENVIRONMENT 3 ('kampala-plaza'): MODERN UGANDAN VARNISHED MAHOGANY &
    // RECESSED GLASS-WINDOW RECEPTION DESK (Ntinda / Acacia Plaza style)
    // Solid glossy varnished East African mahogany cabinet wings + built-in
    // recessed center glass display bay with warm LEDs holding real chargers,
    // HDMI cables, DDR5 RAM packs, NVMe SSDs, mice & folded ultrabooks!
    // -----------------------------------------------------------------------
    const mahoganyMat = new THREE.MeshPhysicalMaterial({
      map: realPhotos.mahoganyWoodTex,
      roughnessMap: varnishRoughMap,
      color: new THREE.Color('#e8cbb8'),
      roughness: 0.21,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.055,
      envMapIntensity: 1.32,
    });

    const mahoganyDarkMat = new THREE.MeshPhysicalMaterial({
      map: realPhotos.mahoganyWoodTex,
      roughnessMap: varnishRoughMap,
      color: new THREE.Color('#9c7056'),
      roughness: 0.28,
      metalness: 0.03,
      clearcoat: 0.82,
    });

    const champagneTrimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8a96e'),
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.25,
    });

    const plazaGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#edf7f6'),
      roughness: 0.03,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.22,
      envMapIntensity: 1.9,
      depthWrite: false,
    });

    const creamPadMat = new THREE.MeshStandardMaterial({
      map: realPhotos.glassCounterStockTex,
      color: new THREE.Color('#fff6ea'),
      roughness: 0.58,
      metalness: 0.02,
    });

    const warmLedMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fff5e0'),
      emissive: new THREE.Color('#ffdfb0'),
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    const darkMatPadMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1d2026'),
      roughness: 0.72,
      metalness: 0.06,
    });

    const posScreenMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0f172a'),
      emissive: new THREE.Color('#22c55e'),
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });

    const counterH = topY - floorY; // 1.525m
    const bayW = 3.24;
    const bayH = 0.44;
    const bayFloorY = topY - bayH; // -0.865
    const wingW = (deskW - bayW) / 2; // 0.98m each side

    // Left & Right solid varnished mahogany reception desk wings
    const wingGeo = new THREE.BoxGeometry(wingW, counterH, deskD);
    const leftWing = new THREE.Mesh(wingGeo, mahoganyMat);
    leftWing.position.set(-deskW / 2 + wingW / 2, floorY + counterH / 2, deskZ);
    leftWing.receiveShadow = true;
    const rightWing = new THREE.Mesh(wingGeo, mahoganyMat);
    rightWing.position.set(deskW / 2 - wingW / 2, floorY + counterH / 2, deskZ);
    rightWing.receiveShadow = true;
    group.add(leftWing, rightWing);

    // Lower solid mahogany center base below the recessed glass showcase bay
    const centerBaseH = bayFloorY - floorY;
    const centerBaseGeo = new THREE.BoxGeometry(bayW + 0.04, centerBaseH, deskD);
    const centerBase = new THREE.Mesh(centerBaseGeo, mahoganyMat);
    centerBase.position.set(0, floorY + centerBaseH / 2, deskZ);
    centerBase.receiveShadow = true;
    group.add(centerBase);

    // Back mahogany panel behind the recessed glass bay
    const bayBackGeo = new THREE.BoxGeometry(bayW + 0.04, bayH, 0.24);
    const bayBack = new THREE.Mesh(bayBackGeo, mahoganyDarkMat);
    bayBack.position.set(0, bayFloorY + bayH / 2, deskZ - deskD / 2 + 0.12);
    group.add(bayBack);

    // Decorative vertical wood slat ribs on the front mahogany wings & brass kick-trim
    const slatGeo = new THREE.BoxGeometry(0.04, counterH - 0.16, 0.032);
    [-1, 1].forEach((side) => {
      const startX = side < 0 ? -deskW / 2 + 0.14 : bayW / 2 + 0.14;
      for (let s = 0; s < 6; s++) {
        const slat = new THREE.Mesh(slatGeo, mahoganyDarkMat);
        slat.position.set(startX + s * 0.13, floorY + counterH / 2 + 0.02, deskZ + deskD / 2 + 0.012);
        group.add(slat);
      }
    });

    const brassPlinthGeo = new THREE.BoxGeometry(deskW + 0.02, 0.07, deskD + 0.02);
    const brassPlinth = new THREE.Mesh(brassPlinthGeo, champagneTrimMat);
    brassPlinth.position.set(0, floorY + 0.035, deskZ);
    group.add(brassPlinth);

    // Champagne-gold aluminum trim framing the recessed glass display window
    const bayRimXGeo = new THREE.BoxGeometry(bayW + 0.04, 0.026, 0.03);
    const bayRimZGeo = new THREE.BoxGeometry(0.03, 0.026, deskD - 0.24);
    const rimFrontTop = new THREE.Mesh(bayRimXGeo, champagneTrimMat);
    rimFrontTop.position.set(0, topY - 0.013, deskZ + deskD / 2 - 0.015);
    const rimFrontBot = new THREE.Mesh(bayRimXGeo, champagneTrimMat);
    rimFrontBot.position.set(0, bayFloorY + 0.013, deskZ + deskD / 2 - 0.015);
    const rimLeft = new THREE.Mesh(bayRimZGeo, champagneTrimMat);
    rimLeft.position.set(-bayW / 2, topY - 0.013, deskZ + 0.12);
    const rimRight = new THREE.Mesh(bayRimZGeo, champagneTrimMat);
    rimRight.position.set(bayW / 2, topY - 0.013, deskZ + 0.12);
    group.add(rimFrontTop, rimFrontBot, rimLeft, rimRight);

    // Recessed glass showcase bay interior pad + real 3D Ugandan plaza accessories
    const bayPadGeo = new THREE.PlaneGeometry(bayW - 0.08, deskD - 0.34);
    bayPadGeo.rotateX(-Math.PI / 2);
    const bayPad = new THREE.Mesh(bayPadGeo, creamPadMat);
    bayPad.position.set(0, bayFloorY + 0.004, deskZ + 0.1);
    group.add(bayPad);

    populateGlassShelfMerchandise(group, bayFloorY + 0.006, bayW / 2 - 0.1, deskZ + 0.1, false);

    // Warm 3200K LED strip inside the mahogany glass showcase bay
    const warmLedGeo = new THREE.BoxGeometry(bayW - 0.12, 0.015, 0.02);
    const warmLed = new THREE.Mesh(warmLedGeo, warmLedMat);
    warmLed.position.set(0, topY - 0.042, deskZ + deskD / 2 - 0.055);
    group.add(warmLed);

    const plazaBayLight = new THREE.PointLight(0xffe7c2, 1.15, 3.8);
    plazaBayLight.position.set(0, topY - 0.12, deskZ + 0.22);
    group.add(plazaBayLight);

    // Flush tempered glass top & front viewing window over the recessed bay
    const plazaTopGlassGeo = new THREE.BoxGeometry(bayW, 0.016, deskD - 0.24);
    const plazaTopGlass = new THREE.Mesh(plazaTopGlassGeo, plazaGlassMat);
    plazaTopGlass.position.set(0, topY - 0.008, deskZ + 0.12);
    plazaTopGlass.renderOrder = 4;

    const plazaFrontGlassGeo = new THREE.PlaneGeometry(bayW, bayH - 0.04);
    const plazaFrontGlass = new THREE.Mesh(plazaFrontGlassGeo, plazaGlassMat);
    plazaFrontGlass.position.set(0, bayFloorY + bayH / 2, deskZ + deskD / 2 - 0.008);
    plazaFrontGlass.renderOrder = 4;
    group.add(plazaTopGlass, plazaFrontGlass);

    // Authentic Ntinda Plaza reception details on right mahogany wing (far clear of hero laptop)
    const deskPadGeo = new THREE.BoxGeometry(0.68, 0.012, 0.82);
    const deskPad = new THREE.Mesh(deskPadGeo, darkMatPadMat);
    deskPad.position.set(2.08, topY + 0.006, deskZ + 0.18);
    group.add(deskPad);

    const posBodyGeo = new THREE.BoxGeometry(0.16, 0.065, 0.24);
    const posBody = new THREE.Mesh(posBodyGeo, accessoryBlackMat);
    posBody.position.set(2.04, topY + 0.044, deskZ + 0.34);
    posBody.rotation.x = 0.22;
    posBody.rotation.y = -0.25;
    const posScreenGeo = new THREE.PlaneGeometry(0.11, 0.085);
    posScreenGeo.rotateX(-Math.PI / 2 + 0.22);
    const posScreen = new THREE.Mesh(posScreenGeo, posScreenMat);
    posScreen.position.set(2.035, topY + 0.082, deskZ + 0.31);
    posScreen.rotation.y = -0.25;
    group.add(posBody, posScreen);

    // Boxed USB-C hub & wireless mouse neatly displayed on the left mahogany wing
    const leftWingHub = new THREE.Mesh(ssdRetailGeo, hubBoxMat);
    leftWingHub.position.set(-2.08, topY + 0.022, deskZ - 0.26);
    leftWingHub.rotation.y = 0.22;
    addWirelessMouse(group, -2.05, topY, deskZ + 0.22, 0.35, false);
    group.add(leftWingHub);

    disposables.push(
      mahoganyMat,
      mahoganyDarkMat,
      champagneTrimMat,
      plazaGlassMat,
      creamPadMat,
      warmLedMat,
      darkMatPadMat,
      posScreenMat,
      wingGeo,
      centerBaseGeo,
      bayBackGeo,
      slatGeo,
      brassPlinthGeo,
      bayRimXGeo,
      bayRimZGeo,
      bayPadGeo,
      warmLedGeo,
      plazaTopGlassGeo,
      plazaFrontGlassGeo,
      deskPadGeo,
      posBodyGeo,
      posScreenGeo
    );
  }

  // Contact shadow on floor beneath every counter desk + subtle screen bounce glow
  const floorShadowGeo = new THREE.PlaneGeometry(deskW + 1.1, deskD + 1.1);
  const floorShadowMat = new THREE.MeshBasicMaterial({
    map: floorShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const floorShadow = new THREE.Mesh(floorShadowGeo, floorShadowMat);
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.set(0, floorY + 0.008, deskZ);
  group.add(floorShadow);

  const bounceGeo = new THREE.PlaneGeometry(2.2, 1.25);
  const bounceMat = new THREE.MeshBasicMaterial({
    map: bounceTex,
    transparent: true,
    opacity: envId === 'kampala-arcade' || envId === 'kampala-road' ? 0.16 : 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const bounceMesh = new THREE.Mesh(bounceGeo, bounceMat);
  bounceMesh.rotation.x = -Math.PI / 2;
  bounceMesh.position.set(0.05, topY + 0.0025, 0.68);
  group.add(bounceMesh);

  disposables.push(floorShadowGeo, floorShadowMat, bounceGeo, bounceMat);

  // =========================================================================
  // 3. CALIBRATED NATURAL DAYLIGHT & SPECULAR COUNTER HIGHLIGHTS
  // =========================================================================
  const tableKeyLight = new THREE.PointLight(
    isKampalaEnv ? 0xfff8ec : 0xfff4e2,
    isKampalaEnv ? 1.48 : 1.35,
    15
  );
  tableKeyLight.position.set(-1.35, 2.55, 1.95);
  group.add(tableKeyLight);

  const storefrontFill = new THREE.PointLight(0xf2f7ff, isKampalaEnv ? 0.92 : 0.78, 15);
  storefrontFill.position.set(2.4, 2.0, 4.1);
  group.add(storefrontFill);

  return { group, disposables };
}

// ============================================================================
// REAL-LIFE UGANDAN CAR BOND & SHOWROOM ENVIRONMENTS (PAGE 1 OF CAR SHOWROOMS)
// ============================================================================
export type CarShopEnvironmentId =
  | 'kampala-bond'
  | 'jinja-road-canopy'
  | 'kololo-showroom'
  | 'entebbe-road-lot';

export interface CarShopEnvironmentOption {
  id: CarShopEnvironmentId;
  label: string;
  subtitle: string;
  thumbnailUrl: string;
}

export const CAR_SHOP_ENVIRONMENTS: CarShopEnvironmentOption[] = [
  {
    id: 'kampala-bond',
    label: 'Nakawa Bond',
    subtitle: 'Cabro Yard • Kampala',
    thumbnailUrl: ugandaNakawaCarBondImg,
  },
  {
    id: 'jinja-road-canopy',
    label: 'Jinja Rd Bond',
    subtitle: 'Shade Canopy • Bugolobi',
    thumbnailUrl: ugandaJinjaRoadCoveredBondImg,
  },
  {
    id: 'kololo-showroom',
    label: 'Kololo Gallery',
    subtitle: 'Indoor Tiles • Luxury',
    thumbnailUrl: ugandaKololoCarShowroomImg,
  },
  {
    id: 'entebbe-road-lot',
    label: 'Entebbe Road',
    subtitle: 'Gravel Lot • Lubowa',
    thumbnailUrl: ugandaEntebbeRoadCarBondImg,
  },
];

interface CachedCarBondTextures {
  panoramaTex: THREE.CanvasTexture;
  groundColorTex: THREE.CanvasTexture;
  groundBumpTex: THREE.CanvasTexture;
  groundRoughTex: THREE.CanvasTexture;
}

let cachedKampalaSkyTex: THREE.CanvasTexture | null = null;
let cachedGroundRadialAlphaTex: THREE.CanvasTexture | null = null;
const cachedCarBondEnvTextures = new Map<CarShopEnvironmentId, CachedCarBondTextures>();
const carBondEnvReadyCallbacks = new Map<CarShopEnvironmentId, Set<() => void>>();

function getKampalaSkyDomeTexture(): THREE.CanvasTexture {
  if (cachedKampalaSkyTex) return cachedKampalaSkyTex;
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // Natural equatorial Kampala daytime sky with soft warm horizon haze
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#6a9fd6');
  grad.addColorStop(0.32, '#92bce4');
  grad.addColorStop(0.64, '#c7def2');
  grad.addColorStop(0.86, '#e5edf4');
  grad.addColorStop(1.0, '#efeae2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 34; i++) {
    const cx = rand() * W;
    const cy = H * (0.24 + rand() * 0.48);
    const rx = 32 + rand() * 88;
    const ry = 10 + rand() * 26;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255, 254, 251, 0.54)');
    cg.addColorStop(0.55, 'rgba(247, 250, 255, 0.22)');
    cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedKampalaSkyTex = tex;
  return tex;
}

/**
 * Smooth cosine radial alpha mask that keeps our 3D textured ground 100% opaque
 * around and under the car, then invisibly feathers it into the real environment
 * photograph's own ground toward the outer horizon (zero hard seam or circular edge).
 */
function getGroundRadialAlphaTexture(): THREE.CanvasTexture {
  if (cachedGroundRadialAlphaTex) return cachedGroundRadialAlphaTex;
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const half = S / 2;

  const grad = ctx.createRadialGradient(half, half, S * 0.24, half, half, S * 0.495);
  grad.addColorStop(0.0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.56, 'rgba(255,255,255,1)');
  grad.addColorStop(0.74, 'rgba(228,228,228,1)');
  grad.addColorStop(0.87, 'rgba(118,118,118,1)');
  grad.addColorStop(0.95, 'rgba(28,28,28,1)');
  grad.addColorStop(1.0, 'rgba(0,0,0,1)');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  cachedGroundRadialAlphaTex = tex;
  return tex;
}

interface EnvGroundPalette {
  baseHex: string;
  dustHex: string;
  tintOverlay: string;
  tintAlpha: number;
  skyTopFadeHex: string;
  repeatCount: number;
}

function getEnvGroundPalette(envId: CarShopEnvironmentId): EnvGroundPalette {
  if (envId === 'jinja-road-canopy') {
    // Matches warm shade-cast interlocking terracotta-dust pavers in Jinja Rd Bond photo
    return {
      baseHex: '#9d7d63',
      dustHex: '#7d5c42',
      tintOverlay: 'rgba(154, 114, 80, 0.34)',
      tintAlpha: 0.34,
      skyTopFadeHex: '#dce5ef',
      repeatCount: 6,
    };
  }
  if (envId === 'entebbe-road-lot') {
    // Matches Kampala crushed stone & warm red-ochre Entebbe murram compound
    return {
      baseHex: '#a98261',
      dustHex: '#9c5a32',
      tintOverlay: 'rgba(164, 108, 66, 0.28)',
      tintAlpha: 0.28,
      skyTopFadeHex: '#dce6f0',
      repeatCount: 5,
    };
  }
  if (envId === 'kololo-showroom') {
    // Matches Spear Motors Kololo large-format polished cool-grey porcelain tiles
    return {
      baseHex: '#c9cfd6',
      dustHex: '#9aa3ae',
      tintOverlay: 'rgba(204, 212, 222, 0.14)',
      tintAlpha: 0.14,
      skyTopFadeHex: '#e7eaee',
      repeatCount: 5,
    };
  }
  // Nakawa Bond: warm sunlit interlocking cabro pavers dusted with Kampala red-brown laterite
  return {
    baseHex: '#b89070',
    dustHex: '#9f522c',
    tintOverlay: 'rgba(176, 112, 68, 0.36)',
    tintAlpha: 0.36,
    skyTopFadeHex: '#d8e6f3',
    repeatCount: 6,
  };
}

function drawKololoPorcelainFloor(
  colorCtx: CanvasRenderingContext2D,
  bumpCtx: CanvasRenderingContext2D,
  roughCtx: CanvasRenderingContext2D,
  S: number
) {
  // Large-format 80x80cm polished cool-grey Kololo dealership porcelain tiles
  colorCtx.fillStyle = '#c9cfd6';
  colorCtx.fillRect(0, 0, S, S);
  bumpCtx.fillStyle = '#d4d4d4';
  bumpCtx.fillRect(0, 0, S, S);
  roughCtx.fillStyle = '#242424';
  roughCtx.fillRect(0, 0, S, S);

  const tiles = 6;
  const step = S / tiles;
  let seed = 4109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const x = col * step;
      const y = row * step;
      const tone = 198 + Math.round((rand() - 0.5) * 14);
      const r = tone - 2;
      const g = tone + 1;
      const b = tone + 6;
      colorCtx.fillStyle = `rgb(${r},${g},${b})`;
      colorCtx.fillRect(x + 1.5, y + 1.5, step - 3, step - 3);

      // Subtle natural porcelain stone clouding inside each tile
      for (let v = 0; v < 5; v++) {
        const vx = x + rand() * step;
        const vy = y + rand() * step;
        const vr = 22 + rand() * 54;
        const vg = colorCtx.createRadialGradient(vx, vy, 2, vx, vy, vr);
        vg.addColorStop(0, rand() > 0.5 ? 'rgba(235,240,246,0.16)' : 'rgba(155,164,175,0.14)');
        vg.addColorStop(1, 'rgba(200,206,214,0)');
        colorCtx.fillStyle = vg;
        colorCtx.fillRect(x + 1.5, y + 1.5, step - 3, step - 3);
      }

      // Per-tile slight polish sheen variation
      const roughVal = 26 + Math.round(rand() * 14);
      roughCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      roughCtx.fillRect(x + 1.5, y + 1.5, step - 3, step - 3);
    }
  }

  // Hairline architectural tile grout lines
  colorCtx.strokeStyle = 'rgba(132, 140, 150, 0.55)';
  colorCtx.lineWidth = 2.2;
  bumpCtx.strokeStyle = '#626262';
  bumpCtx.lineWidth = 2.6;
  roughCtx.strokeStyle = '#b0b0b0';
  roughCtx.lineWidth = 2.6;

  for (let i = 0; i <= tiles; i++) {
    const pos = i * step;
    colorCtx.beginPath();
    colorCtx.moveTo(pos, 0);
    colorCtx.lineTo(pos, S);
    colorCtx.moveTo(0, pos);
    colorCtx.lineTo(S, pos);
    colorCtx.stroke();

    bumpCtx.beginPath();
    bumpCtx.moveTo(pos, 0);
    bumpCtx.lineTo(pos, S);
    bumpCtx.moveTo(0, pos);
    bumpCtx.lineTo(S, pos);
    bumpCtx.stroke();

    roughCtx.beginPath();
    roughCtx.moveTo(pos, 0);
    roughCtx.lineTo(pos, S);
    roughCtx.moveTo(0, pos);
    roughCtx.lineTo(S, pos);
    roughCtx.stroke();
  }
}

/**
 * Generates seamless color-graded ground & 360° cyclorama textures that sample the
 * real Ugandan bond / Kololo showroom photo's actual ground strip so the car sits on
 * the EXACT SAME unbroken ground as the entire environment — zero seam, zero CGI look.
 */
function getRealCarBondPhotoTextures(
  envId: CarShopEnvironmentId,
  maxAnisotropy: number,
  onReady?: () => void
): CachedCarBondTextures {
  if (onReady) {
    let set = carBondEnvReadyCallbacks.get(envId);
    if (!set) {
      set = new Set();
      carBondEnvReadyCallbacks.set(envId, set);
    }
    set.add(onReady);
  }

  const existing = cachedCarBondEnvTextures.get(envId);
  if (existing) return existing;

  const palette = getEnvGroundPalette(envId);
  const isIndoor = envId === 'kololo-showroom';
  const isGravelLot = envId === 'entebbe-road-lot';

  // 1. Seamless Mirrored 360° Cyclorama Panorama Canvas (2048 x 768)
  const panoCanvas = document.createElement('canvas');
  panoCanvas.width = 2048;
  panoCanvas.height = 768;
  const panoCtx = panoCanvas.getContext('2d')!;
  const initGrad = panoCtx.createLinearGradient(0, 0, 0, 768);
  initGrad.addColorStop(0.0, palette.skyTopFadeHex);
  initGrad.addColorStop(0.56, '#d9d3c9');
  initGrad.addColorStop(1.0, palette.baseHex);
  panoCtx.fillStyle = initGrad;
  panoCtx.fillRect(0, 0, 2048, 768);

  const panoramaTex = new THREE.CanvasTexture(panoCanvas);
  panoramaTex.colorSpace = THREE.SRGBColorSpace;
  panoramaTex.anisotropy = maxAnisotropy;
  panoramaTex.wrapS = THREE.RepeatWrapping;
  panoramaTex.wrapT = THREE.ClampToEdgeWrapping;
  panoramaTex.minFilter = THREE.LinearMipmapLinearFilter;
  panoramaTex.magFilter = THREE.LinearFilter;

  // 2. Shared Ground PBR Maps (1024 x 1024): Albedo, Micro-Bump & Roughness
  const GS = 1024;
  const gColorCanvas = document.createElement('canvas');
  gColorCanvas.width = GS;
  gColorCanvas.height = GS;
  const gColorCtx = gColorCanvas.getContext('2d')!;

  const gBumpCanvas = document.createElement('canvas');
  gBumpCanvas.width = GS;
  gBumpCanvas.height = GS;
  const gBumpCtx = gBumpCanvas.getContext('2d')!;

  const gRoughCanvas = document.createElement('canvas');
  gRoughCanvas.width = GS;
  gRoughCanvas.height = GS;
  const gRoughCtx = gRoughCanvas.getContext('2d')!;

  if (isIndoor) {
    drawKololoPorcelainFloor(gColorCtx, gBumpCtx, gRoughCtx, GS);
  } else {
    gColorCtx.fillStyle = palette.baseHex;
    gColorCtx.fillRect(0, 0, GS, GS);
    gBumpCtx.fillStyle = '#808080';
    gBumpCtx.fillRect(0, 0, GS, GS);
    gRoughCtx.fillStyle = isGravelLot ? '#e2e2e2' : '#c6c6c6';
    gRoughCtx.fillRect(0, 0, GS, GS);
  }

  const groundColorTex = new THREE.CanvasTexture(gColorCanvas);
  groundColorTex.colorSpace = THREE.SRGBColorSpace;
  groundColorTex.anisotropy = maxAnisotropy;
  groundColorTex.minFilter = THREE.LinearMipmapLinearFilter;
  groundColorTex.magFilter = THREE.LinearFilter;

  const groundBumpTex = new THREE.CanvasTexture(gBumpCanvas);
  groundBumpTex.anisotropy = maxAnisotropy;
  groundBumpTex.minFilter = THREE.LinearMipmapLinearFilter;
  groundBumpTex.magFilter = THREE.LinearFilter;

  const groundRoughTex = new THREE.CanvasTexture(gRoughCanvas);
  groundRoughTex.anisotropy = maxAnisotropy;
  groundRoughTex.minFilter = THREE.LinearMipmapLinearFilter;
  groundRoughTex.magFilter = THREE.LinearFilter;

  const notifyReady = () => {
    const callbacks = carBondEnvReadyCallbacks.get(envId);
    if (callbacks) {
      callbacks.forEach((cb) => cb());
    }
  };

  // Load real environment photo & compose a zero-seam mirrored 360° cyclorama
  // whose bottom 22% stretches smoothly along the ground bowl, matching the ground tone!
  const panoUrl =
    envId === 'jinja-road-canopy'
      ? ugandaJinjaRoadCoveredBondImg
      : envId === 'kololo-showroom'
      ? ugandaKololoCarShowroomImg
      : envId === 'entebbe-road-lot'
      ? ugandaEntebbeRoadCarBondImg
      : ugandaNakawaCarBondImg;

  let sampledGroundRgb: [number, number, number] | null = null;
  let loadedGroundImg: HTMLImageElement | null = null;

  const composeMatchedGround = () => {
    if (isIndoor) {
      // Gently tint Kololo porcelain floor to match actual foreground tile brightness
      drawKololoPorcelainFloor(gColorCtx, gBumpCtx, gRoughCtx, GS);
      if (sampledGroundRgb) {
        const [sr, sg, sb] = sampledGroundRgb;
        gColorCtx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, 0.18)`;
        gColorCtx.fillRect(0, 0, GS, GS);
      }
      groundColorTex.needsUpdate = true;
      groundBumpTex.needsUpdate = true;
      groundRoughTex.needsUpdate = true;
      notifyReady();
      return;
    }

    if (!loadedGroundImg) return;
    // Tile the real Ugandan cabro / gravel photo seamlessly across the 1024px ground canvas
    // using mirrored flips so there is ZERO tile edge, then add organic Kampala dust & tyre wear!
    const reps = palette.repeatCount;
    const tileW = GS / reps;
    const tileH = GS / reps;
    for (let ry = 0; ry < reps; ry++) {
      for (let rx = 0; rx < reps; rx++) {
        gColorCtx.save();
        gColorCtx.translate(rx * tileW + (rx % 2 === 1 ? tileW : 0), ry * tileH + (ry % 2 === 1 ? tileH : 0));
        gColorCtx.scale(rx % 2 === 1 ? -1 : 1, ry % 2 === 1 ? -1 : 1);
        gColorCtx.drawImage(loadedGroundImg, 0, 0, tileW, tileH);
        gColorCtx.restore();
      }
    }

    // Extract grayscale luminance from the real photo for authentic PBR bump & roughness relief
    const rawPixels = gColorCtx.getImageData(0, 0, GS, GS);
    const bumpImgData = gBumpCtx.createImageData(GS, GS);
    const roughImgData = gRoughCtx.createImageData(GS, GS);
    const d = rawPixels.data;
    const bd = bumpImgData.data;
    const rd = roughImgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
      // Crevices/joints are darker -> lower bump, higher matte roughness
      const bump = Math.min(255, Math.max(0, Math.round((lum - 120) * 1.45 + 128)));
      const rough = isGravelLot
        ? Math.min(250, Math.max(190, 248 - Math.round(lum * 0.2)))
        : Math.min(242, Math.max(158, 232 - Math.round(lum * 0.26)));
      bd[i] = bd[i + 1] = bd[i + 2] = bump;
      bd[i + 3] = 255;
      rd[i] = rd[i + 1] = rd[i + 2] = rough;
      rd[i + 3] = 255;
    }
    gBumpCtx.putImageData(bumpImgData, 0, 0);
    gRoughCtx.putImageData(roughImgData, 0, 0);

    // Color-grade the tiled ground photo to match the EXACT sampled foreground ground color
    // of the real Ugandan car bond photograph!
    if (sampledGroundRgb) {
      const [sr, sg, sb] = sampledGroundRgb;
      gColorCtx.save();
      gColorCtx.globalCompositeOperation = 'color';
      gColorCtx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, 0.62)`;
      gColorCtx.fillRect(0, 0, GS, GS);
      gColorCtx.globalCompositeOperation = 'multiply';
      const multR = Math.min(255, Math.round(sr * 1.24));
      const multG = Math.min(255, Math.round(sg * 1.24));
      const multB = Math.min(255, Math.round(sb * 1.24));
      gColorCtx.fillStyle = `rgba(${multR}, ${multG}, ${multB}, 0.42)`;
      gColorCtx.fillRect(0, 0, GS, GS);
      gColorCtx.restore();
    } else {
      gColorCtx.fillStyle = palette.tintOverlay;
      gColorCtx.fillRect(0, 0, GS, GS);
    }

    // Break up any residual tiling with organic Kampala red-ochre dust drifts & subtle tyre paths
    let seed = envId === 'kampala-bond' ? 1337 : envId === 'jinja-road-canopy' ? 2741 : 4099;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const patchCount = envId === 'kampala-bond' ? 28 : envId === 'entebbe-road-lot' ? 32 : 18;
    for (let i = 0; i < patchCount; i++) {
      const px = rand() * GS;
      const py = rand() * GS;
      const pr = 55 + rand() * 145;
      const grad = gColorCtx.createRadialGradient(px, py, 8, px, py, pr);
      const isDust = rand() > 0.38;
      const col = isDust
        ? envId === 'jinja-road-canopy'
          ? 'rgba(130, 92, 62, 0.20)'
          : 'rgba(156, 86, 46, 0.24)'
        : 'rgba(65, 56, 48, 0.14)';
      grad.addColorStop(0, col);
      grad.addColorStop(0.6, col.replace(/0\.\d+\)/, '0.07)'));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      gColorCtx.fillStyle = grad;
      gColorCtx.beginPath();
      gColorCtx.arc(px, py, pr, 0, Math.PI * 2);
      gColorCtx.fill();
    }

    // Subtle organic tyre-track dusting where cars drive through the bond aisle
    gColorCtx.save();
    gColorCtx.strokeStyle =
      envId === 'jinja-road-canopy' ? 'rgba(72, 56, 42, 0.08)' : 'rgba(92, 54, 32, 0.10)';
    gColorCtx.lineWidth = 42;
    gColorCtx.filter = 'blur(14px)';
    gColorCtx.beginPath();
    gColorCtx.moveTo(0, GS * 0.42);
    gColorCtx.bezierCurveTo(GS * 0.35, GS * 0.45, GS * 0.65, GS * 0.39, GS, GS * 0.43);
    gColorCtx.moveTo(0, GS * 0.58);
    gColorCtx.bezierCurveTo(GS * 0.35, GS * 0.61, GS * 0.65, GS * 0.55, GS, GS * 0.59);
    gColorCtx.stroke();
    gColorCtx.restore();

    groundColorTex.needsUpdate = true;
    groundBumpTex.needsUpdate = true;
    groundRoughTex.needsUpdate = true;
    notifyReady();
  };

  const panoImg = new Image();
  panoImg.crossOrigin = 'anonymous';
  panoImg.onload = () => {
    // 1. Sample average RGB from the real photo's bottom 14% ground strip!
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 64;
    sampleCanvas.height = 16;
    const sCtx = sampleCanvas.getContext('2d')!;
    sCtx.drawImage(
      panoImg,
      0,
      Math.floor(panoImg.height * 0.84),
      panoImg.width,
      Math.max(8, Math.floor(panoImg.height * 0.15)),
      0,
      0,
      64,
      16
    );
    const sData = sCtx.getImageData(0, 0, 64, 16).data;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    const count = sData.length / 4;
    for (let i = 0; i < sData.length; i += 4) {
      rSum += sData[i];
      gSum += sData[i + 1];
      bSum += sData[i + 2];
    }
    sampledGroundRgb = [
      Math.round(rSum / count),
      Math.round(gSum / count),
      Math.round(bSum / count),
    ];

    // 2. Paint seamless mirrored 360° panorama onto panoCanvas (2 mirrored panels = 0 vertical seams!)
    //    Bottom 18% smoothly stretches the photo's real ground strip onto the horizontal bowl floor!
    const W = panoCanvas.width;
    const H = panoCanvas.height;
    const panelW = W / 2;
    const sceneTopY = Math.round(H * 0.04);
    const sceneH = Math.round(H * 0.8);
    const groundSkirtY = sceneTopY + sceneH;
    const groundSkirtH = H - groundSkirtY;

    panoCtx.clearRect(0, 0, W, H);
    panoCtx.fillStyle = palette.skyTopFadeHex;
    panoCtx.fillRect(0, 0, W, H);

    // Draw 2 mirrored horizontally-continuous slices so 0° and 360° join with zero seam
    for (let i = 0; i < 2; i++) {
      panoCtx.save();
      if (i === 1) {
        panoCtx.translate(W, 0);
        panoCtx.scale(-1, 1);
      }
      panoCtx.drawImage(panoImg, 0, 0, panoImg.width, panoImg.height, 0, sceneTopY, panelW, sceneH);
      // Extend the bottom ground strip naturally downward across the curved bowl base
      const srcGroundY = Math.floor(panoImg.height * 0.82);
      const srcGroundH = Math.max(8, panoImg.height - srcGroundY);
      panoCtx.drawImage(
        panoImg,
        0,
        srcGroundY,
        panoImg.width,
        srcGroundH,
        0,
        groundSkirtY - 2,
        panelW,
        groundSkirtH + 4
      );
      panoCtx.restore();
    }

    // Soft top atmospheric blend into the Kampala sky dome / Kololo gallery ceiling
    const topFade = panoCtx.createLinearGradient(0, 0, 0, H * 0.14);
    topFade.addColorStop(0.0, palette.skyTopFadeHex);
    topFade.addColorStop(0.35, palette.skyTopFadeHex);
    topFade.addColorStop(1.0, 'rgba(220, 232, 244, 0)');
    panoCtx.fillStyle = topFade;
    panoCtx.fillRect(0, 0, W, H * 0.14);

    // Subtle tone-unified ground skirt fade at the very bottom (under the alpha-feathered 3D ground)
    const [sr, sg, sb] = sampledGroundRgb;
    const botFade = panoCtx.createLinearGradient(0, groundSkirtY - 16, 0, H);
    botFade.addColorStop(0.0, `rgba(${sr}, ${sg}, ${sb}, 0)`);
    botFade.addColorStop(0.55, `rgba(${sr}, ${sg}, ${sb}, 0.52)`);
    botFade.addColorStop(1.0, `rgba(${sr}, ${sg}, ${sb}, 0.92)`);
    panoCtx.fillStyle = botFade;
    panoCtx.fillRect(0, groundSkirtY - 16, W, H - groundSkirtY + 16);

    panoramaTex.needsUpdate = true;
    composeMatchedGround();
  };
  panoImg.src = panoUrl;

  if (!isIndoor) {
    const gImg = new Image();
    gImg.crossOrigin = 'anonymous';
    gImg.onload = () => {
      loadedGroundImg = gImg;
      composeMatchedGround();
    };
    gImg.src = isGravelLot ? ugandaBondAsphaltGravelImg : ugandaCabroPaverGroundImg;
  }

  const bundle: CachedCarBondTextures = {
    panoramaTex,
    groundColorTex,
    groundBumpTex,
    groundRoughTex,
  };
  cachedCarBondEnvTextures.set(envId, bundle);
  return bundle;
}

/**
 * Generates a 1024x1024 physically-modeled multi-layer automotive contact shadow map:
 *  - Tight 4-tyre rubber-to-ground contact darkening (eliminates CGI floating look)
 *  - Sculpted underbody chassis ambient occlusion following real overhangs & sills
 *  - Natural Kampala directional sunlight cast shadow (outdoor bonds) or diffused
 *    porcelain floor silhouette reflection (Kololo gallery)
 */
function createRealisticCarShadowTexture(
  isSedan: boolean,
  envId: CarShopEnvironmentId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);

  const cx = S * 0.5;
  const cy = S * 0.5;
  const isIndoor = envId === 'kololo-showroom';
  const isShadedCanopy = envId === 'jinja-road-canopy';

  // Helper to draw a soft Gaussian ellipse
  const drawSoftEllipse = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    innerAlpha: number,
    midAlpha: number,
    r = 12,
    g = 11,
    b = 10
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    grad.addColorStop(0.0, `rgba(${r},${g},${b},${innerAlpha})`);
    grad.addColorStop(0.48, `rgba(${r},${g},${b},${midAlpha})`);
    grad.addColorStop(0.82, `rgba(${r},${g},${b},${(midAlpha * 0.25).toFixed(3)})`);
    grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Layer 1: Natural directional Kampala sun cast shadow (outdoor sunlit bonds)
  if (!isIndoor) {
    const sunShiftX = isShadedCanopy ? -24 : -58;
    const sunShiftY = isShadedCanopy ? -18 : -44;
    const sunStrength = isShadedCanopy ? 0.24 : 0.42;
    drawSoftEllipse(
      cx + sunShiftX,
      cy + sunShiftY,
      isSedan ? 245 : 262,
      isSedan ? 375 : 388,
      sunStrength,
      sunStrength * 0.52,
      20,
      16,
      13
    );
  } else {
    // Kololo glossy porcelain floor: wide soft diffused overhead showroom bounce occlusion
    drawSoftEllipse(cx, cy, isSedan ? 255 : 268, isSedan ? 380 : 392, 0.28, 0.14, 16, 20, 26);
  }

  // Layer 2: Deep sculpted underbody chassis ambient occlusion (follows vehicle hull)
  const hullRx = isSedan ? 196 : 208;
  const hullRy = isSedan ? 338 : 348;
  drawSoftEllipse(
    cx,
    cy,
    hullRx,
    hullRy,
    isIndoor ? 0.62 : 0.72,
    isIndoor ? 0.34 : 0.44,
    10,
    10,
    11
  );

  // Extra dark core right under the low floorpan between the axles
  drawSoftEllipse(
    cx,
    cy,
    isSedan ? 148 : 156,
    isSedan ? 250 : 256,
    isIndoor ? 0.72 : 0.82,
    isIndoor ? 0.42 : 0.5,
    6,
    6,
    7
  );

  // Layer 3: Crisp, tight 4-tyre contact patches (physically plants rubber onto the ground!)
  const wheelOffsetX = isSedan ? 168 : 176;
  const wheelOffsetY = isSedan ? 218 : 226;
  const wheelCoords: Array<[number, number]> = [
    [cx - wheelOffsetX, cy - wheelOffsetY],
    [cx + wheelOffsetX, cy - wheelOffsetY],
    [cx - wheelOffsetX, cy + wheelOffsetY],
    [cx + wheelOffsetX, cy + wheelOffsetY],
  ];
  wheelCoords.forEach(([wx, wy]) => {
    // Tight tyre tread footprint umbra
    drawSoftEllipse(wx, wy, 48, 72, 0.92, 0.48, 4, 4, 5);
    // Crisp dark contact rim right along the tyre edge
    drawSoftEllipse(wx, wy, 26, 46, 0.96, 0.62, 2, 2, 3);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = Math.min(maxAnisotropy, 4);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

const cachedParkedCarShadowTextures = new Map<string, THREE.CanvasTexture>();

function getCachedParkedCarShadowTexture(
  isSedan: boolean,
  envId: CarShopEnvironmentId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const key = `${envId}:${isSedan ? 'sedan' : 'suv'}`;
  const existing = cachedParkedCarShadowTextures.get(key);
  if (existing) return existing;
  const tex = createRealisticCarShadowTexture(isSedan, envId, maxAnisotropy);
  cachedParkedCarShadowTextures.set(key, tex);
  return tex;
}

type ShowroomFleetKind = 'suv' | 'sedan';

interface ParkedFloorCarSlot {
  kind: ShowroomFleetKind;
  x: number;
  z: number;
  rotY: number;
  paintHex: string;
  metalness?: number;
  roughness?: number;
  scaleBias?: [number, number, number];
}

const cachedFleetGlbPromises = new Map<ShowroomFleetKind, Promise<THREE.Group | null>>();

function loadShowroomFleetTemplate(kind: ShowroomFleetKind): Promise<THREE.Group | null> {
  const existing = cachedFleetGlbPromises.get(kind);
  if (existing) return existing;

  const url =
    kind === 'sedan'
      ? '/assets/models/mercedes-c300-2019.glb'
      : '/assets/models/toyota-harrier-2018.glb';

  const promise = new GLTFLoader()
    .loadAsync(url)
    .then((gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      return root;
    })
    .catch(() => null);

  cachedFleetGlbPromises.set(kind, promise);
  return promise;
}

const FLEET_PAINT_NAME_RE =
  /carpaint|car_?paint|paint|body|chassis|hood|bonnet|door|fender|roof|trunk|boot|bumper|panel|shell|exterior|coat|lacquer/i;
const FLEET_NON_PAINT_RE =
  /glass|window|windshield|windscreen|visor|sunroof|tint|tyre|tire|rubber|tread|rim|alloy|wheel|spoke|caliper|interior|seat|dash|headlight|taillight|light|lamp|led|emblem|badge|logo|plate|grill|grille|exhaust|mirror_?glass|underbody|wiper|chrome_?trim/i;

/**
 * Clones a cached real 3D car GLB, applies an authentic Ugandan dealership paint finish
 * only to its body paint materials (sharing geometries & non-paint textures for fast FPS),
 * and grounds its 4 rubber tyres flush at local y = 0.
 */
function buildParkedFloorCarInstance(
  template: THREE.Group,
  slot: ParkedFloorCarSlot,
  isIndoor: boolean,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const wrapper = new THREE.Group();
  const clone = template.clone(true);
  const paintColor = new THREE.Color(slot.paintHex);
  const clonedPaintMaterials = new Map<THREE.Material, THREE.Material>();

  const applyPaintFinish = (mat: THREE.Material, meshName: string, parentName: string): THREE.Material => {
    const fullName = `${parentName} ${meshName} ${mat.name || ''}`;
    const isExplicitPaint =
      (mat.name || '').includes('CarPaint') ||
      (FLEET_PAINT_NAME_RE.test(fullName) && !FLEET_NON_PAINT_RE.test(fullName));

    if (!isExplicitPaint) return mat;

    const already = clonedPaintMaterials.get(mat);
    if (already) return already;

    const clonedMat = mat.clone();
    if (clonedMat instanceof THREE.MeshStandardMaterial) {
      clonedMat.map = null;
      clonedMat.vertexColors = false;
      clonedMat.color.copy(paintColor);
      clonedMat.metalness = slot.metalness ?? (isIndoor ? 0.58 : 0.46);
      clonedMat.roughness = slot.roughness ?? (isIndoor ? 0.16 : 0.24);
      clonedMat.envMapIntensity = isIndoor ? 1.15 : 0.95;
      if (clonedMat instanceof THREE.MeshPhysicalMaterial) {
        clonedMat.clearcoat = isIndoor ? 0.95 : 0.78;
        clonedMat.clearcoatRoughness = isIndoor ? 0.08 : 0.16;
      }
      clonedMat.needsUpdate = true;
    }
    clonedPaintMaterials.set(mat, clonedMat);
    disposables.push(clonedMat);
    return clonedMat;
  };

  clone.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    const parentName = mesh.parent?.name || '';
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((m) => (m ? applyPaintFinish(m, mesh.name, parentName) : m));
    } else if (mesh.material) {
      mesh.material = applyPaintFinish(mesh.material, mesh.name, parentName);
    }
  });

  const [sx, sy, sz] = slot.scaleBias ?? [1, 1, 1];
  clone.scale.set(0.92 * sx, 0.92 * sy, 0.92 * sz);
  clone.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(clone);
  const center = new THREE.Vector3();
  box.getCenter(center);
  // Plant rubber tyres flush onto local y = 0 (which sits at exact shared groundY)
  clone.position.set(-center.x, -box.min.y, -center.z);

  wrapper.add(clone);
  return wrapper;
}

/**
 * Returns authentic Ugandan car bond & Kololo dealership floor parking layouts.
 * Every parked car sits on the exact same continuous flat ground (r = 5.45m..7.85m),
 * keeping the hero car's 360° camera orbit sphere (maxDistance = 4.45m) 100% clear
 * while filling the visible showroom floor immediately in frame and all around.
 */
function getParkedFloorCarSlots(
  envId: CarShopEnvironmentId,
  heroIsSedan: boolean
): ParkedFloorCarSlot[] {
  if (envId === 'kololo-showroom') {
    // Executive Kololo luxury gallery: spacious angled dealership presentation on polished porcelain
    return [
      {
        kind: heroIsSedan ? 'suv' : 'sedan',
        x: -3.45,
        z: -4.55,
        rotY: 0.42,
        paintHex: '#eceee9', // Pearl White
        metalness: 0.32,
        roughness: 0.14,
        scaleBias: [1.0, 1.0, 1.0],
      },
      {
        kind: 'sedan',
        x: -0.35,
        z: -5.65,
        rotY: 0.18,
        paintHex: '#15181e', // Obsidian Black
        metalness: 0.62,
        roughness: 0.13,
        scaleBias: [1.02, 0.99, 1.02],
      },
      {
        kind: 'suv',
        x: 2.85,
        z: -4.95,
        rotY: -0.38,
        paintHex: '#b8bec7', // Metallic Silver
        metalness: 0.64,
        roughness: 0.16,
        scaleBias: [1.03, 1.04, 1.01],
      },
      {
        kind: 'sedan',
        x: -5.55,
        z: -1.15,
        rotY: 1.12,
        paintHex: '#3f4650', // Deep Graphite Metallic
        metalness: 0.6,
        roughness: 0.15,
        scaleBias: [0.99, 0.99, 1.0],
      },
      {
        kind: 'suv',
        x: 5.55,
        z: -1.45,
        rotY: -1.15,
        paintHex: '#b8a88d', // Champagne Silver-Gold
        metalness: 0.56,
        roughness: 0.16,
        scaleBias: [1.0, 1.02, 1.0],
      },
      {
        kind: heroIsSedan ? 'suv' : 'sedan',
        x: -2.65,
        z: 5.35,
        rotY: 2.55,
        paintHex: '#1b2c44', // Executive Deep Navy
        metalness: 0.58,
        roughness: 0.15,
        scaleBias: [1.0, 1.0, 1.0],
      },
    ];
  }

  if (envId === 'jinja-road-canopy') {
    // Jinja Rd covered bond: tighter, neatly angled Kampala dealer bay lines under shade
    return [
      {
        kind: 'suv',
        x: -3.25,
        z: -4.45,
        rotY: 0.34,
        paintHex: '#e9ebe5', // Pearl White
        metalness: 0.28,
        roughness: 0.22,
        scaleBias: [1.02, 1.03, 1.01],
      },
      {
        kind: 'sedan',
        x: -0.6,
        z: -5.55,
        rotY: 0.22,
        paintHex: '#b4bac3', // Silver Metallic
        metalness: 0.54,
        roughness: 0.22,
        scaleBias: [0.99, 0.99, 1.0],
      },
      {
        kind: 'suv',
        x: 2.25,
        z: -5.15,
        rotY: -0.18,
        paintHex: '#171b21', // Gloss Black
        metalness: 0.52,
        roughness: 0.2,
        scaleBias: [1.04, 1.05, 1.02],
      },
      {
        kind: 'sedan',
        x: -5.35,
        z: -1.45,
        rotY: 1.24,
        paintHex: '#561c24', // Burgundy Wine
        metalness: 0.5,
        roughness: 0.22,
        scaleBias: [1.0, 1.0, 1.0],
      },
      {
        kind: 'suv',
        x: -5.15,
        z: 2.1,
        rotY: 1.38,
        paintHex: '#464d56', // Gunmetal Grey
        metalness: 0.52,
        roughness: 0.24,
        scaleBias: [0.98, 1.0, 0.98],
      },
      {
        kind: 'suv',
        x: 5.45,
        z: -1.85,
        rotY: -1.28,
        paintHex: '#ecece6', // Pearl White
        metalness: 0.28,
        roughness: 0.22,
        scaleBias: [1.01, 1.02, 1.0],
      },
      {
        kind: 'sedan',
        x: -2.1,
        z: 5.45,
        rotY: 2.75,
        paintHex: '#1c2f48', // Deep Navy
        metalness: 0.52,
        roughness: 0.22,
        scaleBias: [1.0, 0.99, 1.01],
      },
    ];
  }

  if (envId === 'entebbe-road-lot') {
    // Entebbe Road spacious highway bond: wide multi-row stock parked across the gravel compound
    return [
      {
        kind: 'suv',
        x: -3.35,
        z: -4.5,
        rotY: 0.28,
        paintHex: '#eaece6', // Pearl White
        metalness: 0.26,
        roughness: 0.26,
        scaleBias: [1.04, 1.05, 1.02],
      },
      {
        kind: 'suv',
        x: -0.65,
        z: -5.55,
        rotY: 0.14,
        paintHex: '#b9a789', // Kampala Champagne Gold
        metalness: 0.48,
        roughness: 0.26,
        scaleBias: [1.0, 1.02, 1.0],
      },
      {
        kind: 'sedan',
        x: 2.15,
        z: -5.2,
        rotY: -0.22,
        paintHex: '#181c22', // Obsidian Black
        metalness: 0.52,
        roughness: 0.22,
        scaleBias: [1.0, 1.0, 1.0],
      },
      {
        kind: 'sedan',
        x: -5.95,
        z: -4.95,
        rotY: 0.48,
        paintHex: '#b4bbc4', // Metallic Silver
        metalness: 0.52,
        roughness: 0.25,
        scaleBias: [0.99, 0.99, 1.0],
      },
      {
        kind: 'suv',
        x: -5.35,
        z: -1.35,
        rotY: 1.32,
        paintHex: '#1b362b', // Forest Emerald
        metalness: 0.46,
        roughness: 0.26,
        scaleBias: [1.02, 1.04, 1.0],
      },
      {
        kind: 'sedan',
        x: -5.15,
        z: 2.2,
        rotY: 1.48,
        paintHex: '#e6e8e3', // Pearl White
        metalness: 0.26,
        roughness: 0.25,
        scaleBias: [1.0, 1.0, 1.0],
      },
      {
        kind: 'suv',
        x: 5.5,
        z: -1.85,
        rotY: -1.36,
        paintHex: '#484f58', // Graphite Grey
        metalness: 0.5,
        roughness: 0.26,
        scaleBias: [1.03, 1.03, 1.01],
      },
      {
        kind: 'suv',
        x: 4.55,
        z: -6.15,
        rotY: -0.35,
        paintHex: '#591d25', // Burgundy Wine
        metalness: 0.46,
        roughness: 0.25,
        scaleBias: [1.0, 1.01, 1.0],
      },
      {
        kind: 'sedan',
        x: -2.2,
        z: 5.45,
        rotY: 2.82,
        paintHex: '#b8bec7', // Silver
        metalness: 0.52,
        roughness: 0.25,
        scaleBias: [1.0, 1.0, 1.0],
      },
    ];
  }

  // Default: Nakawa Bond (kampala-bond) — authentic busy Kampala car bond rows on interlocking pavers
  return [
    {
      kind: 'suv',
      x: -3.25,
      z: -4.45,
      rotY: 0.36,
      paintHex: '#eceee9', // Pearl White (most iconic Uganda bond color)
      metalness: 0.28,
      roughness: 0.24,
      scaleBias: [1.03, 1.04, 1.01],
    },
    {
      kind: heroIsSedan ? 'suv' : 'sedan',
      x: -0.65,
      z: -5.55,
      rotY: 0.16,
      paintHex: '#b8bec7', // Metallic Silver
      metalness: 0.55,
      roughness: 0.23,
      scaleBias: [1.0, 1.0, 1.0],
    },
    {
      kind: 'sedan',
      x: 2.15,
      z: -5.2,
      rotY: -0.24,
      paintHex: '#181b21', // Obsidian Black
      metalness: 0.54,
      roughness: 0.21,
      scaleBias: [1.01, 1.0, 1.01],
    },
    {
      kind: 'suv',
      x: -5.9,
      z: -4.95,
      rotY: 0.52,
      paintHex: '#b7a68a', // Champagne Gold
      metalness: 0.48,
      roughness: 0.25,
      scaleBias: [1.0, 1.02, 1.0],
    },
    {
      kind: 'sedan',
      x: -5.35,
      z: -1.4,
      rotY: 1.28,
      paintHex: '#1c2d45', // Deep Navy Blue
      metalness: 0.52,
      roughness: 0.23,
      scaleBias: [0.99, 0.99, 1.0],
    },
    {
      kind: 'suv',
      x: -5.15,
      z: 2.15,
      rotY: 1.44,
      paintHex: '#4b525c', // Metallic Graphite
      metalness: 0.5,
      roughness: 0.25,
      scaleBias: [1.02, 1.03, 1.0],
    },
    {
      kind: 'suv',
      x: 5.5,
      z: -1.9,
      rotY: -1.32,
      paintHex: '#591d25', // Burgundy Wine
      metalness: 0.48,
      roughness: 0.24,
      scaleBias: [1.01, 1.02, 1.0],
    },
    {
      kind: 'sedan',
      x: 4.55,
      z: -6.15,
      rotY: -0.34,
      paintHex: '#eaece7', // Pearl White
      metalness: 0.28,
      roughness: 0.24,
      scaleBias: [1.0, 1.0, 1.0],
    },
    {
      kind: 'suv',
      x: -2.15,
      z: 5.45,
      rotY: 2.78,
      paintHex: '#b6bcc5', // Metallic Silver
      metalness: 0.54,
      roughness: 0.24,
      scaleBias: [1.0, 1.01, 1.0],
    },
  ];
}

/**
 * Builds a smooth ground-projected cyclorama bowl (LatheGeometry) that runs flat
 * beneath and well around the car (flatR = maxRadius * 0.78), then curves gently
 * upward into the 360° real photograph horizon with height-mapped UVs so parked
 * bond cars, buildings, and trees stay upright and undistorted with zero corner seam.
 */
function createSeamlessCycloramaDomeGeometry(
  groundY: number,
  maxRadius: number,
  wallHeight: number
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const flatR = maxRadius * 0.78;
  const curveSteps = 12;
  const wallSteps = 12;

  // Flat outer floor extending beneath the alpha-feathered 3D ground
  points.push(new THREE.Vector2(0.05, groundY - 0.015));
  points.push(new THREE.Vector2(flatR * 0.5, groundY - 0.015));
  points.push(new THREE.Vector2(flatR, groundY - 0.014));

  // Gentle transition fillet from horizontal ground into vertical photographic horizon
  const filletR = maxRadius - flatR;
  const filletH = 0.95;
  for (let i = 1; i <= curveSteps; i++) {
    const t = i / curveSteps;
    const angle = t * (Math.PI / 2);
    const r = flatR + Math.sin(angle) * filletR;
    const y = groundY - 0.014 + (1 - Math.cos(angle)) * filletH;
    points.push(new THREE.Vector2(r, y));
  }

  // Vertical backdrop rising softly inward toward sky/ceiling
  for (let i = 1; i <= wallSteps; i++) {
    const t = i / wallSteps;
    const r = maxRadius - Math.pow(t, 2.4) * 0.7;
    const y = groundY - 0.014 + filletH + t * (wallHeight - filletH);
    points.push(new THREE.Vector2(r, y));
  }

  const geo = new THREE.LatheGeometry(points, 72);
  // Assign undistorted UVs:
  //  - Flat floor & base of fillet map cleanly to V = 0.00..0.16 (the photo's ground skirt)
  //  - Rising backdrop maps linearly by elevation Y to V = 0.16..1.00 (upright cars & horizon)
  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const skirtTopV = 0.16;
  const baseElevation = groundY - 0.014;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const radius = Math.hypot(x, z);
    const elev = Math.max(0, y - baseElevation);
    let v: number;
    if (elev <= 0.02) {
      // Flat floor skirt: map radial distance 0..flatR -> V = 0.0..0.13
      v = Math.min(0.13, (radius / Math.max(0.01, flatR)) * 0.13);
    } else if (elev < filletH) {
      // Lower curve transition: smooth join from 0.13 -> skirtTopV (0.16)
      v = 0.13 + (elev / filletH) * (skirtTopV - 0.13);
    } else {
      // Upright photographic scene: linear by height from skirtTopV..1.0
      const wallFrac = Math.min(1, (elev - filletH) / Math.max(0.01, wallHeight - filletH));
      v = skirtTopV + wallFrac * (1 - skirtTopV);
    }
    uvAttr.setY(i, Math.min(1, Math.max(0, v)));
  }
  uvAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a seamless, photorealistic Ugandan Car Bond or Executive Kampala Dealership
 * environment for Page 1 of every Car Showroom (never applied to Walkaround/Explore in 3D).
 *
 * The hero car shares ONE single unbroken ground with the entire environment — no turntable,
 * no separate platform, no bay box cutout, no cartoon props — with pixel-matched ground grading,
 * cosine-feathered horizon blending, and physically modeled 4-tyre + directional sunlight shadows.
 */
export function buildCarBondEnvironmentGroup(
  product: PhoneProduct,
  maxAnisotropy: number,
  envId: CarShopEnvironmentId = 'kampala-bond',
  onTextureReady?: () => void
): {
  group: THREE.Group;
  disposables: Array<{ dispose: () => void }>;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const photos = getRealCarBondPhotoTextures(envId, maxAnisotropy, onTextureReady);
  if (onTextureReady) {
    disposables.push({
      dispose: () => {
        carBondEnvReadyCallbacks.get(envId)?.delete(onTextureReady);
      },
    });
  }
  const isIndoor = envId === 'kololo-showroom';
  const isGravelLot = envId === 'entebbe-road-lot';
  const isShadedCanopy = envId === 'jinja-road-canopy';
  const isSedan = isMercedesProduct(product);
  const groundY = -0.718;

  // =========================================================================
  // 1. SEAMLESS 360° GROUND-PROJECTED CYCLORAMA DOME (ZERO WALL/FLOOR SEAM)
  // =========================================================================
  const domeRadius = isIndoor ? 12.6 : 13.8;
  const domeHeight = isIndoor ? 6.8 : 8.4;
  const domeGeo = createSeamlessCycloramaDomeGeometry(groundY, domeRadius, domeHeight);
  const domeMat = new THREE.MeshBasicMaterial({
    map: photos.panoramaTex,
    color: new THREE.Color(isIndoor ? '#f8f9fb' : '#fbfaf7'),
    side: THREE.BackSide,
    depthWrite: true,
  });
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  // Orient hero Ugandan bond / Kololo showroom view cleanly behind the car's initial 3/4 view
  domeMesh.rotation.y = isIndoor ? Math.PI * 0.22 : Math.PI * 0.14;
  group.add(domeMesh);

  // Overhead Kampala sky dome (outdoor bonds) OR clean architectural gallery ceiling (Kololo)
  const skyGeo = new THREE.SphereGeometry(domeRadius + 1.8, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const skyMat = isIndoor
    ? new THREE.MeshBasicMaterial({
        color: new THREE.Color('#e8ebef'),
        side: THREE.BackSide,
      })
    : new THREE.MeshBasicMaterial({
        map: getKampalaSkyDomeTexture(),
        side: THREE.BackSide,
      });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.position.set(0, groundY - 0.15, 0);
  group.add(skyDome);

  // =========================================================================
  // 2. ONE CONTINUOUS SHARED GROUND SURFACE (FEATHERED INTO THE ENVIRONMENT)
  //    Radius matches flatR so alpha reaches 0 BEFORE the cyclorama curves up!
  //    Zero pedestal, zero turntable, zero bay box — shares the exact ground!
  // =========================================================================
  const radialAlphaTex = getGroundRadialAlphaTexture();
  const groundGeo = new THREE.CircleGeometry(domeRadius * 0.77, 64);
  groundGeo.rotateX(-Math.PI / 2);

  const groundMat = isIndoor
    ? new THREE.MeshPhysicalMaterial({
        map: photos.groundColorTex,
        bumpMap: photos.groundBumpTex,
        bumpScale: 0.004,
        roughnessMap: photos.groundRoughTex,
        alphaMap: radialAlphaTex,
        transparent: true,
        depthWrite: false,
        roughness: 0.14,
        metalness: 0.03,
        clearcoat: 0.86,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.25,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    : new THREE.MeshStandardMaterial({
        map: photos.groundColorTex,
        bumpMap: photos.groundBumpTex,
        bumpScale: isGravelLot ? 0.028 : 0.022,
        roughnessMap: photos.groundRoughTex,
        alphaMap: radialAlphaTex,
        transparent: true,
        depthWrite: false,
        roughness: isGravelLot ? 0.94 : isShadedCanopy ? 0.86 : 0.84,
        metalness: 0.02,
        envMapIntensity: 0.32,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });

  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.set(0, groundY, 0);
  groundMesh.receiveShadow = true;
  groundMesh.renderOrder = 1;
  group.add(groundMesh);

  // =========================================================================
  // 3. PHYSICALLY MODELED 4-TYRE CONTACT + UNDERBODY AO + SUN CAST SHADOW
  // =========================================================================
  const carShadowTex = createRealisticCarShadowTexture(isSedan, envId, maxAnisotropy);
  const carShadowGeo = new THREE.PlaneGeometry(isSedan ? 2.85 : 2.98, isSedan ? 4.15 : 4.28);
  const carShadowMat = new THREE.MeshBasicMaterial({
    map: carShadowTex,
    transparent: true,
    opacity: isIndoor ? 0.82 : isShadedCanopy ? 0.76 : 0.92,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const carFloorShadow = new THREE.Mesh(carShadowGeo, carShadowMat);
  carFloorShadow.rotation.x = -Math.PI / 2;
  carFloorShadow.position.set(0, groundY + 0.003, 0);
  carFloorShadow.renderOrder = 2;
  group.add(carFloorShadow);

  disposables.push(
    domeGeo,
    domeMat,
    skyGeo,
    skyMat,
    groundGeo,
    groundMat,
    carShadowTex,
    carShadowGeo,
    carShadowMat
  );

  // =========================================================================
  // 4. PARKED SHOWROOM / BOND FLEET ON THE EXACT SAME CONTINUOUS FLOOR
  //    Loads cached real 3D car GLBs with authentic Ugandan dealership paints
  //    and individual 4-tyre + directional sun contact shadows (zero separate pads)
  // =========================================================================
  const parkedFleetGroup = new THREE.Group();
  group.add(parkedFleetGroup);

  const fleetSlots = getParkedFloorCarSlots(envId, isSedan);
  const shadowGeoSedan = new THREE.PlaneGeometry(2.85, 4.15);
  const shadowGeoSuv = new THREE.PlaneGeometry(2.98, 4.28);
  const parkedShadowOpacity = isIndoor ? 0.78 : isShadedCanopy ? 0.72 : 0.88;
  const shadowMatSedan = new THREE.MeshBasicMaterial({
    map: getCachedParkedCarShadowTexture(true, envId, maxAnisotropy),
    transparent: true,
    opacity: parkedShadowOpacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const shadowMatSuv = new THREE.MeshBasicMaterial({
    map: getCachedParkedCarShadowTexture(false, envId, maxAnisotropy),
    transparent: true,
    opacity: parkedShadowOpacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  disposables.push(shadowGeoSedan, shadowGeoSuv, shadowMatSedan, shadowMatSuv);

  let isDisposed = false;
  disposables.push({
    dispose: () => {
      isDisposed = true;
    },
  });

  Promise.all([loadShowroomFleetTemplate('suv'), loadShowroomFleetTemplate('sedan')]).then(
    ([suvTemplate, sedanTemplate]) => {
      if (isDisposed) return;

      fleetSlots.forEach((slot) => {
        const template =
          slot.kind === 'sedan'
            ? sedanTemplate || suvTemplate
            : suvTemplate || sedanTemplate;
        if (!template) return;

        const carPivot = new THREE.Group();
        carPivot.position.set(slot.x, groundY, slot.z);
        carPivot.rotation.y = slot.rotY;

        const carInstance = buildParkedFloorCarInstance(template, slot, isIndoor, disposables);
        carPivot.add(carInstance);

        // Grounded 4-tyre + underbody + Kampala sun shadow directly on the shared floor
        const isSlotSedan = slot.kind === 'sedan';
        const shadowMesh = new THREE.Mesh(
          isSlotSedan ? shadowGeoSedan : shadowGeoSuv,
          isSlotSedan ? shadowMatSedan : shadowMatSuv
        );
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.set(0, 0.0025, 0);
        shadowMesh.renderOrder = 2;
        carPivot.add(shadowMesh);

        parkedFleetGroup.add(carPivot);
      });

      onTextureReady?.();
    }
  );

  // =========================================================================
  // 5. NATURAL EARTH-BOUNCE & KAMPALA SKY ENVIRONMENT ACCENT LIGHTS
  // =========================================================================
  const bounceLight = new THREE.HemisphereLight(
    isIndoor ? 0xf2f6fc : isShadedCanopy ? 0xe1eaf4 : 0xd4e8fc,
    isIndoor ? 0xaab2bc : isGravelLot ? 0x9b7250 : 0xa57a55,
    isIndoor ? 0.55 : isShadedCanopy ? 0.48 : 0.62
  );
  group.add(bounceLight);

  return { group, disposables };
}



