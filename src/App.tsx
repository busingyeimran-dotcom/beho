import React, { Suspense, startTransition, useCallback, useEffect, useState } from 'react';
import MarketplaceApp, { type ShowroomLaunchOptions } from './marketplace/App';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { BehoPageLoader, BehoServerActivityOverlay } from './components/BehoBrand';
import { BehoVideoIntroOverlay } from './components/BehoVideoIntroOverlay';
import {
  applyClientSeoMeta,
  BEHO_ROUTE_CHANGE_EVENT,
  navigateToPath,
  parsePublicPathname,
  PUBLIC_INTERACTIVE_3D_SHOWROOM_IDS,
  resolveInteractive3DShowroomId,
  SITE_ORIGIN,
} from './utils/seoRouting';

// Keep the entire 3D Showroom (Three.js, motion/react, OS simulators, phone catalog)
// completely off the initial Marketplace startup path so the home page opens immediately.
const OptiSpaceShowroomApp = lazyWithRetry(() => import('./OptiSpaceShowroomApp'));

const ShowroomFallback: React.FC = () => (
  <BehoPageLoader fullScreen={true} label="Opening beho 3D Showroom…" />
);

const INTERACTIVE_SHOWROOM_SEO_TITLES: Record<string, { name: string; summary: string }> = {
  's24-ultra': {
    name: 'Samsung Galaxy S24 Ultra',
    summary: 'Inspect Samsung Galaxy S24 Ultra in interactive 3D with live OS preview and customizer on BEHO Global.',
  },
  'iphone-11-pro-max': {
    name: 'iPhone 11 Pro Max',
    summary: 'Inspect iPhone 11 Pro Max in interactive 3D with verified hardware audit and live iOS preview on BEHO Global.',
  },
  'tecno-camon-20': {
    name: 'Tecno Camon 20 (Used)',
    summary: 'Inspect Tecno Camon 20 in interactive 3D with condition diagnostics and transparent wear notes on BEHO Global.',
  },
  'hike-notebook': {
    name: 'Hike ProBook 14 Notebook',
    summary: 'Inspect Hike ProBook 14 Notebook in interactive 3D with live workspace preview on BEHO Global.',
  },
  'dell-gen10': {
    name: 'Laptop Dell XPS (10th Gen)',
    summary: 'Inspect Laptop Dell XPS (10th Gen) in interactive 3D with hardware health diagnostics on BEHO Global.',
  },
  'used-mercedes': {
    name: '2019 Mercedes-Benz C300 (Used)',
    summary: 'Inspect 2019 Mercedes-Benz C300 in interactive 3D with exterior inspection points and customizer on BEHO Global.',
  },
  'used-toyota': {
    name: '2018 Toyota Harrier Premium (Used)',
    summary: 'Inspect 2018 Toyota Harrier Premium in interactive 3D with inspection radar and dealer details on BEHO Global.',
  },
};

function getInitialInteractiveShowroomLaunch(): ShowroomLaunchOptions | null {
  if (typeof window === 'undefined') return null;
  const parsed = parsePublicPathname(window.location.pathname);
  if (parsed.kind === 'showroom') {
    const resolvedId = resolveInteractive3DShowroomId(parsed.id);
    if (resolvedId) {
      return { productId: resolvedId };
    }
  }
  return null;
}

function shouldShowStartupIntroOnLoad(): boolean {
  if (typeof window === 'undefined') return true;
  const parsed = parsePublicPathname(window.location.pathname);
  const hasHash = Boolean(window.location.hash && window.location.hash !== '#' && window.location.hash !== '#home');
  // Preserve startup intro on homepage launch; allow direct deep SEO links to render content immediately
  return parsed.kind === 'home' && !hasHash;
}

