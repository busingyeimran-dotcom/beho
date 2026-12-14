import React, { Suspense, startTransition, useCallback, useEffect, useState } from 'react';
import MarketplaceApp, { type ShowroomLaunchOptions } from './marketplace/App';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { BehoPageLoader, BehoServerActivityOverlay } from './components/BehoBrand';
import { BehoVideoIntroOverlay } from './components/BehoVideoIntroOverlay';

// Keep the entire 3D Showroom (Three.js, motion/react, OS simulators, phone catalog)
// completely off the initial Marketplace startup path so the home page opens immediately.
const OptiSpaceShowroomApp = lazyWithRetry(() => import('./OptiSpaceShowroomApp'));

const ShowroomFallback: React.FC = () => (
  <BehoPageLoader fullScreen={true} label="Opening beho 3D Showroom…" />
);

export default function App() {
  const [showStartupIntro, setShowStartupIntro] = useState(true);
  const [showroomLaunch, setShowroomLaunch] = useState<ShowroomLaunchOptions | null>(null);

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
    startTransition(() => {
      setShowroomLaunch({ ...(options ?? {}) });
    });
    window.scrollTo({ top: 0 });
  }, []);

  const handleBackToMarketplace = useCallback(() => {
    startTransition(() => {
      setShowroomLaunch(null);
    });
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
