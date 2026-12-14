/**
 * Luxury Watermarked Photo & Camera-Motion Video Downloader
 *
 * - Showroom Detail Pages (3D Laptops, Phones, Cars, Hotels, Resorts, Real Estate, Spatial Showrooms):
 *   Downloads all watermarked product/room photos + an additional HD camera-motion showcase video
 *   (capturing live 3D WebGL camera motion or rendering a smooth Ken-Burns architectural motion reel),
 *   all stamped with a bespoke Seller About luxury watermark, directly to device/phone memory.
 *
 * - Marketplace Catalogue Product Detail Pages:
 *   Downloads watermarked product photos ONLY (no video), with the same Seller About luxury watermark.
 */

export interface SellerWatermarkMeta {
  sellerName: string;
  sellerHandle?: string;
  sellerAbout: string;
  sellerLocation: string;
  sellerPhone?: string;
  sellerRating?: string;
  verified?: boolean;
  productTitle: string;
  productPrice: string;
  sourceLabel?: string;
}

export interface DownloadableMediaPhoto {
  url: string;
  label: string;
}

export interface MediaDownloadProgress {
  phase: 'photos' | 'video' | 'done' | 'error';
  percent: number;
  detail: string;
}

export interface ShowroomBundleDownloadResult {
  photosSaved: number;
  videoSaved: boolean;
  videoExt: string;
}

const EXPORT_PHOTO_W = 1280;
const EXPORT_PHOTO_H = 854;
const EXPORT_VIDEO_W = 960;
const EXPORT_VIDEO_H = 540;

function sanitizeSlug(input: string, maxLen = 40): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (cleaned || 'beho-item').slice(0, maxLen);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15000);
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime = 'image/jpeg',
  quality = 0.92
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

async function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;

  const tryLoad = (url: string, withCors: boolean): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      if (withCors && !url.startsWith('data:') && !url.startsWith('blob:')) {
        img.crossOrigin = 'anonymous';
      }
      img.referrerPolicy = 'no-referrer';
      const timer = window.setTimeout(() => resolve(null), 9000);
      img.onload = () => {
        window.clearTimeout(timer);
        resolve(img.naturalWidth > 0 ? img : null);
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      img.src = url;
    });

  // First try direct load with anonymous CORS (works for all bundled assets & CORS-enabled hosts)
  const direct = await tryLoad(src, true);
  if (direct) return direct;

  // Secondary attempt via fetch -> blob URL for tricky relative or cached endpoints
  try {
    const resp = await fetch(src, { mode: 'cors' });
    if (resp.ok) {
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const loaded = await tryLoad(objUrl, false);
      URL.revokeObjectURL(objUrl);
      if (loaded) return loaded;
    }
  } catch {
    // ignore
  }

  return null;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function drawCoverSource(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLCanvasElement,
  targetW: number,
  targetH: number,
  zoom = 1,
  panXNorm = 0,
  panYNorm = 0
): void {
  const srcW =
    source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width;
  const srcH =
    source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height;
  if (!srcW || !srcH) return;

  const targetAspect = targetW / targetH;
  const srcAspect = srcW / srcH;

  let drawW = targetW;
  let drawH = targetH;
  if (srcAspect > targetAspect) {
    drawH = targetH * zoom;
    drawW = drawH * srcAspect;
  } else {
    drawW = targetW * zoom;
    drawH = drawW / srcAspect;
  }

  const maxOffsetX = Math.max(0, (drawW - targetW) / 2);
  const maxOffsetY = Math.max(0, (drawH - targetH) / 2);
  const dx = (targetW - drawW) / 2 + panXNorm * maxOffsetX;
  const dy = (targetH - drawH) / 2 + panYNorm * maxOffsetY;

  ctx.drawImage(source, dx, dy, drawW, drawH);
}

/**
 * Paints a high-end Midnight Obsidian & Champagne Gold Seller About watermark
 * onto any exported photo or video frame without obscuring product beauty.
 */
