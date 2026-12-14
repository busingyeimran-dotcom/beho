export type StudioBackgroundId =
  | 'obsidian'
  | 'titanium-mist'
  | 'midnight-aurora'
  | 'golden-hour'
  | 'tokyo-neon'
  | 'warm-sand'
  | 'alpine-frost';

export interface StudioBackgroundPreset {
  id: StudioBackgroundId;
  name: string;
  subtitle: string;
  isLight: boolean;
  swatchGradient: string;
  backdropCss: string;
  ambientGlowCss: string;
  // Real-time 3D scene lighting & atmosphere targets (smoothly lerped in 0ms with zero WebGL rebuild)
  lighting: {
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    keyColor: number;
    keyIntensity: number;
    rimColor: number;
    rimIntensity: number;
    fillColor: number;
    fillIntensity: number;
    envIntensity: number;
    exposure: number;
    shadowOpacity: number;
    haloColor: number;
    haloOpacity: number;
  };
}

export const STUDIO_BACKGROUNDS: StudioBackgroundPreset[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    subtitle: 'Dark Studio',
    isLight: false,
    swatchGradient: 'linear-gradient(135deg, #1b2234 0%, #090c14 55%, #04060c 100%)',
    backdropCss:
      'radial-gradient(ellipse 72% 62% at 50% 48%, #131a2c 0%, #080b14 58%, #04060c 100%)',
    ambientGlowCss:
      'radial-gradient(circle 42% at 50% 52%, rgba(148, 163, 184, 0.12) 0%, rgba(15, 23, 42, 0) 72%)',
    lighting: {
      hemiSky: 0xebe5da,
      hemiGround: 0x1a1815,
      hemiIntensity: 0.72,
      keyColor: 0xfff6e9,
      keyIntensity: 1.15,
      rimColor: 0xd9d2c7,
      rimIntensity: 0.85,
      fillColor: 0xebe5dc,
      fillIntensity: 0.52,
      envIntensity: 0.45,
      exposure: 0.96,
      shadowOpacity: 0.65,
      haloColor: 0x94a3b8,
      haloOpacity: 0.14,
    },
  },
  {
    id: 'titanium-mist',
    name: 'Titanium Mist',
    subtitle: 'Light Gallery',
    isLight: true,
    swatchGradient: 'linear-gradient(135deg, #f4f6fa 0%, #dce2ec 55%, #b9c3d2 100%)',
    backdropCss:
      'radial-gradient(ellipse 80% 70% at 50% 44%, #f6f8fb 0%, #e1e6ee 58%, #c7d0dc 100%)',
    ambientGlowCss:
      'radial-gradient(circle 48% at 50% 38%, rgba(255, 255, 255, 0.72) 0%, rgba(226, 232, 240, 0) 70%)',
    lighting: {
      hemiSky: 0xffffff,
      hemiGround: 0xcbd5e1,
      hemiIntensity: 1.08,
      keyColor: 0xffffff,
      keyIntensity: 1.38,
      rimColor: 0xe2e8f0,
      rimIntensity: 0.95,
      fillColor: 0xf1f5f9,
      fillIntensity: 0.76,
      envIntensity: 0.64,
      exposure: 1.04,
      shadowOpacity: 0.36,
      haloColor: 0x475569,
      haloOpacity: 0.12,
    },
  },
  {
    id: 'midnight-aurora',
    name: 'Aurora',
    subtitle: 'Nordic Glow',
    isLight: false,
    swatchGradient: 'linear-gradient(135deg, #10b981 0%, #0e7490 48%, #071324 100%)',
    backdropCss:
      'radial-gradient(ellipse 78% 64% at 50% 46%, #0d323e 0%, #081a28 54%, #040914 100%)',
    ambientGlowCss:
      'radial-gradient(ellipse 55% 42% at 62% 26%, rgba(45, 212, 191, 0.22) 0%, rgba(14, 165, 233, 0.08) 46%, rgba(4, 9, 20, 0) 76%)',
    lighting: {
      hemiSky: 0xa7f3d0,
      hemiGround: 0x0b1726,
      hemiIntensity: 0.78,
      keyColor: 0xe0f2fe,
      keyIntensity: 1.18,
      rimColor: 0x34d399,
      rimIntensity: 1.15,
      fillColor: 0x38bdf8,
      fillIntensity: 0.62,
      envIntensity: 0.5,
      exposure: 0.98,
      shadowOpacity: 0.68,
      haloColor: 0x2dd4bf,
      haloOpacity: 0.28,
    },
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    subtitle: 'Warm Lounge',
    isLight: false,
    swatchGradient: 'linear-gradient(135deg, #f59e0b 0%, #78350f 52%, #1a100b 100%)',
    backdropCss:
      'radial-gradient(ellipse 76% 64% at 50% 48%, #3c2416 0%, #1d120c 56%, #0c0705 100%)',
    ambientGlowCss:
      'radial-gradient(ellipse 54% 44% at 38% 30%, rgba(251, 191, 36, 0.2) 0%, rgba(217, 119, 6, 0.08) 45%, rgba(12, 7, 5, 0) 74%)',
    lighting: {
      hemiSky: 0xfde68a,
      hemiGround: 0x24140b,
      hemiIntensity: 0.76,
      keyColor: 0xffd79b,
      keyIntensity: 1.32,
      rimColor: 0xf59e0b,
      rimIntensity: 1.05,
      fillColor: 0xcbd5e1,
      fillIntensity: 0.48,
      envIntensity: 0.48,
      exposure: 1.0,
      shadowOpacity: 0.66,
      haloColor: 0xfbbf24,
      haloOpacity: 0.24,
    },
  },
  {
    id: 'tokyo-neon',
    name: 'Cyber Neon',
    subtitle: 'Violet Rim',
    isLight: false,
    swatchGradient: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 50%, #100820 100%)',
    backdropCss:
      'radial-gradient(ellipse 74% 62% at 50% 48%, #22123d 0%, #110a24 56%, #070412 100%)',
    ambientGlowCss:
      'radial-gradient(ellipse 52% 40% at 68% 34%, rgba(168, 85, 247, 0.24) 0%, rgba(56, 189, 248, 0.1) 48%, rgba(7, 4, 18, 0) 76%)',
    lighting: {
      hemiSky: 0xc4b5fd,
      hemiGround: 0x0f0820,
      hemiIntensity: 0.74,
      keyColor: 0xe0e7ff,
      keyIntensity: 1.12,
      rimColor: 0xc084fc,
      rimIntensity: 1.32,
      fillColor: 0x38bdf8,
      fillIntensity: 0.76,
      envIntensity: 0.52,
      exposure: 0.99,
      shadowOpacity: 0.7,
      haloColor: 0xa855f7,
      haloOpacity: 0.3,
    },
  },
  {
    id: 'warm-sand',
    name: 'Travertine',
    subtitle: 'Warm Stone',
    isLight: true,
    swatchGradient: 'linear-gradient(135deg, #f8f2e8 0%, #e2d5c1 55%, #bfa98e 100%)',
    backdropCss:
      'radial-gradient(ellipse 80% 70% at 50% 44%, #f7f2ea 0%, #e4d9c8 58%, #cbbba4 100%)',
    ambientGlowCss:
      'radial-gradient(circle 48% at 50% 36%, rgba(255, 250, 240, 0.7) 0%, rgba(214, 198, 174, 0) 72%)',
    lighting: {
      hemiSky: 0xfff8eb,
      hemiGround: 0xc2b29b,
      hemiIntensity: 1.02,
      keyColor: 0xfff3dc,
      keyIntensity: 1.35,
      rimColor: 0xf5e6cc,
      rimIntensity: 0.92,
      fillColor: 0xfdf6ec,
      fillIntensity: 0.72,
      envIntensity: 0.6,
      exposure: 1.02,
      shadowOpacity: 0.38,
      haloColor: 0x786754,
      haloOpacity: 0.14,
    },
  },
  {
    id: 'alpine-frost',
    name: 'Alpine Frost',
    subtitle: 'Ice Loft',
    isLight: false,
    swatchGradient: 'linear-gradient(135deg, #7dd3fc 0%, #1e3a5f 52%, #091321 100%)',
    backdropCss:
      'radial-gradient(ellipse 76% 64% at 50% 46%, #1b3452 0%, #0f1f34 56%, #070f1c 100%)',
    ambientGlowCss:
      'radial-gradient(ellipse 56% 42% at 50% 24%, rgba(186, 230, 253, 0.24) 0%, rgba(56, 189, 248, 0.08) 46%, rgba(7, 15, 28, 0) 76%)',
    lighting: {
      hemiSky: 0xe0f2fe,
      hemiGround: 0x102033,
      hemiIntensity: 0.86,
      keyColor: 0xf0f9ff,
      keyIntensity: 1.24,
      rimColor: 0x7dd3fc,
      rimIntensity: 1.14,
      fillColor: 0xbae6fd,
      fillIntensity: 0.64,
      envIntensity: 0.56,
      exposure: 1.0,
      shadowOpacity: 0.56,
      haloColor: 0x7dd3fc,
      haloOpacity: 0.24,
    },
  },
];

export function getStudioBackground(id: StudioBackgroundId = 'obsidian'): StudioBackgroundPreset {
  return STUDIO_BACKGROUNDS.find((bg) => bg.id === id) || STUDIO_BACKGROUNDS[0];
}