export default function App() {
  const [showStartupIntro, setShowStartupIntro] = useState<boolean>(shouldShowStartupIntroOnLoad);
  const [showroomLaunch, setShowroomLaunch] = useState<ShowroomLaunchOptions | null>(
    getInitialInteractiveShowroomLaunch
  );

  // Sync top-level interactive 3D showroom state with browser History API (Back/Forward & deep URLs)
  useEffect(() => {
    const syncInteractiveShowroomFromUrl = () => {
      const parsed = parsePublicPathname(window.location.pathname);
      if (parsed.kind === 'showroom') {
        const resolvedId = resolveInteractive3DShowroomId(parsed.id);
        if (resolvedId) {
          // Canonicalize live-3D fy-* aliases to their primary /showroom/:id URL
          if (parsed.id !== resolvedId) {
            navigateToPath(`/showroom/${encodeURIComponent(resolvedId)}`, {
              replace: true,
              silent: true,
            });
          }
          startTransition(() => {
            setShowroomLaunch({ productId: resolvedId });
          });
          return;
        }
      }
      startTransition(() => {
        setShowroomLaunch((prev) => (prev?.openReferenceSellerProfile ? prev : null));
      });
    };

    window.addEventListener('popstate', syncInteractiveShowroomFromUrl);
    window.addEventListener(BEHO_ROUTE_CHANGE_EVENT, syncInteractiveShowroomFromUrl);
    return () => {
      window.removeEventListener('popstate', syncInteractiveShowroomFromUrl);
      window.removeEventListener(BEHO_ROUTE_CHANGE_EVENT, syncInteractiveShowroomFromUrl);
    };
  }, []);

  // Apply unique route-specific SEO metadata when viewing a public interactive 3D showroom
  useEffect(() => {
    if (!showroomLaunch) return;
    if (showroomLaunch.openReferenceSellerProfile) {
      applyClientSeoMeta({
        title: 'Showroom Seller Details | BEHO Global',
        description: 'View verified showroom seller details on BEHO Global.',
        robots: 'noindex, nofollow',
      });
      return;
    }
    const id = showroomLaunch.productId || 's24-ultra';
    const meta = INTERACTIVE_SHOWROOM_SEO_TITLES[id];
    if (meta && PUBLIC_INTERACTIVE_3D_SHOWROOM_IDS.has(id)) {
      applyClientSeoMeta({
        title: `${meta.name} — Interactive 3D Showroom | BEHO Global`,
        description: meta.summary,
        canonical: `${SITE_ORIGIN}/showroom/${encodeURIComponent(id)}`,
        robots: 'index, follow',
        ogType: 'product',
      });
    } else {
      // Browser-local user-added 3D showroom — keep private / non-indexed
      applyClientSeoMeta({
        title: '3D Showroom | BEHO Global',
        description: 'Private interactive 3D showroom on BEHO Global.',
        robots: 'noindex, nofollow',
      });
    }
  }, [showroomLaunch]);

  useEffect(() => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflowY = '';
    document.body.style.overflowY = '';
    const isShowroom = Boolean(showroomLaunch);
    document.documentElement.classList.toggle('showroom-no-scrollbar', isShowroom);
    document.body.classList.toggle('showroom-no-scrollbar', isShowroom);
    return () => {
      document.documentElement.classList.remove('showroom-no-scrollbar');
      document.body.classList.remove('showroom-no-scrollbar');
    };
  }, [showroomLaunch]);

  const handleOpen3DShowroom = useCallback((options?: ShowroomLaunchOptions) => {
    const nextOptions = { ...(options ?? {}) };
    const resolvedPublicId =
      !nextOptions.openReferenceSellerProfile && nextOptions.productId
        ? resolveInteractive3DShowroomId(nextOptions.productId)
        : null;

    if (resolvedPublicId) {
      nextOptions.productId = resolvedPublicId;
      navigateToPath(`/showroom/${encodeURIComponent(resolvedPublicId)}`, { silent: true });
    }

    startTransition(() => {
      setShowroomLaunch(nextOptions);
    });
    window.scrollTo({ top: 0 });
  }, []);

  const handleBackToMarketplace = useCallback(() => {
    const parsed = parsePublicPathname(window.location.pathname);
    startTransition(() => {
      setShowroomLaunch(null);
    });
    if (parsed.kind === 'showroom') {
      navigateToPath('/showrooms');
    }
    window.scrollTo({ top: 0 });
  }, []);

  const handleFinishIntro = useCallback(() => {
    setShowStartupIntro(false);
  }, []);

  if (showroomLaunch) {
    let iphoneThemeActive = false;
    try {
      iphoneThemeActive =
        window.localStorage.getItem('optispace_showroom_iphone_theme') === '1';
    } catch {
      iphoneThemeActive = false;
    }

    return (
      <div
        className={`showroom-no-scrollbar min-h-screen w-full ${
          iphoneThemeActive ? 'showroom-iphone-theme' : ''
        }`}
      >
        {showStartupIntro && <BehoVideoIntroOverlay onComplete={handleFinishIntro} />}
        <BehoServerActivityOverlay />
        <Suspense fallback={<ShowroomFallback />}>
          <OptiSpaceShowroomApp
            launchOptions={showroomLaunch}
            onBackToMarketplace={handleBackToMarketplace}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f8f6f1] dark:bg-[#07090e] relative overflow-x-clip transition-colors duration-200">
      {showStartupIntro && <BehoVideoIntroOverlay onComplete={handleFinishIntro} />}
      <BehoServerActivityOverlay />
      <MarketplaceApp onOpen3DShowroom={handleOpen3DShowroom} />
    </div>
  );
}
