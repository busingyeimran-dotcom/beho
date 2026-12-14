import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './marketplace/components/ErrorBoundary.tsx';
import './index.css';

// Signal to the startup watchdog in index.html that the app bundle loaded cleanly
(window as unknown as { __RKR_MOUNTED__?: boolean }).__RKR_MOUNTED__ = true;
try {
  sessionStorage.removeItem('rkr_boot_retry_once');
} catch {
  // ignore
}

// Tier-1 Google Maps Platform quota & auth failure listener
(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
