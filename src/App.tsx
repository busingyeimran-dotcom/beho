import React, { Suspense, startTransition, useCallback, useEffect, useState } from 'react';
import MarketplaceApp, { type ShowroomLaunchOptions } from './marketplace/App';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { BehoPageLoader, BehoServerActivityOverlay } from './components/BehoBrand';
import { BehoVideoIntroOverlay } from './components/BehoVideoIntroOverlay';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ROLE_DESTINATIONS } from './auth/apiClient';
import { ProtectedRouteGate } from './auth/ProtectedRouteGate';
import {
  applyClientSeoMeta,
  BEHO_ROUTE_CHANGE_EVENT,
  navigateToPath,
  parsePublicPathname,
  PUBLIC_INTERACTIVE_3D_SHOWROOM_IDS,
  resolveInteractive3DShowroomId,
  SITE_ORIGIN,
} from './utils/seoRouting';

// Keep the entire 3D Showroom and internal management portals cleanly split from the startup login bundle
const OptiSpaceShowroomApp = lazyWithRetry(() => import('./OptiSpaceShowroomApp'));
const LoginPage = lazyWithRetry(() => import('./auth/LoginPage'));
const EarlyAccessPortal = lazyWithRetry(() => import('./auth/EarlyAccessPortal'));
const AdminDashboard = lazyWithRetry(() => import('./dashboards/AdminDashboard'));
const TechnicalDashboard = lazyWithRetry(() => import('./dashboards/TechnicalDashboard'));
const QualityDashboard = lazyWithRetry(() => import('./dashboards/QualityDashboard'));

const ShowroomFallback: React.FC = () => (
  <BehoPageLoader fullScreen={true} label="Opening beho 3D Showroom…" />
);

const PortalFallback: React.FC = () => (
  <BehoPageLoader fullScreen={true} label="Opening BEHO Global…" />
);

type PortalKind = 'login' | 'admin' | 'technical' | 'quality' | null;

function getCurrentPortalKind(): PortalKind {
  if (typeof window === 'undefined') return null;
  const parsed = parsePublicPathname(window.location.pathname);
  if (
    parsed.kind === 'login' ||
    parsed.kind === 'admin' ||
    parsed.kind === 'technical' ||
    parsed.kind === 'quality'
  ) {
    return parsed.kind;
  }
  return null;
}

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
  // Always open directly into the animated Login Page on startup without blocking video overlays
  return false;
}

function AppShell() {
  const { user, loading, logout } = useAuth();
  const [showStartupIntro, setShowStartupIntro] = useState<boolean>(shouldShowStartupIntroOnLoad);
  const [portalKind, setPortalKind] = useState<PortalKind>(getCurrentPortalKind);
  const [showroomLaunch, setShowroomLaunch] = useState<ShowroomLaunchOptions | null>(
    getInitialInteractiveShowroomLaunch
  );

  // Sync top-level portal and interactive 3D showroom state with browser History API
  useEffect(() => {
    const syncTopLevelFromUrl = () => {
      const parsed = parsePublicPathname(window.location.pathname);
      if (
        parsed.kind === 'login' ||
        parsed.kind === 'admin' ||
        parsed.kind === 'technical' ||
        parsed.kind === 'quality'
      ) {
        startTransition(() => {
          setPortalKind(parsed.kind);
          setShowroomLaunch(null);
        });
        return;
      }

      startTransition(() => {
        setPortalKind(null);
      });

      if (parsed.kind === 'showroom') {
        const resolvedId = resolveInteractive3DShowroomId(parsed.id);
        if (resolvedId) {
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

    window.addEventListener('popstate', syncTopLevelFromUrl);
    window.addEventListener(BEHO_ROUTE_CHANGE_EVENT, syncTopLevelFromUrl);
    return () => {
      window.removeEventListener('popstate', syncTopLevelFromUrl);
      window.removeEventListener(BEHO_ROUTE_CHANGE_EVENT, syncTopLevelFromUrl);
    };
  }, []);

  // Apply unique route-specific SEO metadata when viewing a public interactive 3D showroom
  useEffect(() => {
    if (!showroomLaunch || portalKind) return;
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
      applyClientSeoMeta({
        title: '3D Showroom | BEHO Global',
        description: 'Private interactive 3D showroom on BEHO Global.',
        robots: 'noindex, nofollow',
      });
    }
  }, [showroomLaunch, portalKind]);

  useEffect(() => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflowY = '';
    document.body.style.overflowY = '';
    const isShowroom = Boolean(showroomLaunch) && !portalKind;
    document.documentElement.classList.toggle('showroom-no-scrollbar', isShowroom);
    document.body.classList.toggle('showroom-no-scrollbar', isShowroom);
    return () => {
      document.documentElement.classList.remove('showroom-no-scrollbar');
      document.body.classList.remove('showroom-no-scrollbar');
    };
  }, [showroomLaunch, portalKind]);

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

  // Redirect internal staff roles visiting non-portal root paths cleanly via effect
  useEffect(() => {
    if (loading || !user || user.mustChangePassword || portalKind) return;
    if (user.role !== 'CUSTOMER') {
      const dest = user.destination || ROLE_DESTINATIONS[user.role] || '/admin';
      if (window.location.pathname !== dest) {
        navigateToPath(dest, { replace: true });
      }
    }
  }, [loading, user, portalKind]);

  // Render dedicated role-protected management portals
  if (portalKind === 'admin') {
    return (
      <ProtectedRouteGate allowedRoles={['SUPER_ADMIN']}>
        <Suspense fallback={<PortalFallback />}>
          <AdminDashboard />
        </Suspense>
      </ProtectedRouteGate>
    );
  }

  if (portalKind === 'technical') {
    return (
      <ProtectedRouteGate allowedRoles={['TECHNICAL_ADMIN']}>
        <Suspense fallback={<PortalFallback />}>
          <TechnicalDashboard />
        </Suspense>
      </ProtectedRouteGate>
    );
  }

  if (portalKind === 'quality') {
    return (
      <ProtectedRouteGate allowedRoles={['QA_ADMIN']}>
        <Suspense fallback={<PortalFallback />}>
          <QualityDashboard />
        </Suspense>
      </ProtectedRouteGate>
    );
  }

  if (portalKind === 'login') {
    return (
      <Suspense fallback={<PortalFallback />}>
        <LoginPage />
      </Suspense>
    );
  }

  // Wait for auth session check before rendering anything so the marketplace never flashes
  if (loading) {
    return <PortalFallback />;
  }

  // Always start on the Login Page when unauthenticated or when mandatory password update is required
  if (!user || user.mustChangePassword) {
    return (
      <Suspense fallback={<PortalFallback />}>
        <LoginPage />
      </Suspense>
    );
  }

  // Internal staff roles visiting root are redirected via useEffect above
  if (user.role !== 'CUSTOMER') {
    return <PortalFallback />;
  }

  // Only the authenticated founder preview account (me@gmail.com) unlocks the live Marketplace.
  // All other signed-up / Gmail / Google / Apple members enter the Early Access Priority Portal.
  if (!user.canAccessMarketplace) {
    return (
      <Suspense fallback={<PortalFallback />}>
        <EarlyAccessPortal
          user={user}
          onLogout={async () => {
            await logout();
            navigateToPath('/', { replace: true });
          }}
        />
      </Suspense>
    );
  }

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

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
