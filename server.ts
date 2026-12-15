import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { SeoManifest } from './src/seo/catalogSeoExtractor';
import {
  injectSeoMetaIntoHtml,
  isInternalPortalPath,
  resolveServerSeoRoute,
} from './src/seo/htmlMetaInjector';
import { bootstrapPlatformDatabase } from './server/seed';
import { csrfProtection, isAllowedOrigin } from './server/security';
import { telemetryMiddleware } from './server/telemetry';
import { createAuthRouter, registerOAuthCallbackRoutes } from './server/routes/authRoutes';
import { createAdminRouter } from './server/routes/adminRoutes';
import { createTechnicalRouter } from './server/routes/technicalRoutes';
import { createQualityRouter } from './server/routes/qualityRoutes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

let cachedAiClient: { apiKey: string; client: GoogleGenAI } | null = null;

function getAiClient(apiKey: string): GoogleGenAI {
  if (cachedAiClient && cachedAiClient.apiKey === apiKey) {
    return cachedAiClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  cachedAiClient = { apiKey, client };
  return client;
}

const DATA_URL_REGEX = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/;

function parseImagePart(dataUrl: unknown, maxBytes = 6 * 1024 * 1024) {
  if (typeof dataUrl !== 'string' || !dataUrl.trim()) return null;
  const match = dataUrl.trim().match(DATA_URL_REGEX);
  if (!match) return null;
  const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
  const base64Data = match[2];
  if (base64Data.length * 0.75 > maxBytes) {
    throw new Error('Image payload exceeds 6MB limit');
  }
  return {
    inlineData: {
      mimeType,
      data: base64Data,
    },
  };
}

async function generateWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      if (i === retries || (status >= 400 && status < 500 && status !== 429)) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastError;
}