export function drawLuxurySellerWatermark(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  meta: SellerWatermarkMeta,
  angleLabel?: string,
  videoProgress?: number
): void {
  const scale = w / 1280;
  const pad = Math.round(28 * scale);
  const fontSans = "'Plus Jakarta Sans', 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif";

  ctx.save();

  // 1. Subtle editorial diagonal seller signature filigree across the center
  ctx.save();
  ctx.translate(w * 0.5, h * 0.44);
  ctx.rotate(-0.24);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(30 * scale)}px ${fontSans}`;
  ctx.fillStyle = 'rgba(246, 224, 155, 0.085)';
  const filigreePrimary = `${meta.sellerName.toUpperCase()}  •  beho VERIFIED`;
  ctx.fillText(filigreePrimary, 0, -Math.round(14 * scale));
  ctx.font = `600 ${Math.round(15 * scale)}px ${fontSans}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
  ctx.fillText(
    `${meta.sellerLocation.toUpperCase()}${meta.sellerPhone ? `  ·  ${meta.sellerPhone}` : ''}`,
    0,
    Math.round(18 * scale)
  );
  ctx.restore();

  // 2. Refined corner framing hairlines (champagne gold luxury print motif)
  const cornerLen = Math.round(22 * scale);
  const inset = Math.round(16 * scale);
  ctx.strokeStyle = 'rgba(242, 207, 114, 0.38)';
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  // Top-left
  ctx.moveTo(inset, inset + cornerLen);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + cornerLen, inset);
  // Top-right
  ctx.moveTo(w - inset - cornerLen, inset);
  ctx.lineTo(w - inset, inset);
  ctx.lineTo(w - inset, inset + cornerLen);
  ctx.stroke();

  // 3. Top-Left Minimalist Brand & Angle Capsule
  const sourceText = (meta.sourceLabel || 'beho 3D SHOWROOM').toUpperCase();
  const topLeftText = angleLabel ? `${sourceText}  ·  ${angleLabel.toUpperCase()}` : sourceText;
  ctx.font = `700 ${Math.round(12.5 * scale)}px ${fontSans}`;
  const tlTextW = ctx.measureText(topLeftText).width;
  const tlBoxW = Math.min(w * 0.56, tlTextW + Math.round(36 * scale));
  const tlBoxH = Math.round(32 * scale);
  drawRoundedRectPath(ctx, pad, pad, tlBoxW, tlBoxH, tlBoxH / 2);
  ctx.fillStyle = 'rgba(8, 9, 13, 0.74)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 207, 114, 0.52)';
  ctx.lineWidth = Math.max(1, 1.1 * scale);
  ctx.stroke();

  // Small gold diamond emblem inside top-left capsule
  const dX = pad + Math.round(15 * scale);
  const dY = pad + tlBoxH / 2;
  const dR = Math.round(4.2 * scale);
  ctx.fillStyle = '#f5d57a';
  ctx.beginPath();
  ctx.moveTo(dX, dY - dR);
  ctx.lineTo(dX + dR, dY);
  ctx.lineTo(dX, dY + dR);
  ctx.lineTo(dX - dR, dY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8e6b4';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    truncateText(ctx, topLeftText, tlBoxW - Math.round(32 * scale)),
    pad + Math.round(25 * scale),
    dY + 0.5
  );

  // 4. Top-Right Verified Seller Badge
  const verifiedPrefix = meta.verified !== false ? '✓ ' : '';
  const topRightText = `${verifiedPrefix}${meta.sellerName}${
    meta.sellerRating ? `  ·  ★ ${meta.sellerRating}` : ''
  }`;
  ctx.font = `700 ${Math.round(12.5 * scale)}px ${fontSans}`;
  const trTextW = ctx.measureText(topRightText).width;
  const trBoxW = Math.min(w * 0.38, trTextW + Math.round(28 * scale));
  const trBoxH = Math.round(32 * scale);
  const trX = w - pad - trBoxW;
  drawRoundedRectPath(ctx, trX, pad, trBoxW, trBoxH, trBoxH / 2);
  ctx.fillStyle = 'rgba(8, 9, 13, 0.74)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = Math.max(1, 1.0 * scale);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    truncateText(ctx, topRightText, trBoxW - Math.round(18 * scale)),
    trX + trBoxW / 2,
    pad + trBoxH / 2 + 0.5
  );

  // 5. Bottom High-End Seller About Editorial Plate
  const plateH = Math.round(138 * scale);
  const plateTop = h - plateH;

  const scrim = ctx.createLinearGradient(0, plateTop - Math.round(48 * scale), 0, h);
  scrim.addColorStop(0, 'rgba(5, 6, 9, 0)');
  scrim.addColorStop(0.32, 'rgba(5, 6, 9, 0.72)');
  scrim.addColorStop(0.66, 'rgba(6, 7, 11, 0.90)');
  scrim.addColorStop(1, 'rgba(5, 6, 9, 0.96)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, plateTop - Math.round(48 * scale), w, plateH + Math.round(48 * scale));

  // Champagne-gold luminous horizontal divider rule
  const lineY = plateTop + Math.round(16 * scale);
  const lineGrad = ctx.createLinearGradient(pad, lineY, w - pad, lineY);
  lineGrad.addColorStop(0, 'rgba(242, 207, 114, 0.14)');
  lineGrad.addColorStop(0.22, 'rgba(242, 207, 114, 0.78)');
  lineGrad.addColorStop(0.5, 'rgba(255, 243, 205, 0.95)');
  lineGrad.addColorStop(0.78, 'rgba(242, 207, 114, 0.78)');
  lineGrad.addColorStop(1, 'rgba(242, 207, 114, 0.14)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(pad, lineY);
  ctx.lineTo(w - pad, lineY);
  ctx.stroke();

  const leftMaxW = w * 0.58 - pad;
  const rightMaxW = w * 0.36 - pad;
  const row1Y = lineY + Math.round(28 * scale);
  const row2Y = lineY + Math.round(56 * scale);
  const row3Y = lineY + Math.round(82 * scale);

  // Left Block: Seller Name + Handle + Seller About + Location & Phone
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const sellerHeader = meta.sellerHandle
    ? `${meta.sellerName}  ·  ${meta.sellerHandle}`
    : meta.sellerName;
  ctx.font = `800 ${Math.round(20 * scale)}px ${fontSans}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(truncateText(ctx, sellerHeader, leftMaxW), pad, row1Y);

  ctx.font = `500 ${Math.round(13.5 * scale)}px ${fontSans}`;
  ctx.fillStyle = 'rgba(240, 238, 232, 0.92)';
  ctx.fillText(
    truncateText(ctx, `About Seller: ${meta.sellerAbout}`, leftMaxW),
    pad,
    row2Y
  );

  const contactBits = [
    meta.sellerLocation,
    meta.sellerPhone,
    meta.verified !== false ? 'Verified Merchant' : null,
  ]
    .filter(Boolean)
    .join('  ·  ');
  ctx.font = `600 ${Math.round(12.5 * scale)}px ${fontSans}`;
  ctx.fillStyle = '#f2cf72';
  ctx.fillText(truncateText(ctx, contactBits, leftMaxW), pad, row3Y);

  // Subtle vertical gold separator between Seller About & Product Reference
  const sepX = w * 0.61;
  ctx.strokeStyle = 'rgba(242, 207, 114, 0.28)';
  ctx.lineWidth = Math.max(1, 1 * scale);
  ctx.beginPath();
  ctx.moveTo(sepX, lineY + Math.round(16 * scale));
  ctx.lineTo(sepX, h - Math.round(18 * scale));
  ctx.stroke();

  // Right Block: Product Title + Price + Reference Timestamp
  ctx.textAlign = 'right';
  const rightX = w - pad;

  ctx.font = `700 ${Math.round(17.5 * scale)}px ${fontSans}`;
  ctx.fillStyle = '#f6d97e';
  ctx.fillText(truncateText(ctx, meta.productTitle, rightMaxW), rightX, row1Y);

  ctx.font = `800 ${Math.round(17 * scale)}px ${fontSans}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(truncateText(ctx, meta.productPrice, rightMaxW), rightX, row2Y);

  const savedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  ctx.font = `500 ${Math.round(11.5 * scale)}px ${fontSans}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.fillText(
    truncateText(ctx, `Saved ${savedDate} · Reference Copy`, rightMaxW),
    rightX,
    row3Y
  );

  // Optional subtle cinematic progress hairline along very bottom edge during video export
  if (typeof videoProgress === 'number') {
    const barH = Math.max(2, Math.round(3 * scale));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, h - barH, w, barH);
    const progGrad = ctx.createLinearGradient(0, 0, w, 0);
    progGrad.addColorStop(0, '#d8a43b');
    progGrad.addColorStop(0.55, '#f2cf72');
    progGrad.addColorStop(1, '#fff3cc');
    ctx.fillStyle = progGrad;
    ctx.fillRect(0, h - barH, w * Math.max(0, Math.min(1, videoProgress)), barH);
  }

  ctx.restore();
}

function drawObsidianStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  const grad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.36,
    w * 0.05,
    w * 0.5,
    h * 0.5,
    w * 0.72
  );
  grad.addColorStop(0, '#1e2230');
  grad.addColorStop(0.55, '#0d0f16');
  grad.addColorStop(1, '#050609');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function isCanvasMostlyBlank(canvas: HTMLCanvasElement): boolean {
  try {
    const probe = document.createElement('canvas');
    probe.width = 16;
    probe.height = 16;
    const pctx = probe.getContext('2d');
    if (!pctx) return true;
    pctx.drawImage(canvas, 0, 0, 16, 16);
    const data = pctx.getImageData(0, 0, 16, 16).data;
    let nonZero = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] + data[i + 1] + data[i + 2] > 18 && data[i + 3] > 20) {
        nonZero++;
      }
    }
    return nonZero < 6;
  } catch {
    return true;
  }
}

async function renderWatermarkedPhotoBlob(
  source: HTMLImageElement | HTMLCanvasElement | null,
  meta: SellerWatermarkMeta,
  angleLabel: string
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_PHOTO_W;
  canvas.height = EXPORT_PHOTO_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  drawObsidianStudioBackdrop(ctx, EXPORT_PHOTO_W, EXPORT_PHOTO_H);

  if (source) {
    drawCoverSource(ctx, source, EXPORT_PHOTO_W, EXPORT_PHOTO_H, 1, 0, 0);
  } else {
    // Luxury studio fallback card if remote image blocked CORS
    ctx.fillStyle = 'rgba(242, 207, 114, 0.12)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = "800 44px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(meta.productTitle, EXPORT_PHOTO_W / 2, EXPORT_PHOTO_H * 0.42);
  }

  drawLuxurySellerWatermark(ctx, EXPORT_PHOTO_W, EXPORT_PHOTO_H, meta, angleLabel);
  return canvasToBlob(canvas, 'image/jpeg', 0.92);
}

function pickBestVideoMime(): { mimeType: string; ext: string } | null {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return null;
  }
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c.mimeType)) {
        return c;
      }
    } catch {
      // continue
    }
  }
  return { mimeType: '', ext: 'webm' };
}

/**
 * Records a genuine 30fps HD watermarked camera-motion showcase video.
 * - If a live 3D WebGL canvas is active & readable, captures live 3D camera motion around the product.
 * - Otherwise renders a smooth cinematic multi-angle Ken-Burns camera-motion tour across all photos.
 */
async function recordLuxuryCameraMotionVideo(
  loadedPhotos: Array<{ img: HTMLImageElement; label: string }>,
  meta: SellerWatermarkMeta,
  live3DCanvas: HTMLCanvasElement | null,
  durationMs: number,
  onProgress?: (percent: number) => void
): Promise<{ blob: Blob; ext: string } | null> {
  const mimeInfo = pickBestVideoMime();
  if (!mimeInfo) return null;

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_VIDEO_W;
  canvas.height = EXPORT_VIDEO_H;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') return null;

  const canCaptureLive3D =
    Boolean(live3DCanvas) &&
    live3DCanvas!.width > 32 &&
    live3DCanvas!.height > 32 &&
    !isCanvasMostlyBlank(live3DCanvas!);

  if (!canCaptureLive3D && loadedPhotos.length === 0) {
    return null;
  }

  const stream = canvas.captureStream(30);
  const chunks: BlobPart[] = [];
  let recorder: MediaRecorder;
  try {
    recorder = mimeInfo.mimeType
      ? new MediaRecorder(stream, {
          mimeType: mimeInfo.mimeType,
          videoBitsPerSecond: 3_200_000,
        })
      : new MediaRecorder(stream, { videoBitsPerSecond: 3_200_000 });
  } catch {
    try {
      recorder = new MediaRecorder(stream);
    } catch {
      return null;
    }
  }

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  const stoppedPromise = new Promise<Blob | null>((resolve) => {
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (chunks.length === 0) {
        resolve(null);
        return;
      }
      resolve(
        new Blob(chunks, {
          type: mimeInfo.mimeType || 'video/webm',
        })
      );
    };
    recorder.onerror = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve(null);
    };
  });

  // Curated Ken-Burns architectural/product camera motion trajectories
  const kenBurnsPaths = [
    { z0: 1.04, z1: 1.18, x0: -0.65, x1: 0.65, y0: -0.25, y1: 0.2 },
    { z0: 1.16, z1: 1.05, x0: 0.7, x1: -0.6, y0: 0.28, y1: -0.22 },
    { z0: 1.06, z1: 1.2, x0: -0.45, x1: 0.5, y0: 0.35, y1: -0.3 },
    { z0: 1.18, z1: 1.06, x0: 0.55, x1: -0.55, y0: -0.3, y1: 0.25 },
    { z0: 1.05, z1: 1.19, x0: 0.0, x1: 0.4, y0: -0.35, y1: 0.35 },
  ];

  const reelPhotos = loadedPhotos.slice(0, 5);
  const startTime = performance.now();
  recorder.start(250);

  await new Promise<void>((resolve) => {
    const drawFrame = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      onProgress?.(Math.round(progress * 100));

      drawObsidianStudioBackdrop(ctx, EXPORT_VIDEO_W, EXPORT_VIDEO_H);

      let frameLabel = '360° Motion Tour';

      if (canCaptureLive3D && live3DCanvas) {
        // Composite live animated 3D WebGL stage with subtle cinematic breathing zoom
        const breathZoom = 1.01 + Math.sin(progress * Math.PI * 2) * 0.02;
        try {
          drawCoverSource(
            ctx,
            live3DCanvas,
            EXPORT_VIDEO_W,
            EXPORT_VIDEO_H,
            breathZoom,
            0,
            0
          );
        } catch {
          if (reelPhotos[0]) {
            drawCoverSource(ctx, reelPhotos[0].img, EXPORT_VIDEO_W, EXPORT_VIDEO_H, 1.08, 0, 0);
          }
        }
        frameLabel = '3D Camera Motion Tour';
      } else if (reelPhotos.length > 0) {
        const count = reelPhotos.length;
        const segmentLen = durationMs / count;
        const rawIdx = Math.min(count - 1, Math.floor(elapsed / segmentLen));
        const localT = Math.min(1, (elapsed - rawIdx * segmentLen) / segmentLen);
        // Smooth ease-in-out curve
        const eased =
          localT < 0.5
            ? 2 * localT * localT
            : 1 - Math.pow(-2 * localT + 2, 2) / 2;

        const path = kenBurnsPaths[rawIdx % kenBurnsPaths.length];
        const zoom = path.z0 + (path.z1 - path.z0) * eased;
        const panX = path.x0 + (path.x1 - path.x0) * eased;
        const panY = path.y0 + (path.y1 - path.y0) * eased;

        ctx.save();
        ctx.globalAlpha = 1;
        drawCoverSource(
          ctx,
          reelPhotos[rawIdx].img,
          EXPORT_VIDEO_W,
          EXPORT_VIDEO_H,
          zoom,
          panX,
          panY
        );

        // Smooth 0.35s cross-dissolve into next angle photo at end of segment
        const dissolveRatio = 0.24;
        if (count > 1 && localT > 1 - dissolveRatio) {
          const nextIdx = (rawIdx + 1) % count;
          const nextPath = kenBurnsPaths[nextIdx % kenBurnsPaths.length];
          const fadeAlpha = (localT - (1 - dissolveRatio)) / dissolveRatio;
          ctx.globalAlpha = Math.max(0, Math.min(1, fadeAlpha));
          drawCoverSource(
            ctx,
            reelPhotos[nextIdx].img,
            EXPORT_VIDEO_W,
            EXPORT_VIDEO_H,
            nextPath.z0,
            nextPath.x0,
            nextPath.y0
          );
        }
        ctx.restore();

        frameLabel = `${reelPhotos[rawIdx].label} · Motion Tour`;
      }

      // Subtle cinema vignette around frame edges
      const vig = ctx.createRadialGradient(
        EXPORT_VIDEO_W * 0.5,
        EXPORT_VIDEO_H * 0.46,
        EXPORT_VIDEO_W * 0.28,
        EXPORT_VIDEO_W * 0.5,
        EXPORT_VIDEO_H * 0.5,
        EXPORT_VIDEO_W * 0.65
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(4,5,8,0.44)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, EXPORT_VIDEO_W, EXPORT_VIDEO_H);

      // Bake the full High-End Seller About Watermark into every frame
      drawLuxurySellerWatermark(
        ctx,
        EXPORT_VIDEO_W,
        EXPORT_VIDEO_H,
        meta,
        frameLabel,
        progress
      );

      // Smooth fade-in (first 0.3s) & fade-out (last 0.35s)
      if (elapsed < 300) {
        ctx.fillStyle = `rgba(5,6,9,${1 - elapsed / 300})`;
        ctx.fillRect(0, 0, EXPORT_VIDEO_W, EXPORT_VIDEO_H);
      } else if (durationMs - elapsed < 350) {
        ctx.fillStyle = `rgba(5,6,9,${1 - Math.max(0, durationMs - elapsed) / 350})`;
        ctx.fillRect(0, 0, EXPORT_VIDEO_W, EXPORT_VIDEO_H);
      }

      if (elapsed < durationMs) {
        window.requestAnimationFrame(drawFrame);
      } else {
        resolve();
      }
    };

    window.requestAnimationFrame(drawFrame);
  });

  if (recorder.state !== 'inactive') {
    recorder.stop();
  }
  const blob = await stoppedPromise;
  if (!blob || blob.size < 2000) return null;
  return { blob, ext: mimeInfo.ext };
}

/**
 * Deduplicate gallery photo URLs while preserving labels.
 */
function dedupePhotos(photos: DownloadableMediaPhoto[]): DownloadableMediaPhoto[] {
  const seen = new Set<string>();
  const out: DownloadableMediaPhoto[] = [];
  for (const p of photos) {
    const key = p.url?.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ url: key, label: p.label || `View ${out.length + 1}` });
  }
  return out;
}

/**
 * SHOWROOM EXPORT (Photos + Additional HD Camera-Motion Video, all with Seller About Watermark)
 * Used on ALL Showroom cards when clicked: Laptops, Phones, Cars, Hotels, Resorts, Real Estate, Spatial Showrooms.
 */
export async function downloadShowroomMediaBundle(options: {
  photos: DownloadableMediaPhoto[];
  meta: SellerWatermarkMeta;
  live3DCanvas?: HTMLCanvasElement | null;
  videoDurationMs?: number;
  onProgress?: (progress: MediaDownloadProgress) => void;
}): Promise<ShowroomBundleDownloadResult> {
  const {
    photos,
    meta,
    live3DCanvas = null,
    videoDurationMs = 5800,
    onProgress,
  } = options;

  const uniquePhotos = dedupePhotos(photos);
  const sellerSlug = sanitizeSlug(meta.sellerName, 22);
  const productSlug = sanitizeSlug(meta.productTitle, 32);
  const loadedPhotos: Array<{ img: HTMLImageElement; label: string }> = [];
  let photosSaved = 0;

  // 1. Load & download every watermarked photo
  const totalPhotos = Math.max(1, uniquePhotos.length);
  for (let i = 0; i < uniquePhotos.length; i++) {
    const item = uniquePhotos[i];
    onProgress?.({
      phase: 'photos',
      percent: Math.round(((i + 0.35) / totalPhotos) * 45),
      detail: `Saving watermarked photo ${i + 1}/${uniquePhotos.length}…`,
    });

    const img = await loadImageSafe(item.url);
    if (img) {
      loadedPhotos.push({ img, label: item.label });
    }

    const blob = await renderWatermarkedPhotoBlob(
      img || (live3DCanvas && !isCanvasMostlyBlank(live3DCanvas) ? live3DCanvas : null),
      meta,
      item.label
    );
    if (blob) {
      const idxStr = String(i + 1).padStart(2, '0');
      const angleSlug = sanitizeSlug(item.label, 18);
      triggerBlobDownload(
        blob,
        `${sellerSlug}-${productSlug}-${idxStr}-${angleSlug}.jpg`
      );
      photosSaved++;
      await sleep(320);
    }
  }

  // If this is a live 3D showcase (Laptop/Phone/Car) and the 3D canvas is crisp, also save a live 3D studio hero still if < 2 photos were present
  if (
    photosSaved < 2 &&
    live3DCanvas &&
    live3DCanvas.width > 32 &&
    !isCanvasMostlyBlank(live3DCanvas)
  ) {
    const stillBlob = await renderWatermarkedPhotoBlob(
      live3DCanvas,
      meta,
      'Live 3D Showcase'
    );
    if (stillBlob) {
      triggerBlobDownload(
        stillBlob,
        `${sellerSlug}-${productSlug}-3d-studio.jpg`
      );
      photosSaved++;
      await sleep(320);
    }
  }

  // 2. Record & download the additional High-End Camera-Motion Showcase Video
  onProgress?.({
    phase: 'video',
    percent: 48,
    detail: 'Recording camera motion video…',
  });

  const videoResult = await recordLuxuryCameraMotionVideo(
    loadedPhotos,
    meta,
    live3DCanvas,
    videoDurationMs,
    (vidPct) => {
      onProgress?.({
        phase: 'video',
        percent: 48 + Math.round(vidPct * 0.5),
        detail: `Recording motion video (${vidPct}%)…`,
      });
    }
  );

  let videoSaved = false;
  let videoExt = 'webm';
  if (videoResult) {
    videoExt = videoResult.ext;
    triggerBlobDownload(
      videoResult.blob,
      `${sellerSlug}-${productSlug}-camera-motion-tour.${videoResult.ext}`
    );
    videoSaved = true;
    await sleep(250);
  }

  onProgress?.({
    phase: 'done',
    percent: 100,
    detail: videoSaved
      ? `Saved ${photosSaved} photos + 1 motion video`
      : `Saved ${photosSaved} watermarked photos`,
  });

  return { photosSaved, videoSaved, videoExt };
}

/**
 * MARKETPLACE CATALOGUE EXPORT (Watermarked Photos ONLY — NO Video)
 * Used on Marketplace Catalogue Product Details pages (ProductDetailPage & AutomotiveDetailPage).
 */
export async function downloadCatalogueWatermarkedPhotosOnly(options: {
  photos: DownloadableMediaPhoto[];
  meta: SellerWatermarkMeta;
  onProgress?: (progress: MediaDownloadProgress) => void;
}): Promise<{ photosSaved: number }> {
  const { photos, meta, onProgress } = options;
  const uniquePhotos = dedupePhotos(photos);
  const sellerSlug = sanitizeSlug(meta.sellerName, 22);
  const productSlug = sanitizeSlug(meta.productTitle, 32);
  let photosSaved = 0;

  const total = Math.max(1, uniquePhotos.length);
  for (let i = 0; i < uniquePhotos.length; i++) {
    const item = uniquePhotos[i];
    onProgress?.({
      phase: 'photos',
      percent: Math.round(((i + 0.4) / total) * 95),
      detail: `Saving watermarked photo ${i + 1}/${uniquePhotos.length}…`,
    });

    const img = await loadImageSafe(item.url);
    const blob = await renderWatermarkedPhotoBlob(img, meta, item.label);
    if (blob) {
      const idxStr = String(i + 1).padStart(2, '0');
      const angleSlug = sanitizeSlug(item.label, 18);
      triggerBlobDownload(
        blob,
        `${sellerSlug}-${productSlug}-${idxStr}-${angleSlug}.jpg`
      );
      photosSaved++;
      await sleep(320);
    }
  }

  onProgress?.({
    phase: 'done',
    percent: 100,
    detail: `Saved ${photosSaved} watermarked ${photosSaved === 1 ? 'photo' : 'photos'}`,
  });

  return { photosSaved };
}