const deviceCraftSchema = {
  type: Type.OBJECT,
  properties: {
    deviceName: { type: Type.STRING, description: 'Exact product model name, e.g. Samsung Galaxy S20' },
    brand: { type: Type.STRING, description: 'Manufacturer brand e.g. Samsung, Apple, Tecno, Dell' },
    modelCode: { type: Type.STRING, description: 'Model identifier if visible in Settings e.g. SM-G981B' },
    category: { type: Type.STRING, description: 'Phones, Laptops, or Cars' },
    condition: { type: Type.STRING, description: 'Brand New, Used · Grade A, or Used · Fair/Good' },
    osFamily: {
      type: Type.STRING,
      description: 'oneui, ios, hios, android, windows, or car',
    },
    osVersionLabel: {
      type: Type.STRING,
      description: 'UI & OS version string e.g. One UI 5.1 · Android 13',
    },
    chassisColor: { type: Type.STRING, description: 'Hex color of outer metal frame e.g. #8b9bb4' },
    backColor: { type: Type.STRING, description: 'Hex color of back panel/finish e.g. #687fa3' },
    accentColor: { type: Type.STRING, description: 'Hex accent color matching wallpaper/UI' },
    cameraIslandStyle: {
      type: Type.STRING,
      description: 'vertical-pill, s24-ultra, iphone-square, circular-ring, bar-visor, laptop, or car',
    },
    cameraLensCount: { type: Type.INTEGER, description: 'Number of rear camera lenses (1-5)' },
    processor: { type: Type.STRING },
    ram: { type: Type.STRING },
    storage: { type: Type.STRING },
    display: { type: Type.STRING },
    battery: { type: Type.STRING },
    cameraSpec: { type: Type.STRING },
    mileageKm: { type: Type.STRING, description: 'For Cars: formatted mileage e.g. 68,400 km' },
    engineSpec: { type: Type.STRING, description: 'For Cars: e.g. 2.0L Turbo AWD · Automatic' },
    yearModel: { type: Type.STRING, description: 'For Cars or Laptops: model year e.g. 2019' },
    estimatedPriceUgx: { type: Type.INTEGER, description: 'Fair Uganda Shilling retail price estimate' },
    detectedApps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          matchedId: {
            type: Type.STRING,
            description:
              'One of: gallery, playstore, google, settings, phone, messages, chrome, camera, calculator, clock, notes, calendar, custom',
          },
          badgeColor: { type: Type.STRING, description: 'Hex color for app icon background' },
          category: { type: Type.STRING },
        },
        required: ['name', 'matchedId', 'badgeColor'],
      },
    },
    dockAppNames: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Up to 4 dock app names from bottom bar of home screen',
    },
    settingsItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.STRING },
        },
        required: ['label', 'value'],
      },
    },
    wearNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    refinementSummary: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'deviceName',
    'brand',
    'category',
    'osFamily',
    'osVersionLabel',
    'chassisColor',
    'backColor',
    'accentColor',
    'cameraIslandStyle',
    'cameraLensCount',
    'processor',
    'ram',
    'storage',
    'display',
    'battery',
    'cameraSpec',
    'estimatedPriceUgx',
    'detectedApps',
    'dockAppNames',
    'settingsItems',
    'refinementSummary',
  ],
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '45mb' }));
  app.use(telemetryMiddleware);

  // Initialize SQLite platform database and provision internal roles on startup
  try {
    const seeded = bootstrapPlatformDatabase(__dirname);
    const createdCount = seeded.filter((s) => s.createdNow).length;
    if (createdCount > 0) {
      console.log(`BEHO platform initialized ${createdCount} internal role account(s).`);
    }
  } catch (err) {
    console.error('Failed to bootstrap BEHO platform database:', err);
  }

  // Strict origin-checked CORS for API requests (never wildcard with credentials)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    const forwardedHost = String(req.headers['x-forwarded-host'] || '');
    if (origin && isAllowedOrigin(origin, req.headers.host, forwardedHost)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Mount Four-Role Authentication & Management APIs (with CSRF origin/header protection)
  app.use('/api/auth', csrfProtection, createAuthRouter());
  app.use('/api/admin', csrfProtection, createAdminRouter());
  app.use('/api/technical', csrfProtection, createTechnicalRouter(__dirname));
  app.use('/api/quality', csrfProtection, createQualityRouter());
  registerOAuthCallbackRoutes(app);

  // Fast browser caching for static images, fonts & 3D GLB models in BOTH dev and production
  app.use((req, res, next) => {
    if (req.method === 'GET' && /\.(?:jpg|jpeg|png|webp|svg|ico|woff2?|glb|gltf)$/i.test(req.path)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    }
    next();
  });

  // Lightweight gzip compression for larger JSON API responses (> 1.5KB)
  const sendJsonFast = (req: Request, res: Response, payload: unknown, status = 200) => {
    const jsonStr = JSON.stringify(payload);
    const accept = String(req.headers['accept-encoding'] || '');
    if (jsonStr.length > 1536 && accept.includes('gzip')) {
      zlib.gzip(Buffer.from(jsonStr), { level: 5 }, (err, gz) => {
        if (err) {
          res.status(status).type('application/json').send(jsonStr);
          return;
        }
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Length', String(gz.length));
        res.status(status).send(gz);
      });
      return;
    }
    res.status(status).type('application/json').send(jsonStr);
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.setHeader('Cache-Control', 'no-cache');
    res.json({
      ok: true,
      offlineReady: true,
      geminiConfigured,
      model: GEMINI_MODEL,
    });
  });

  app.post('/api/craft-device', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    try {
      const { category, scanImages, screenshots, userHints, glbInfo, scanTelemetry } = req.body ?? {};
      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

      const safeCategory = typeof category === 'string' && category.trim() ? category.trim().slice(0, 40) : 'Phones';
      const hintName =
        userHints && typeof userHints.name === 'string' ? userHints.name.trim().slice(0, 80) : '';
      const hintBrand =
        userHints && typeof userHints.brand === 'string' ? userHints.brand.trim().slice(0, 40) : '';
      const hintMileage =
        userHints && typeof userHints.mileage === 'string' ? userHints.mileage.trim().slice(0, 40) : '';
      const hintEngine =
        userHints && typeof userHints.engine === 'string' ? userHints.engine.trim().slice(0, 60) : '';
      const hintConditionNotes =
        userHints && typeof userHints.conditionNotes === 'string'
          ? userHints.conditionNotes.trim().slice(0, 240)
          : '';
      const hasGlbImport = glbInfo && typeof glbInfo.fileName === 'string';
      const scratchCount =
        scanTelemetry && typeof scanTelemetry.detectedScratchCount === 'number'
          ? Math.max(0, Math.round(scanTelemetry.detectedScratchCount))
          : 0;
      const synthesizedCount =
        scanTelemetry && Array.isArray(scanTelemetry.synthesizedCorners)
          ? scanTelemetry.synthesizedCorners.length
          : 0;

      parts.push({
        text: [
          'You are the OptiSpace 3D Physical-to-Virtual Hardware & OS Analyzer.',
          `Target category selected by seller: ${safeCategory}.`,
          hintName ? `Seller typed model name hint: ${hintName}.` : '',
          hintBrand ? `Seller typed brand hint: ${hintBrand}.` : '',
          hintMileage ? `Seller provided car mileage hint: ${hintMileage}.` : '',
          hintEngine ? `Seller provided car engine/trim hint: ${hintEngine}.` : '',
          hintConditionNotes ? `Seller condition/scratch notes: ${hintConditionNotes}.` : '',
          scratchCount > 0
            ? `3D Coordinate Scanner detected ${scratchCount} physical micro-scratches/scuffs across corners and body panels; log honest physical identity wear in wearNotes.`
            : '',
          synthesizedCount > 0
            ? `${synthesizedCount} blurry or uncaptured corners were auto-reconstructed cleanly from neighboring scans and color histograms.`
            : '',
          hasGlbImport
            ? `Seller also imported a 3D GLB file: "${String(glbInfo.fileName).slice(0, 80)}" (${Number(glbInfo.meshCount) || 1} meshes, ${Number(glbInfo.sizeKb) || 0} KB).`
            : '',
          'Inspect every attached camera scan image (hardware chassis, rear camera island, frame rails, corners, laptop lid, car body/scratches, condition) and every attached OS/UI screenshot:',
          '- For Phones: detect exact model (e.g. Samsung Galaxy S20), OS (One UI / iOS / HiOS / Android), lockscreen & home wallpaper styling, Settings/About specs, and all visible apps. Preserve small bezel/back scratches in wearNotes.',
          '- For Laptops: set osFamily to "windows", extract CPU/RAM/SSD/Windows edition from System/About screenshots, and list detected PC apps + dock/taskbar apps so the virtual Windows 11 system matches automatically.',
          '- For Cars: set osFamily to "car", auto-fix & standardize vehicle details (mileageKm, engineSpec, yearModel, infotainment system name in osVersionLabel, wearNotes with any minor scratches/dents spotted or scanned around the fenders/bumpers, and cockpit features) so the showroom Car Card and 3D cockpit are immediately showroom-ready.',
          'Map each detected app to the closest interactive handler in matchedId (gallery, playstore, google, settings, phone, messages, chrome, camera, calculator, clock, notes, calendar, or custom for third-party/social/utility apps).',
          'Provide 3-4 crisp refinementSummary bullets explaining the 3D coordinate sculpting, scratch preservation, card formatting, and UI crafting applied.',
        ]
          .filter(Boolean)
          .join('\n'),
      });

      const labeledImages: Array<[string, unknown]> = [
        ['PHYSICAL_SCAN_FRONT', scanImages?.front],
        ['PHYSICAL_SCAN_REAR', scanImages?.rear],
        ['PHYSICAL_SCAN_SIDE', scanImages?.side],
        ['PHYSICAL_SCAN_HERO', scanImages?.hero],
        ['SCREENSHOT_LOCKSCREEN', screenshots?.lockscreen],
        ['SCREENSHOT_HOMESCREEN_OR_DESKTOP_OR_COCKPIT', screenshots?.homescreen],
        ['SCREENSHOT_SETTINGS_OR_SPEC_SHEET', screenshots?.settings],
        ['SCREENSHOT_APPS_OR_CONDITION', screenshots?.apps],
      ];

      let imageCount = 0;
      for (const [label, value] of labeledImages) {
        const imgPart = parseImagePart(value);
        if (imgPart) {
          parts.push({ text: `Image [${label}]:` });
          parts.push(imgPart);
          imageCount++;
        }
      }

      if (imageCount === 0 && !hintName && !hasGlbImport) {
        res.status(400).json({
          error: 'Please capture 3D scan photos, import a .glb file, or upload screenshots/notes before crafting.',
        });
        return;
      }

      const ai = getAiClient(apiKey);
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: { parts },
          config: {
            responseMimeType: 'application/json',
            responseSchema: deviceCraftSchema,
            temperature: 0.2,
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty analysis response.' });
        return;
      }

      const crafted = JSON.parse(rawText);
      sendJsonFast(req, res, { ok: true, crafted });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to craft virtual device profile.';
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status) || 500
          : message.includes('exceeds 6MB')
          ? 413
          : 500;
      res.status(status).json({ error: message });
    }
  });

  // --------------------------------------------------------------------------
  // INTEGRATED MARKETPLACE API ROUTES (/api/chat, /api/image/generate, /api/marketplace-search)
  // --------------------------------------------------------------------------
  const DEFAULT_CHAT_MODEL = 'gemini-4-hydrogen';
  const ALTERNATE_CHAT_MODEL = 'gemini-3.1-flash-lite';
  const VALID_CHAT_MODELS = new Set([
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
    'gemini-4-neon',
    'gemini-4-argon',
    'gemini-4-carbon',
  ]);
  const normalizeChatModel = (requested?: string): string =>
    requested && VALID_CHAT_MODELS.has(requested) ? requested : DEFAULT_CHAT_MODEL;
  const sleepMs = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const classifyMpGeminiError = (err: any): { statusCode: number; status: string; message: string } => {
    const rawMessage = String(err?.message || '');
    const numericStatus = Number(err?.status || err?.code || 0);
    if (
      numericStatus === 429 ||
      rawMessage.includes('429') ||
      rawMessage.includes('RESOURCE_EXHAUSTED') ||
      rawMessage.toLowerCase().includes('quota')
    ) {
      return {
        statusCode: 429,
        status: 'RESOURCE_EXHAUSTED',
        message: 'Gemini API quota or rate limit was reached. Please wait a moment and try again.',
      };
    }
    if (
      numericStatus === 403 ||
      rawMessage.includes('PERMISSION_DENIED') ||
      rawMessage.includes('API_KEY_INVALID') ||
      rawMessage.includes('API key')
    ) {
      return {
        statusCode: 403,
        status: 'PERMISSION_DENIED',
        message: 'Gemini API authentication failed. Please check your configured API key.',
      };
    }
    if (numericStatus === 404 || rawMessage.includes('NOT_FOUND')) {
      return {
        statusCode: 404,
        status: 'NOT_FOUND',
        message: 'The selected Gemini model is unavailable. Please try again.',
      };
    }
    return {
      statusCode: numericStatus >= 400 && numericStatus < 600 ? numericStatus : 502,
      status: 'UPSTREAM_ERROR',
      message: 'Unable to reach the Gemini service right now. Please try again in a moment.',
    };
  };


  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }
    try {
      const {
        messages,
        systemInstruction,
        model = DEFAULT_CHAT_MODEL,
        useSearch = false,
        sellerContext,
        vehicleContext,
      } = req.body ?? {};
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required' });
        return;
      }

      let fullSystemInstruction =
        systemInstruction ||
        'You are the official Rukora Luxury Automotive AI Assistant and concierge.';
      fullSystemInstruction += `\n\nOFFICIAL RUKORA LUXURY CONCIERGE SKILLS & MULTIMODAL CAPABILITIES:\nRespond concisely and luxuriously, appending structured JSON blocks (<<<DEAL_PROPOSAL>>>, <<<URA_DUTY_BREAKDOWN>>>, <<<BESPOKE_SPEC>>>, <<<VIP_APPOINTMENT>>>, <<<TRADE_IN_ESTIMATE>>>, <<<VEHICLE_SHOWCASE>>>) with matching <<<END_...>>> tags when relevant.`;
      if (sellerContext) {
        fullSystemInstruction += `\n\nCURRENT SELLER/DEALERSHIP CONTEXT:\n- Dealership: ${sellerContext.name || 'Verified Rukora Dealer'}\n- Location: ${sellerContext.location || 'Kampala, Uganda'}\n- Rating: ${sellerContext.rating || '4.8'}\n- Contact Phone: ${sellerContext.phone || '+256 700 892 400'}`;
      }
      if (vehicleContext) {
        fullSystemInstruction += `\n\nVEHICLE OF INTEREST:\n- Model: ${vehicleContext.title || 'Vehicle'} (${vehicleContext.year || '2024'})\n- Price: ${vehicleContext.price || 'Contact for price'}\n- Specs: ${vehicleContext.fuel || ''}, ${vehicleContext.transmission || ''}, ${vehicleContext.drivetrain || ''}`;
      }

      const rawCleaned: Array<{ role: 'user' | 'model'; parts: any[] }> = [];
      for (const m of messages) {
        const role: 'user' | 'model' =
          m.role === 'model' || m.role === 'assistant' || m.sender === 'seller' || m.sender === 'ai'
            ? 'model'
            : 'user';
        const textContent = (m.content || m.text || '').trim();
        const parts: any[] = [];
        if (textContent) parts.push({ text: textContent });
        if (m.imageUrl && typeof m.imageUrl === 'string' && m.imageUrl.startsWith('data:image/')) {
          const commaIdx = m.imageUrl.indexOf(',');
          if (commaIdx !== -1) {
            const header = m.imageUrl.substring(0, commaIdx);
            const data = m.imageUrl.substring(commaIdx + 1);
            const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
            parts.push({ inlineData: { mimeType, data } });
          }
        }
        if (parts.length > 0) rawCleaned.push({ role, parts });
      }
      if (rawCleaned.length === 0) {
        rawCleaned.push({ role: 'user', parts: [{ text: `Inquiry regarding ${vehicleContext?.title || 'luxury vehicle'}` }] });
      }
      if (rawCleaned[0].role === 'model') {
        rawCleaned.unshift({ role: 'user', parts: [{ text: 'Hello, I am interested in this listing.' }] });
      }
      const contents: Array<{ role: 'user' | 'model'; parts: any[] }> = [];
      for (const turn of rawCleaned) {
        if (contents.length > 0 && contents[contents.length - 1].role === turn.role) {
          contents[contents.length - 1].parts.push(...turn.parts);
        } else {
          contents.push(turn);
        }
      }
      if (contents.length > 0 && contents[contents.length - 1].role === 'model') {
        contents.push({ role: 'user', parts: [{ text: 'Please proceed with our inquiry.' }] });
      }

      const ai = getAiClient(apiKey);
      const primaryModel = normalizeChatModel(model);
      const alternateModel = primaryModel === DEFAULT_CHAT_MODEL ? ALTERNATE_CHAT_MODEL : DEFAULT_CHAT_MODEL;
      const attempts: Array<{ model: string; withSearch: boolean }> = [{ model: primaryModel, withSearch: Boolean(useSearch) }];
      if (useSearch) attempts.push({ model: primaryModel, withSearch: false });
      if (alternateModel !== primaryModel) attempts.push({ model: alternateModel, withSearch: false });

      let replyText = '';
      let searchSources: Array<{ title: string; uri: string }> | undefined;
      let modelUsed = primaryModel;
      let lastError: any = null;

      for (let i = 0; i < attempts.length; i++) {
        const attempt = attempts[i];
        const attemptConfig: any = { systemInstruction: fullSystemInstruction };
        if (attempt.withSearch) attemptConfig.tools = [{ googleSearch: {} }];
        try {
          const response = await ai.models.generateContent({ model: attempt.model, contents, config: attemptConfig });
          replyText = response.text || '';
          modelUsed = attempt.model;
          const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
          const extractedSources = groundingChunks
            .map((chunk: any) => ({ title: chunk.web?.title || 'Google Search', uri: chunk.web?.uri || '' }))
            .filter((src: { uri: string }) => Boolean(src.uri));
          if (extractedSources.length > 0) searchSources = extractedSources;
          lastError = null;
          break;
        } catch (err: any) {
          lastError = err;
          const classified = classifyMpGeminiError(err);
          if (classified.statusCode === 403) break;
          if (attempts[i + 1]) await sleepMs(700 * (i + 1));
        }
      }

      if (lastError && !replyText) {
        const classified = classifyMpGeminiError(lastError);
        res.status(classified.statusCode).json({ error: classified.message, code: classified.statusCode, status: classified.status });
        return;
      }

      const extractSkillBlock = (text: string, tag: string): { data: any | null; cleaned: string } => {
        const regex = new RegExp(`<<<${tag}>>>([\\s\\S]*?)<<<END_${tag}>>>`, 'i');
        const match = text.match(regex);
        if (!match || !match[1]) return { data: null, cleaned: text };
        try {
          const jsonStr = match[1].trim().replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```$/, '').trim();
          return { data: JSON.parse(jsonStr), cleaned: text.replace(regex, '').trim() };
        } catch {
          return { data: null, cleaned: text };
        }
      };

      const d1 = extractSkillBlock(replyText, 'DEAL_PROPOSAL'); replyText = d1.cleaned;
      const d2 = extractSkillBlock(replyText, 'URA_DUTY_BREAKDOWN'); replyText = d2.cleaned;
      const d3 = extractSkillBlock(replyText, 'BESPOKE_SPEC'); replyText = d3.cleaned;
      const d4 = extractSkillBlock(replyText, 'VIP_APPOINTMENT'); replyText = d4.cleaned;
      const d5 = extractSkillBlock(replyText, 'TRADE_IN_ESTIMATE'); replyText = d5.cleaned;
      const d6 = extractSkillBlock(replyText, 'VEHICLE_SHOWCASE'); replyText = d6.cleaned;

      sendJsonFast(req, res, {
        reply: replyText,
        dealProposal: d1.data || undefined,
        uraBreakdown: d2.data || undefined,
        bespokeSpec: d3.data || undefined,
        vipAppointment: d4.data || undefined,
        tradeInEstimate: d5.data || undefined,
        vehicleShowcase: d6.data || undefined,
        searchSources,
        modelUsed,
      });
    } catch (error: any) {
      const classified = classifyMpGeminiError(error);
      res.status(classified.statusCode).json({ error: classified.message, code: classified.statusCode, status: classified.status });
    }
  });

  app.post('/api/image/generate', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }
    try {
      const { prompt, baseImage, aspectRatio = '1:1' } = req.body ?? {};
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }
      const ai = getAiClient(apiKey);
      const parts: any[] = baseImage
        ? [{ inlineData: { data: String(baseImage).replace(/^data:image\/\w+;base64,/, ''), mimeType: 'image/jpeg' } }, { text: prompt }]
        : [{ text: prompt }];

      let response: any;
      let modelUsed = 'gemini-nano-banana-2.1';
      try {
        response = await ai.models.generateContent({
          model: 'gemini-nano-banana-2.1',
          contents: { parts },
          config: { imageConfig: { aspectRatio: aspectRatio as any } },
        });
      } catch (bananaErr: any) {
        const classified = classifyMpGeminiError(bananaErr);
        if (classified.statusCode === 403) throw bananaErr;
        await sleepMs(600);
        modelUsed = 'gemini-3.1-flash-lite-image';
        response = await ai.models.generateContent({ model: modelUsed, contents: { parts } });
      }

      let generatedImageUrl = '';
      let caption = '';
      for (const part of response?.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData) {
          generatedImageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        } else if (part.text) {
          caption += part.text;
        }
      }
      if (!generatedImageUrl) {
        res.status(502).json({ error: 'Image generation completed without returning image data.' });
        return;
      }
      res.json({ imageUrl: generatedImageUrl, caption: caption || 'Generated with beho Luxury Studio', modelUsed });
    } catch (error: any) {
      const classified = classifyMpGeminiError(error);
      res.status(classified.statusCode).json({ error: classified.message, code: classified.statusCode, status: classified.status });
    }
  });

  app.post('/api/marketplace-search', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    try {
      const { query, catalogSummary } = req.body ?? {};
      const cleanQuery = typeof query === 'string' ? query.trim().slice(0, 220) : '';
      if (!cleanQuery) {
        res.status(400).json({ error: 'Search query is required.' });
        return;
      }

      const compactCatalog = Array.isArray(catalogSummary)
        ? catalogSummary
            .slice(0, 60)
            .map((item: any) =>
              `${String(item.id || '').slice(0, 32)} | ${String(item.title || '').slice(0, 64)} | ${String(item.department || '').slice(0, 28)} | ${String(item.price || '').slice(0, 28)}`
            )
            .join('\n')
        : '';

      const ai = getAiClient(apiKey);
      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: DEFAULT_CHAT_MODEL,
          contents: [
            `User search query in Rukora Marketplace Uganda: "${cleanQuery}"`,
            compactCatalog ? `Available marketplace catalog items (id | title | department | price):\n${compactCatalog}` : '',
            'Select the best matching item IDs (up to 8) from the catalog list above, identify the primary category, write a concise 1-2 sentence Uganda shopping insight in UGX context, and propose 3 short follow-up searches.',
          ]
            .filter(Boolean)
            .join('\n\n'),
          config: {
            systemInstruction:
              'You are Rukora Uganda AI Marketplace Search. Match user intent accurately to available catalog IDs and categories. Never invent IDs not in the provided list. Keep aiSummary crisp (max 2 sentences).',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                aiSummary: { type: Type.STRING },
                matchedCategory: { type: Type.STRING },
                recommendedIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                followUpSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['aiSummary', 'matchedCategory', 'recommendedIds', 'followUpSuggestions'],
            },
          },
        })
      );

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      sendJsonFast(req, res, {
        ok: true,
        aiSummary: typeof parsed.aiSummary === 'string' ? parsed.aiSummary : '',
        matchedCategory: typeof parsed.matchedCategory === 'string' ? parsed.matchedCategory : 'All',
        recommendedIds: Array.isArray(parsed.recommendedIds) ? parsed.recommendedIds.slice(0, 8) : [],
        followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
          ? parsed.followUpSuggestions.slice(0, 3)
          : [],
      });
    } catch (error: any) {
      const classified = classifyMpGeminiError(error);
      res.status(classified.statusCode).json({
        error: classified.message,
        code: classified.statusCode,
        status: classified.status,
      });
    }
  });

  // Automated Business Agent — Offline Knowledge Preparation Engine (Gemini used ONLY during setup & seller Q&A updates, NEVER during customer chat)
  app.post('/api/agent-prepare-knowledge', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Offline local rules remain fully functional without Gemini enrichment.',
      });
      return;
    }

    try {
      const body = req.body ?? {};
      const mode = body.mode === 'expand_qa' ? 'expand_qa' : 'prepare_package';
      const sellerId = typeof body.sellerId === 'string' ? body.sellerId.trim().slice(0, 80) : '';
      if (!sellerId) {
        res.status(400).json({ error: 'sellerId is required.' });
        return;
      }

      const ai = getAiClient(apiKey);

      if (mode === 'expand_qa') {
        const question = typeof body.question === 'string' ? body.question.trim().slice(0, 300) : '';
        const answer = typeof body.answer === 'string' ? body.answer.trim().slice(0, 800) : '';
        if (!question || !answer) {
          res.status(400).json({ error: 'Both question and answer are required.' });
          return;
        }

        const prompt = `You are a merchant knowledge-structuring engine for a Ugandan marketplace business.
Given a verified seller Q&A, generate practical phrasing variants in BOTH English and Luganda, plus a clean Luganda translation of the seller's exact verified answer.
STRICT RULES:
- NEVER add prices, discounts, warranty periods, delivery fees, stock counts, or policies not explicitly stated in the seller's answer.
- Keep variants concise and natural for Ugandan shoppers.

Seller Question: ${question}
Verified Seller Answer: ${answer}`;

        const response = await generateWithRetry(() =>
          ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  questionVariants: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  answerLg: { type: Type.STRING },
                },
                required: ['questionVariants', 'answerLg'],
              },
            },
          })
        );

        const parsed = JSON.parse((response.text ?? '{}').trim());
        sendJsonFast(req, res, {
          ok: true,
          mode: 'expand_qa',
          questionVariants: Array.isArray(parsed.questionVariants)
            ? parsed.questionVariants.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 10)
            : [],
          answerLg: typeof parsed.answerLg === 'string' ? parsed.answerLg.trim() : '',
        });
        return;
      }

      // mode === 'prepare_package'
      const profile = body.businessProfile && typeof body.businessProfile === 'object' ? body.businessProfile : null;
      const products = Array.isArray(body.products) ? body.products.slice(0, 20) : [];
      if (!profile || typeof profile.businessName !== 'string') {
        res.status(400).json({ error: 'Valid businessProfile is required.' });
        return;
      }

      const compactFacts = {
        businessName: String(profile.businessName).slice(0, 120),
        category: String(profile.category || '').slice(0, 100),
        physicalLocation: String(profile.physicalLocation || '').slice(0, 140),
        openingHours: profile.openingHours ? String(profile.openingHours).slice(0, 100) : null,
        deliveryAvailable: profile.deliveryAvailable ?? null,
        deliveryAreas: Array.isArray(profile.deliveryAreas) ? profile.deliveryAreas.slice(0, 8) : [],
        deliveryFees: profile.deliveryFees ? String(profile.deliveryFees).slice(0, 120) : null,
        paymentMethods: Array.isArray(profile.paymentMethods) ? profile.paymentMethods.slice(0, 8) : [],
        returnPolicy: profile.returnPolicy ? String(profile.returnPolicy).slice(0, 180) : null,
        warrantyPolicy: profile.warrantyPolicy ? String(profile.warrantyPolicy).slice(0, 180) : null,
        products: products.map((p: any) => ({
          productId: String(p.productId || '').slice(0, 60),
          name: String(p.name || '').slice(0, 100),
          category: String(p.category || '').slice(0, 60),
          priceFormatted: String(p.priceFormatted || '').slice(0, 40),
          condition: String(p.condition || '').slice(0, 40),
          availability: String(p.availability || '').slice(0, 30),
          specs: Array.isArray(p.specs) ? p.specs.slice(0, 5).map((s: unknown) => String(s).slice(0, 80)) : [],
        })),
      };

      const prompt = `You are an offline knowledge-pack preparation engine for a Ugandan merchant assistant.
Convert ONLY the verified merchant facts below into compact structured FAQ intents with natural English and Luganda question variants, synonyms, and grounded answer templates.

STRICT GROUNDING RULES (NON-NEGOTIABLE):
1. NEVER invent, guess, or assume any price, stock count, warranty term, delivery fee, return policy, discount, or address that is null or absent in the JSON.
2. If important merchant information is missing (null/empty), list a clear clarification prompt for the seller in missingInfoPrompts instead of inventing an answer.
3. Generate 4 to 7 high-value intents strictly derived from the provided facts.
4. Provide natural English AND Luganda question variants and answer templates.

Verified Merchant Facts JSON:
${JSON.stringify(compactFacts)}`;

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                preparedIntents: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      intent: { type: Type.STRING },
                      questionVariants: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      synonyms: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      answerTemplate: { type: Type.STRING },
                      answerTemplateLg: { type: Type.STRING },
                      requiredFields: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: [
                      'intent',
                      'questionVariants',
                      'synonyms',
                      'answerTemplate',
                      'answerTemplateLg',
                      'requiredFields',
                    ],
                  },
                },
                missingInfoPrompts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['preparedIntents', 'missingInfoPrompts'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      sendJsonFast(req, res, {
        ok: true,
        mode: 'prepare_package',
        preparedIntents: Array.isArray(parsed.preparedIntents)
          ? parsed.preparedIntents.slice(0, 10)
          : [],
        missingInfoPrompts: Array.isArray(parsed.missingInfoPrompts)
          ? parsed.missingInfoPrompts.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 8)
          : [],
      });
    } catch (error: any) {
      const classified = classifyMpGeminiError(error);
      res.status(classified.statusCode).json({
        error: classified.message,
        code: classified.statusCode,
        status: classified.status,
      });
    }
  });

  // Ensure unknown /api/* endpoints return 404 JSON and never fall through to React HTML.
  app.all('/api/*', (req: Request, res: Response) => {
    res.status(404).json({
      error: 'API endpoint not found',
      path: req.path,
    });
  });

  // Explicit technical SEO file routes registered BEFORE static middleware and SPA fallback
  // so Googlebot and browsers always receive XML/plain text (or 404 if missing), never index.html.
  const seoStaticDir =
    process.env.NODE_ENV === 'production'
      ? path.resolve(__dirname, 'dist')
      : path.resolve(__dirname, 'public');

  const sendSeoStaticFile =
    (filename: string, contentType: string) => (_req: Request, res: Response) => {
      const filePath = path.join(seoStaticDir, filename);
      if (!fs.existsSync(filePath)) {
        res.status(404).setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        return res.send(`${filename} not found`);
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(filePath, (err) => {
        if (err && !res.headersSent) {
          res.status(404).setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.send(`${filename} not found`);
        }
      });
    };

  app.get('/sitemap.xml', sendSeoStaticFile('sitemap.xml', 'application/xml; charset=utf-8'));
  app.get('/robots.txt', sendSeoStaticFile('robots.txt', 'text/plain; charset=utf-8'));

  // Never expose internal build-time SEO manifest JSON publicly
  app.get('/seo-manifest.json', (_req: Request, res: Response) => {
    res.status(404).setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send('Not Found');
  });

  const STATIC_ASSET_EXT_REGEX =
    /\.(?:js|mjs|cjs|css|map|png|jpe?g|webp|gif|svg|ico|avif|woff2?|ttf|otf|mp4|webm|glb|gltf|json|webmanifest|txt|xml)$/i;

  if (process.env.NODE_ENV !== 'production') {
    let devSeoManifest: SeoManifest | null = null;
    try {
      const { generateSeoManifestFromSource } = await import('./src/seo/seoManifestBuilder');
      devSeoManifest = await generateSeoManifestFromSource(__dirname);
    } catch (err) {
      const builtManifestPath = path.resolve(__dirname, 'dist', 'seo-manifest.json');
      if (fs.existsSync(builtManifestPath)) {
        try {
          devSeoManifest = JSON.parse(fs.readFileSync(builtManifestPath, 'utf8')) as SeoManifest;
        } catch {
          devSeoManifest = null;
        }
      } else {
        console.warn('SEO manifest generation skipped in dev:', err);
      }
    }

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next) => {
      if (req.path.startsWith('/@') || STATIC_ASSET_EXT_REGEX.test(req.path)) {
        res.status(404).setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.send('Not Found');
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const { status, meta } = resolveServerSeoRoute(devSeoManifest, req.path);
        const html = injectSeoMetaIntoHtml(transformed, meta);
        res.status(status);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        if (isInternalPortalPath(req.path)) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        if (req.method === 'HEAD') {
          res.setHeader('Content-Length', String(Buffer.byteLength(html, 'utf8')));
          return res.end();
        }
        return res.send(html);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const distIndexHtmlPath = path.join(distPath, 'index.html');
    const distSeoManifestPath = path.join(distPath, 'seo-manifest.json');

    let prodSeoManifest: SeoManifest | null = null;
    if (fs.existsSync(distSeoManifestPath)) {
      try {
        prodSeoManifest = JSON.parse(fs.readFileSync(distSeoManifestPath, 'utf8')) as SeoManifest;
      } catch (err) {
        console.warn('Failed to parse dist/seo-manifest.json:', err);
      }
    }

    const indexHtmlTemplate = fs.existsSync(distIndexHtmlPath)
      ? fs.readFileSync(distIndexHtmlPath, 'utf8')
      : '';

    const COMPRESSIBLE_EXTS = new Set(['.js', '.mjs', '.css', '.svg', '.json', '.glb']);
    const MIME_TYPES: Record<string, string> = {
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json; charset=utf-8',
      '.glb': 'model/gltf-binary',
    };
    const compressedCache = new Map<string, { mtimeMs: number; encoding: 'br' | 'gzip'; body: Buffer }>();

    // Lossless on-the-fly Brotli/Gzip compression with in-memory caching for JS/CSS/SVG/JSON/GLB
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const rawUrlPath = req.path;
      const ext = path.extname(rawUrlPath).toLowerCase();
      if (!COMPRESSIBLE_EXTS.has(ext)) return next();

      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      const encoding: 'br' | 'gzip' | null = acceptEncoding.includes('br')
        ? 'br'
        : acceptEncoding.includes('gzip')
        ? 'gzip'
        : null;
      if (!encoding) return next();

      const candidatePath = path.resolve(distPath, `.${rawUrlPath}`);
      if (!candidatePath.startsWith(distPath + path.sep)) {
        return next();
      }

      fs.stat(candidatePath, (statErr, stat) => {
        if (statErr || !stat.isFile() || stat.size < 1024 || stat.size > 6 * 1024 * 1024) {
          return next();
        }
        const cacheKey = `${candidatePath}:${encoding}`;
        const cached = compressedCache.get(cacheKey);
        const sendCompressed = (buf: Buffer) => {
          res.setHeader('Content-Encoding', encoding);
          res.setHeader('Vary', 'Accept-Encoding');
          res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
          if (rawUrlPath.startsWith('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
          res.setHeader('Content-Length', String(buf.length));
          if (req.method === 'HEAD') {
            res.status(200).end();
          } else {
            res.status(200).send(buf);
          }
        };

        if (cached && cached.mtimeMs === stat.mtimeMs) {
          return sendCompressed(cached.body);
        }

        fs.readFile(candidatePath, (readErr, rawBuf) => {
          if (readErr) return next();
          const done = (compErr: Error | null, compBuf: Buffer) => {
            if (compErr) return next();
            if (compressedCache.size > 64) {
              compressedCache.clear();
            }
            compressedCache.set(cacheKey, { mtimeMs: stat.mtimeMs, encoding, body: compBuf });
            sendCompressed(compBuf);
          };
          if (encoding === 'br') {
            zlib.brotliCompress(
              rawBuf,
              { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } },
              done
            );
          } else {
            zlib.gzip(rawBuf, { level: 6 }, done);
          }
        });
      });
    });

    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '7d',
        etag: true,
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.get('*', (req: Request, res: Response) => {
      if (STATIC_ASSET_EXT_REGEX.test(req.path)) {
        res.status(404).setHeader('Content-Type', 'text/plain; charset=utf-8');
        return res.send('Not Found');
      }
      const { status, meta } = resolveServerSeoRoute(prodSeoManifest, req.path);
      const html = indexHtmlTemplate
        ? injectSeoMetaIntoHtml(indexHtmlTemplate, meta)
        : '';
      res.status(status);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      if (isInternalPortalPath(req.path) || (req.hostname && req.hostname.endsWith('.onrender.com'))) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      }
      if (req.method === 'HEAD') {
        res.setHeader('Content-Length', String(Buffer.byteLength(html, 'utf8')));
        return res.end();
      }
      return res.send(html);
    });
  }

  const server = http.createServer(app);
  // Tune HTTP keep-alive for snappy connection reuse across images, chunks, and API calls
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  let listenAttempts = 0;
  const MAX_LISTEN_RETRIES = 8;

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && listenAttempts < MAX_LISTEN_RETRIES) {
      listenAttempts += 1;
      const delayMs = Math.min(2000, 350 * listenAttempts);
      console.warn(
        `Port ${PORT} busy during restart (attempt ${listenAttempts}/${MAX_LISTEN_RETRIES}); retrying in ${delayMs}ms...`
      );
      setTimeout(() => {
        try {
          server.close();
        } catch {
          // Ignore if not yet listening
        }
        server.listen(PORT, '0.0.0.0');
      }, delayMs);
      return;
    }
    console.error(`Server failed to listen on port ${PORT}:`, err);
    process.exit(1);
  });

  server.on('listening', () => {
    console.log(`beho Full-Stack Marketplace listening on http://0.0.0.0:${PORT}`);
  });

  let shuttingDown = false;
  const gracefulShutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    try {
      server.closeIdleConnections?.();
      server.closeAllConnections?.();
      server.close(() => {
        process.exit(0);
      });
    } catch {
      process.exit(0);
    }
    const forceExit = setTimeout(() => process.exit(0), 600);
    forceExit.unref?.();
  };

  process.once('SIGTERM', gracefulShutdown);
  process.once('SIGINT', gracefulShutdown);

  server.listen(PORT, '0.0.0.0');
}

startServer();
