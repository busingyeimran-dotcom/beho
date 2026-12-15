import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { useAuth } from './AuthContext';
import { ApiError, apiRequest, resolveApiUrl, ROLE_DESTINATIONS } from './apiClient';
import { signInWithGooglePopup } from './googleAuth';
import {
  CinematicAuthStage,
  MobileAuthStage,
  SHOWROOM_EDITORIAL_SLIDES,
} from './CinematicAuthStage';
import { GoldenParticleWave } from './GoldenParticleWave';
import { EarlyAccessPortal } from './EarlyAccessPortal';
import { applyClientSeoMeta, navigateToPath } from '../utils/seoRouting';

type AuthViewMode = 'signin' | 'register' | 'recovery' | 'force-password' | 'staff-claim';
type SocialProvider = 'google' | 'apple';

interface UnclaimedStaffAccount {
  email: string;
  role: string;
  portalLabel: string;
  destination: string;
}

const COUNTRIES = [
  'Uganda',
  'Kenya',
  'Tanzania',
  'Rwanda',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'South Africa',
  'Nigeria',
  'Other',
];

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.29 14.29A7.18 7.18 0 0 1 4.91 12c0-.79.14-1.56.38-2.29V6.61H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
    />
  </svg>
);

const AppleMark: React.FC<{ className?: string }> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

export const LoginPage: React.FC = () => {
  const {
    user,
    loading,
    refreshUser,
    login,
    register,
    claimStaffAccount,
    loginWithGoogleToken,
    logout,
    changePassword,
    requestReset,
    resetPassword,
  } = useAuth();

  const [mode, setMode] = useState<AuthViewMode>('signin');
  const [swipePulseKey, setSwipePulseKey] = useState(0);
  const [justRegistered, setJustRegistered] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [cardPointer, setCardPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 30,
    active: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<SocialProvider | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // OAuth popup tracking
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  // Sign-in form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Customer registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regCountry, setRegCountry] = useState('Uganda');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Password recovery state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [showTokenReset, setShowTokenReset] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);

  // Mandatory first-login staff password rotation state
  const [currentTempPassword, setCurrentTempPassword] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [confirmStaffPassword, setConfirmStaffPassword] = useState('');
  const [showForcePasswords, setShowForcePasswords] = useState(false);

  // First-run staff activation state (only active on fresh deployments without server env secrets)
  const [unclaimedStaff, setUnclaimedStaff] = useState<UnclaimedStaffAccount[]>([]);
  const [claimEmail, setClaimEmail] = useState('admin@behoglobal.com');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimConfirmPassword, setClaimConfirmPassword] = useState('');
  const [showClaimPasswords, setShowClaimPasswords] = useState(false);

  useEffect(() => {
    let active = true;
    void apiRequest<{ ok: boolean; unclaimedStaff: UnclaimedStaffAccount[] }>(
      '/api/auth/staff-setup-status'
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.unclaimedStaff) ? res.unclaimedStaff : [];
        setUnclaimedStaff(list);
        if (list.length > 0) {
          setClaimEmail(list[0].email);
        }
      })
      .catch(() => {
        // Silent — normal deployments with claimed accounts or env secrets need no claim banner
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-rotate platform editorial descriptions on left showcase + mobile header
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SHOWROOM_EDITORIAL_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  const stopOAuthPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const routeAuthenticatedUser = useCallback((authedUser: NonNullable<typeof user>) => {
    if (authedUser.mustChangePassword) {
      setMode('force-password');
      return;
    }
    // Staff portals route straight to their authorized dashboards
    if (authedUser.role !== 'CUSTOMER') {
      navigateToPath(authedUser.destination || ROLE_DESTINATIONS[authedUser.role] || '/admin');
      return;
    }
    // Founder preview account (me@gmail.com) opens default marketplace homepage
    if (authedUser.canAccessMarketplace) {
      navigateToPath('/');
      return;
    }
    // All other early-access customer accounts stay in the Early Access Priority Portal
    setJustRegistered(true);
  }, []);

  const finalizeAuthenticatedSession = useCallback(async () => {
    const authedUser = await refreshUser();
    if (!authedUser) return false;
    routeAuthenticatedUser(authedUser);
    return true;
  }, [refreshUser, routeAuthenticatedUser]);

  useEffect(() => {
    const handleOAuthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      const data = event.data as { type?: string; error?: string } | null;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'OAUTH_AUTH_SUCCESS') {
        stopOAuthPolling();
        popupRef.current = null;
        setOauthLoading(null);
        setErrorMsg(null);
        void finalizeAuthenticatedSession();
      } else if (data.type === 'OAUTH_AUTH_ERROR') {
        stopOAuthPolling();
        popupRef.current = null;
        setOauthLoading(null);
        setErrorMsg(data.error || 'Social sign-in could not be completed. Please try again.');
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => {
      window.removeEventListener('message', handleOAuthMessage);
      stopOAuthPolling();
    };
  }, [finalizeAuthenticatedSession, stopOAuthPolling]);

  useEffect(() => {
    applyClientSeoMeta({
      title:
        mode === 'register'
          ? 'Create an Account — BEHO Global'
          : mode === 'recovery'
          ? 'Recover Password — BEHO Global'
          : mode === 'force-password'
          ? 'Update Security Password — BEHO Global'
          : mode === 'staff-claim'
          ? 'Activate Staff Portal — BEHO Global'
          : 'Sign in to BEHO — BEHO Global',
      description:
        'Your world of immersive showrooms awaits. Sign in or register for first-priority access to BEHO Global.',
      robots: 'noindex, nofollow',
    });
  }, [mode]);

  useEffect(() => {
    if (loading || !user) return;
    if (user.mustChangePassword) {
      setMode('force-password');
      return;
    }
    if (user.role !== 'CUSTOMER') {
      navigateToPath(user.destination || ROLE_DESTINATIONS[user.role] || '/admin');
      return;
    }
    if (user.canAccessMarketplace && window.location.pathname === '/login') {
      navigateToPath('/');
    }
  }, [loading, user]);

  const switchMode = (next: AuthViewMode) => {
    if (next !== mode && (next === 'signin' || next === 'register')) {
      setSwipePulseKey((k) => k + 1);
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setMode(next);
  };

  const handleSocialAuth = async (provider: SocialProvider) => {
    if (oauthLoading || submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setOauthLoading(provider);

    if (provider === 'google') {
      try {
        const { accessToken } = await signInWithGooglePopup();
        const res = await loginWithGoogleToken(accessToken);
        if (res.newlyRegistered) {
          setJustRegistered(true);
        }
        routeAuthenticatedUser(res.user);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : 'Unable to complete Google sign-in right now. Please try again.';
        setErrorMsg(message);
      } finally {
        setOauthLoading(null);
      }
      return;
    }

    try {
      const response = await fetch(resolveApiUrl(`/api/auth/oauth/${provider}/url`), {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-Requested-With': 'BEHO-Web',
        },
      });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        setOauthLoading(null);
        setErrorMsg(data.error || 'Unable to start Apple sign-in right now.');
        return;
      }

      const width = 540;
      const height = 660;
      const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
      const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

      const popup = window.open(
        data.url,
        `beho_oauth_${provider}`,
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );

      if (!popup) {
        setOauthLoading(null);
        setErrorMsg(
          'Popups are blocked in your browser. Please allow popups to continue with Apple.'
        );
        return;
      }

      popupRef.current = popup;
      stopOAuthPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopOAuthPolling();
        popupRef.current = null;
        setOauthLoading(null);
        try {
          await finalizeAuthenticatedSession();
        } catch {
          // Ignore transient status check failures when user closes popup manually
        }
      }, 500);
    } catch {
      setOauthLoading(null);
      setErrorMsg('Unable to reach Apple sign-in. Please try again.');
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Please enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: trimmedEmail, password, rememberMe });
      if (res.user.mustChangePassword) {
        setCurrentTempPassword(password);
        setMode('force-password');
        setSuccessMsg('Signed in. Please set a permanent password to continue.');
        return;
      }
      if (res.newlyRegistered) {
        setJustRegistered(true);
      }
      routeAuthenticatedUser(res.user);
    } catch (err) {
      if (err instanceof ApiError && err.payload?.code === 'STAFF_CLAIM_REQUIRED') {
        const targetEmail =
          typeof err.payload.email === 'string' ? err.payload.email : trimmedEmail.toLowerCase();
        setClaimEmail(targetEmail);
        setClaimPassword('');
        setClaimConfirmPassword('');
        setMode('staff-claim');
        setSuccessMsg(
          'This staff portal is ready for first-time activation. Set your permanent password below to enter your dashboard.'
        );
        return;
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setErrorMsg('Please complete your name, email address, and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        fullName: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        city: regCity.trim() || undefined,
        country: regCountry,
        phone: regPhone.trim() || undefined,
      });
      setJustRegistered(true);
      routeAuthenticatedUser(res.user);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Unable to create your account right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!recoveryEmail.trim()) {
      setErrorMsg('Please enter the email address associated with your account.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await requestReset(recoveryEmail.trim());
      setSuccessMsg(res.message);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Could not process recovery request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!resetToken.trim() || !resetNewPassword) {
      setErrorMsg('Please enter both your recovery token and a new password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetPassword(resetToken.trim(), resetNewPassword);
      setSuccessMsg(res.message);
      setResetToken('');
      setResetNewPassword('');
      setShowTokenReset(false);
      setMode('signin');
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Unable to complete password recovery.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForcePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!currentTempPassword || !newStaffPassword) {
      setErrorMsg('Please enter your temporary password and your new permanent password.');
      return;
    }
    if (newStaffPassword !== confirmStaffPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await changePassword(currentTempPassword, newStaffPassword);
      navigateToPath(res.destination || ROLE_DESTINATIONS[res.user.role] || '/admin');
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Could not update password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStaffClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedEmail = claimEmail.trim().toLowerCase();
    if (!trimmedEmail || !claimPassword) {
      setErrorMsg('Please choose your staff account and enter a strong password.');
      return;
    }
    if (claimPassword !== claimConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await claimStaffAccount(trimmedEmail, claimPassword);
      setUnclaimedStaff((prev) => prev.filter((item) => item.email.toLowerCase() !== trimmedEmail));
      navigateToPath(res.destination || ROLE_DESTINATIONS[res.user.role] || '/admin');
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : 'Unable to activate this staff account right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCardPointer({ x, y, active: true });
  };

  const handleCardMouseLeave = () => {
    setCardPointer((prev) => ({ ...prev, active: false }));
  };

  // Early-access customer accounts immediately see the Under Construction & First-Priority Testing Portal + What is BEHO document
  if (!loading && user && !user.mustChangePassword && user.role === 'CUSTOMER' && !user.canAccessMarketplace) {
    return (
      <EarlyAccessPortal
        user={user}
        newlyRegistered={justRegistered}
        onLogout={async () => {
          await logout();
          setJustRegistered(false);
          setMode('signin');
        }}
      />
    );
  }

  const isPrimaryAuthTabs = mode === 'signin' || mode === 'register';

  const eyebrowLabel =
    mode === 'register'
      ? 'JOIN BEHO'
      : mode === 'recovery'
      ? 'ACCOUNT RECOVERY'
      : mode === 'force-password'
      ? 'SECURITY UPDATE'
      : mode === 'staff-claim'
      ? 'STAFF PORTAL SETUP'
      : 'WELCOME BACK';

  const renderSocialAuthButtons = () => (
    <div className="mt-4">
      <div className="flex items-center gap-3 mb-3">
        <span
          aria-hidden="true"
          className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-white/15 to-white/15"
        />
        <span className="text-[11.5px] font-medium tracking-[0.04em] text-white/52 whitespace-nowrap">
          or continue with
        </span>
        <span
          aria-hidden="true"
          className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-white/15 to-white/15"
        />
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => void handleSocialAuth('google')}
          disabled={Boolean(oauthLoading) || submitting}
          className="w-full min-h-[45px] rounded-[10px] bg-[#16130f]/95 hover:bg-[#1e1913] border border-white/[0.18] hover:border-[#e5be57]/60 text-white/92 hover:text-white text-[13.5px] font-medium flex items-center justify-center gap-2.5 shadow-[0_6px_18px_-10px_rgba(229,190,87,0.3)] hover:-translate-y-[1px] active:scale-[0.99] transition-all duration-150 disabled:opacity-60 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5be57]/60"
        >
          {oauthLoading === 'google' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#e5be57]" />
              <span>Connecting to Google…</span>
            </>
          ) : (
            <>
              <GoogleMark className="w-[18px] h-[18px] shrink-0" />
              <span className="whitespace-nowrap">Continue with Google</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleSocialAuth('apple')}
          disabled={Boolean(oauthLoading) || submitting}
          className="w-full min-h-[45px] rounded-[10px] bg-[#16130f]/95 hover:bg-[#1e1913] border border-white/[0.18] hover:border-[#e5be57]/60 text-white/92 hover:text-white text-[13.5px] font-medium flex items-center justify-center gap-2.5 shadow-[0_6px_18px_-10px_rgba(229,190,87,0.3)] hover:-translate-y-[1px] active:scale-[0.99] transition-all duration-150 disabled:opacity-60 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5be57]/60"
        >
          {oauthLoading === 'apple' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#e5be57]" />
              <span>Connecting to Apple…</span>
            </>
          ) : (
            <>
              <AppleMark className="w-[18px] h-[18px] shrink-0 text-white" />
              <span className="whitespace-nowrap">Continue with Apple</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#070605] text-white flex flex-col lg:flex-row font-['Plus_Jakarta_Sans'] selection:bg-[#e5be57]/30 selection:text-white overflow-x-clip">
      {/* Desktop Left Living Luxury Showroom Showcase (59.5%) */}
      <CinematicAuthStage activeSlideIndex={slideIndex} onSelectSlide={setSlideIndex} />

      {/* Mobile & Tablet Full-Bleed Living Luxury Showroom Showcase (100% parity with desktop stage) */}
      <MobileAuthStage activeSlideIndex={slideIndex} onSelectSlide={setSlideIndex} />

      {/* Right Warm Smoked-Obsidian Panel (40.5% on desktop, seamlessly merged below showroom on mobile) */}
      <main
        className="relative flex-1 lg:w-[40.5%] lg:min-h-screen flex flex-col items-center justify-start lg:justify-center px-4 sm:px-8 lg:px-10 xl:px-12 pt-0 pb-10 lg:py-8 overflow-x-clip lg:overflow-hidden"
        style={{
          background:
            'radial-gradient(75% 55% at 50% 48%, #18130d 0%, #0d0b08 55%, #070605 100%)',
        }}
      >
        {/* Crisp Architectural Smoked-Glass Left Seam Reflection (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-y-0 left-0 w-16 pointer-events-none z-[2]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.11) 0%, rgba(255,244,218,0.04) 10%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-white/15 via-[#f4d78b]/25 to-white/10 pointer-events-none z-[3]"
        />

        {/* Living Upper-Right Warm Gold Particle Mesh Wave */}
        <GoldenParticleWave
          variant="right-wave"
          className="absolute inset-0 w-full h-full z-[1]"
        />

        {/* Center Sculpted Interactive Gold-Rimmed Smoked-Glass Card (lifts smoothly onto showroom seam on mobile) */}
        <div
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          className="relative z-10 w-full max-w-[420px] -mt-8 sm:-mt-9 lg:mt-0 beho-auth-fade-rise"
        >
          {/* Outer Soft Breathing Warm Gold Ambient Halo Behind Card Bottom Edge */}
          <div
            aria-hidden="true"
            className="beho-flare-breathe absolute left-1/2 -bottom-4 w-[88%] h-16 pointer-events-none blur-xl"
            style={{
              background:
                'radial-gradient(55% 65% at 50% 60%, rgba(235, 186, 74, 0.48) 0%, rgba(235, 186, 74, 0) 75%)',
            }}
          />

          <div
            className="relative rounded-[22px] border border-[#d4a84b]/75 px-6 sm:px-8 py-7 sm:py-8 overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.88)] transition-colors duration-300"
            style={{
              background:
                'linear-gradient(180deg, rgba(28, 22, 14, 0.90) 0%, rgba(16, 13, 10, 0.95) 42%, rgba(12, 10, 8, 0.97) 100%)',
            }}
          >
            {/* Interactive Cursor-Tracking Specular Gold Glow Inside Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: cardPointer.active ? 1 : 0,
                background: `radial-gradient(280px circle at ${cardPointer.x}% ${cardPointer.y}%, rgba(238, 192, 86, 0.12) 0%, rgba(238, 192, 86, 0) 68%)`,
              }}
            />

            {/* Periodic High-End Metallic Glass Sheen Sweep Across Card Surface */}
            <div
              aria-hidden="true"
              className="beho-glass-sheen pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-transparent via-[#fff2be]/12 to-transparent z-[2]"
            />

            {/* Directional Gold Specular Wipe Pulse Triggered Immediately When Swiping Between Login & Sign Up */}
            {swipePulseKey > 0 && (
              <div
                key={swipePulseKey}
                aria-hidden="true"
                className="beho-panel-wipe-pulse pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-transparent via-[#f6d986]/18 to-transparent z-[3]"
              />
            )}

            {/* Top-Center Breathing Luminous Gold Border Edge Flare */}
            <div
              aria-hidden="true"
              className="absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#fff2be] to-transparent pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="beho-flare-breathe absolute left-1/2 -top-10 w-64 h-24 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(236, 190, 82, 0.25) 0%, rgba(236, 190, 82, 0) 70%)',
              }}
            />

            {/* Bottom-Center Breathing Luminous Gold Border Edge Flare */}
            <div
              aria-hidden="true"
              className="absolute inset-x-8 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#fff3c4] to-transparent pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="beho-flare-breathe absolute left-1/2 -bottom-10 w-60 h-20 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(242, 194, 82, 0.38) 0%, rgba(242, 194, 82, 0) 72%)',
              }}
            />

            {/* Centered Flanking Gold Hairlines + Tracked Eyebrow */}
            <div className="relative z-10 flex items-center justify-center gap-3.5 mb-3">
              <span
                aria-hidden="true"
                className="h-[1px] flex-1 max-w-[68px] bg-gradient-to-r from-transparent to-[#c89d3e]/75"
              />
              <span className="text-[11px] font-medium tracking-[0.22em] text-[#e5be57] uppercase whitespace-nowrap">
                {eyebrowLabel}
              </span>
              <span
                aria-hidden="true"
                className="h-[1px] flex-1 max-w-[68px] bg-gradient-to-l from-transparent to-[#c89d3e]/75"
              />
            </div>

            {/* Primary Heading + Sleek TikTok-Style Underline Tab Switcher Directly Above Inputs */}
            {isPrimaryAuthTabs && (
              <div className="relative z-10">
                <div key={mode} className="text-center beho-slide-copy-enter">
                  <h2 className="font-['Outfit'] text-[27px] sm:text-[29px] font-semibold tracking-[-0.02em] text-white leading-tight">
                    {mode === 'register' ? 'Create your account' : 'Sign in to BEHO'}
                  </h2>
                  <p className="text-[13px] text-white/75 mt-1.5">
                    {mode === 'register'
                      ? 'Reserve your first-priority access to BEHO Global.'
                      : 'Your world of immersive showrooms awaits.'}
                  </p>
                </div>

                {/* High-End TikTok-Style 2-Tab Underline Switcher Directly Above Email Address Box */}
                <div
                  role="tablist"
                  aria-label="Log in or Sign up"
                  className="relative mt-5 mb-5 grid grid-cols-2 border-b border-white/[0.14]"
                >
                  <button
                    type="button"
                    role="tab"
                    id="beho-tab-login"
                    aria-selected={mode === 'signin'}
                    aria-controls="beho-panel-login"
                    onClick={() => switchMode('signin')}
                    className={`relative min-h-[44px] pb-3 pt-1.5 text-[14.5px] font-['Outfit'] font-semibold tracking-[0.015em] whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-[#f6dc90] ${
                      mode === 'signin'
                        ? 'text-white'
                        : 'text-white/45 hover:text-white/82'
                    }`}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="beho-tab-signup"
                    aria-selected={mode === 'register'}
                    aria-controls="beho-panel-signup"
                    onClick={() => switchMode('register')}
                    className={`relative min-h-[44px] pb-3 pt-1.5 text-[14.5px] font-['Outfit'] font-semibold tracking-[0.015em] whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-[#f6dc90] ${
                      mode === 'register'
                        ? 'text-white'
                        : 'text-white/45 hover:text-white/82'
                    }`}
                  >
                    Sign up
                  </button>

                  {/* Sliding Champagne-Gold Precision Underline Indicator */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-[1px] left-0 h-[2.5px] w-1/2 flex justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transform: mode === 'register' ? 'translateX(100%)' : 'translateX(0%)',
                    }}
                  >
                    <span className="h-full w-[72%] rounded-full bg-gradient-to-r from-[#cfa03d] via-[#fff2be] to-[#cfa03d] shadow-[0_0_14px_rgba(229,190,87,0.9)]" />
                  </span>
                </div>

                {/* Shared Alert & Status Feedback */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-3.5 rounded-[10px] bg-red-500/12 border border-red-400/35 px-3.5 py-2.5 text-xs text-red-200 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="mb-3.5 rounded-[10px] bg-emerald-500/12 border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{successMsg}</span>
                  </div>
                )}
              </div>
            )}

            {mode === 'force-password' ? (
              /* Mandatory First-Login Staff Password Rotation */
              <form onSubmit={handleForcePasswordSubmit} className="relative z-10 space-y-4">
                <div className="text-center mb-5">
                  <h2 className="font-['Outfit'] text-[26px] font-semibold tracking-[-0.02em] text-white">
                    Set permanent password
                  </h2>
                  <p className="text-[13px] text-white/72 mt-1.5 leading-relaxed">
                    Create your personal password to open your BEHO management portal.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-[10px] bg-red-500/12 border border-red-400/35 px-3.5 py-2.5 text-xs text-red-200 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="rounded-[10px] bg-emerald-500/12 border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div className="relative">
                  <Lock className="w-[17px] h-[17px] text-[#e4bc5a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showForcePasswords ? 'text' : 'password'}
                    value={currentTempPassword}
                    onChange={(e) => setCurrentTempPassword(e.target.value)}
                    required
                    aria-label="Temporary password"
                    autoComplete="current-password"
                    placeholder="Temporary password"
                    className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-11 text-[14.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowForcePasswords((v) => !v)}
                    aria-label={showForcePasswords ? 'Hide passwords' : 'Show passwords'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-white/75 hover:text-[#e5be57] transition-colors cursor-pointer"
                  >
                    {showForcePasswords ? (
                      <Eye className="w-[18px] h-[18px]" />
                    ) : (
                      <EyeOff className="w-[18px] h-[18px]" />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <KeyRound className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showForcePasswords ? 'text' : 'password'}
                    value={newStaffPassword}
                    onChange={(e) => setNewStaffPassword(e.target.value)}
                    required
                    aria-label="New permanent password"
                    autoComplete="new-password"
                    placeholder="New password (10+ chars, upper, lower, number)"
                    className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                  />
                </div>

                <div className="relative">
                  <KeyRound className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showForcePasswords ? 'text' : 'password'}
                    value={confirmStaffPassword}
                    onChange={(e) => setConfirmStaffPassword(e.target.value)}
                    required
                    aria-label="Confirm new password"
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-[46px] mt-1 rounded-[10px] bg-gradient-to-r from-[#d4a442] via-[#e9c56a] to-[#cfa03d] text-[#120e07] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(229,190,87,0.48)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Save &amp; Continue</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                    </>
                  )}
                </button>
              </form>
            ) : mode === 'staff-claim' ? (
              /* One-Time First-Run Staff Portal Activation (only when no server env secret is set yet) */
              <form onSubmit={handleStaffClaimSubmit} className="relative z-10 space-y-3.5">
                <div className="text-center mb-4">
                  <h2 className="font-['Outfit'] text-[25px] font-semibold tracking-[-0.02em] text-white">
                    Activate staff portal
                  </h2>
                  <p className="text-[12.5px] text-white/72 mt-1.5 leading-relaxed">
                    Set the permanent password for your BEHO staff role on this deployment. Once activated, this setup form locks permanently.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-[10px] bg-red-500/12 border border-red-400/35 px-3.5 py-2.5 text-xs text-red-200 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="rounded-[10px] bg-emerald-500/12 border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div className="relative">
                  <Mail className="w-[17px] h-[17px] text-[#e4bc5a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  {unclaimedStaff.length > 0 ? (
                    <select
                      aria-label="Staff account to activate"
                      value={claimEmail}
                      onChange={(e) => setClaimEmail(e.target.value)}
                      className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                    >
                      {unclaimedStaff.map((staff) => (
                        <option key={staff.email} value={staff.email} className="bg-[#14120f] text-white">
                          {staff.email} — {staff.portalLabel}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="email"
                      value={claimEmail}
                      onChange={(e) => setClaimEmail(e.target.value)}
                      required
                      aria-label="Staff email address"
                      placeholder="admin@behoglobal.com"
                      className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                    />
                  )}
                </div>

                <div className="relative">
                  <KeyRound className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showClaimPasswords ? 'text' : 'password'}
                    value={claimPassword}
                    onChange={(e) => setClaimPassword(e.target.value)}
                    required
                    aria-label="Permanent staff password"
                    autoComplete="new-password"
                    placeholder="Password (10+ chars, upper, lower, number)"
                    className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-11 text-[13.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowClaimPasswords((v) => !v)}
                    aria-label={showClaimPasswords ? 'Hide passwords' : 'Show passwords'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-white/75 hover:text-[#e5be57] transition-colors cursor-pointer"
                  >
                    {showClaimPasswords ? (
                      <Eye className="w-[18px] h-[18px]" />
                    ) : (
                      <EyeOff className="w-[18px] h-[18px]" />
                    )}
                  </button>
                </div>

                <div className="relative">
                  <KeyRound className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showClaimPasswords ? 'text' : 'password'}
                    value={claimConfirmPassword}
                    onChange={(e) => setClaimConfirmPassword(e.target.value)}
                    required
                    aria-label="Confirm staff password"
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-[46px] mt-1 rounded-[10px] bg-gradient-to-r from-[#d4a442] via-[#e9c56a] to-[#cfa03d] text-[#120e07] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(229,190,87,0.48)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Activate &amp; Open Portal</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                    </>
                  )}
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="text-[13px] text-white/75 hover:text-white transition-colors cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </div>
              </form>
            ) : mode === 'recovery' ? (
              /* Password Recovery View */
              <div className="relative z-10 space-y-4">
                <div className="text-center mb-4">
                  <h2 className="font-['Outfit'] text-[27px] font-semibold tracking-[-0.02em] text-white">
                    Recover access
                  </h2>
                  <p className="text-[13px] text-white/75 mt-1 leading-relaxed">
                    {showTokenReset
                      ? 'Enter your recovery token and choose a new password.'
                      : 'Enter your email address to receive a single-use recovery token.'}
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-[10px] bg-red-500/12 border border-red-400/35 px-3.5 py-2.5 text-xs text-red-200 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="rounded-[10px] bg-emerald-500/12 border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {!showTokenReset ? (
                  <form onSubmit={handleRequestResetSubmit} className="space-y-4">
                    <div className="relative">
                      <Mail className="w-[17px] h-[17px] text-[#e4bc5a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="recovery-email"
                        type="email"
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        required
                        aria-label="Email address"
                        autoComplete="email"
                        placeholder="Email address"
                        className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-[46px] rounded-[10px] bg-gradient-to-r from-[#d4a442] via-[#e9c56a] to-[#cfa03d] text-[#120e07] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(229,190,87,0.48)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Send recovery token</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleCompleteResetSubmit} className="space-y-3.5">
                    <input
                      id="reset-token"
                      type="text"
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      required
                      aria-label="Recovery token"
                      placeholder="Single-use recovery token"
                      className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] px-3.5 text-sm font-mono text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                    />
                    <div className="relative">
                      <Lock className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-new-password"
                        type={showResetPassword ? 'text' : 'password'}
                        value={resetNewPassword}
                        onChange={(e) => setResetNewPassword(e.target.value)}
                        required
                        aria-label="New password"
                        autoComplete="new-password"
                        placeholder="New password"
                        className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-11 text-[14.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/85 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPassword((v) => !v)}
                        aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-white/75 hover:text-[#e5be57] transition-colors cursor-pointer"
                      >
                        {showResetPassword ? (
                          <Eye className="w-[18px] h-[18px]" />
                        ) : (
                          <EyeOff className="w-[18px] h-[18px]" />
                        )}
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-[46px] rounded-[10px] bg-gradient-to-r from-[#d4a442] via-[#e9c56a] to-[#cfa03d] text-[#120e07] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(229,190,87,0.48)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <span>Reset password</span>
                      )}
                    </button>
                  </form>
                )}

                <div className="pt-2 flex items-center justify-between text-[13px]">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setShowTokenReset((v) => !v);
                    }}
                    className="text-[#e5be57] hover:text-[#fbe59d] font-medium transition-colors cursor-pointer"
                  >
                    {showTokenReset ? 'Request a new token' : 'I already have a token'}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="text-white/80 hover:text-white transition-colors cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </div>
              </div>
            ) : (
              /*
               * High-End Rightward Swipe Transition:
               * Active panel stays in flow at full natural height while the exiting panel translates smoothly
               * without vertical crushing:
               * - Switching Log in -> Sign up: Log in panel swipes smoothly FULL-HEIGHT off to the RIGHT (+108%)
               *   while Sign up glides seamlessly in from the LEFT (-105% -> 0%).
               * - Switching Sign up -> Log in: Sign up swipes off to the LEFT (-105%) while Log in glides in from the RIGHT.
               */
              <div className="relative z-10 overflow-hidden -mx-1 px-1">
                {/* SIGN UP PANEL */}
                <div
                  id="beho-panel-signup"
                  role="tabpanel"
                  aria-labelledby="beho-tab-signup"
                  aria-hidden={mode !== 'register'}
                  className={`w-full will-change-transform transition-[transform,opacity] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mode === 'register'
                      ? 'relative z-10 opacity-100 translate-x-0 scale-100 pointer-events-auto'
                      : 'absolute z-0 inset-x-1 top-0 opacity-0 -translate-x-[106%] scale-[0.96] pointer-events-none'
                  }`}
                >
                  <form onSubmit={handleRegisterSubmit} className="space-y-2.5">
                    <div className="relative">
                      <Mail className="w-[17px] h-[17px] text-[#e4bc5a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-email"
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                        tabIndex={mode === 'register' ? 0 : -1}
                        aria-label="Email address"
                        autoComplete="email"
                        placeholder="Email address (Gmail or email)"
                        className="w-full h-[43px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 focus:ring-1 focus:ring-[#e5be57]/30 transition-colors"
                      />
                    </div>

                    <div className="relative">
                      <User className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-name"
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                        tabIndex={mode === 'register' ? 0 : -1}
                        aria-label="Full name"
                        autoComplete="name"
                        placeholder="Full name"
                        className="w-full h-[43px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 focus:ring-1 focus:ring-[#e5be57]/30 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="relative">
                        <MapPin className="w-[16px] h-[16px] text-white/65 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reg-city"
                          type="text"
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          tabIndex={mode === 'register' ? 0 : -1}
                          aria-label="City"
                          placeholder="City"
                          className="w-full h-[43px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-9 pr-3 text-[13.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 transition-colors"
                        />
                      </div>
                      <select
                        id="reg-country"
                        aria-label="Country"
                        value={regCountry}
                        onChange={(e) => setRegCountry(e.target.value)}
                        tabIndex={mode === 'register' ? 0 : -1}
                        className="w-full h-[43px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] px-3 text-[13.5px] text-white focus:outline-none focus:border-[#e5be57]/90 transition-colors"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c} className="bg-[#12100d] text-white">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative">
                      <Phone className="w-[16px] h-[16px] text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-phone"
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        tabIndex={mode === 'register' ? 0 : -1}
                        aria-label="Phone number"
                        autoComplete="tel"
                        placeholder="Phone number (optional)"
                        className="w-full h-[43px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-4 text-[14px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 transition-colors"
                      />
                    </div>

                    <div className="relative">
                      <Lock className="w-[17px] h-[17px] text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                        tabIndex={mode === 'register' ? 0 : -1}
                        aria-label="Password"
                        autoComplete="new-password"
                        placeholder="Create password (min. 6 characters)"
                        className="w-full h-[43px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.22] pl-11 pr-11 text-[13.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 transition-colors"
                      />
                      <button
                        type="button"
                        tabIndex={mode === 'register' ? 0 : -1}
                        onClick={() => setShowRegPassword((v) => !v)}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-white/75 hover:text-[#e5be57] transition-colors cursor-pointer"
                      >
                        {showRegPassword ? (
                          <Eye className="w-[18px] h-[18px]" />
                        ) : (
                          <EyeOff className="w-[18px] h-[18px]" />
                        )}
                      </button>
                    </div>

                    <button
                      type="submit"
                      tabIndex={mode === 'register' ? 0 : -1}
                      disabled={submitting || Boolean(oauthLoading)}
                      className="w-full h-[46px] mt-1.5 rounded-[10px] bg-gradient-to-r from-[#d4a442] via-[#e9c56a] to-[#cfa03d] text-[#120e07] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(229,190,87,0.52)] hover:brightness-105 hover:-translate-y-[1px] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Create an account</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                        </>
                      )}
                    </button>

                    {renderSocialAuthButtons()}
                  </form>
                </div>

                {/* LOG IN PANEL — Swipes Smoothly Full-Height Off to the RIGHT When Sign Up Is Selected */}
                <div
                  id="beho-panel-login"
                  role="tabpanel"
                  aria-labelledby="beho-tab-login"
                  aria-hidden={mode !== 'signin'}
                  className={`w-full will-change-transform transition-[transform,opacity] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mode === 'signin'
                      ? 'relative z-10 opacity-100 translate-x-0 scale-100 pointer-events-auto'
                      : 'absolute z-0 inset-x-1 top-0 opacity-0 translate-x-[108%] scale-[0.96] pointer-events-none'
                  }`}
                >
                  <form onSubmit={handleSignInSubmit}>
                    {/* Email Address Field */}
                    <div className="relative">
                      <label htmlFor="beho-login-email" className="sr-only">
                        Email address
                      </label>
                      <Mail className="w-[18px] h-[18px] text-[#e4bc5a] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="beho-login-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        tabIndex={mode === 'signin' ? 0 : -1}
                        autoComplete="email"
                        placeholder="Email address"
                        className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.24] pl-11 pr-4 text-[14.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 focus:ring-1 focus:ring-[#e5be57]/30 transition-colors"
                      />
                    </div>

                    {/* Password Field */}
                    <div className="mt-3 relative">
                      <label htmlFor="beho-login-password" className="sr-only">
                        Password
                      </label>
                      <Lock className="w-[18px] h-[18px] text-white/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="beho-login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        tabIndex={mode === 'signin' ? 0 : -1}
                        autoComplete="current-password"
                        placeholder="Password"
                        className="w-full h-[46px] rounded-[10px] bg-[#14120f]/95 border border-white/[0.24] pl-11 pr-12 text-[14.5px] text-white placeholder-white/55 focus:outline-none focus:border-[#e5be57]/90 focus:ring-1 focus:ring-[#e5be57]/30 transition-colors"
                      />
                      <button
                        type="button"
                        tabIndex={mode === 'signin' ? 0 : -1}
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-[#e5be57] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <Eye className="w-[18px] h-[18px]" />
                        ) : (
                          <EyeOff className="w-[18px] h-[18px]" />
                        )}
                      </button>
                    </div>

                    {/* Remember Me (Left) & Forgot Password (Right) */}
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none group">
                        <span className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            tabIndex={mode === 'signin' ? 0 : -1}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="peer sr-only"
                          />
                          <span className="w-[17px] h-[17px] rounded-[4px] border border-white/80 bg-transparent peer-checked:bg-[#e5be57] peer-checked:border-[#e5be57] peer-focus-visible:ring-2 peer-focus-visible:ring-[#e5be57]/60 transition-colors flex items-center justify-center">
                            {rememberMe && (
                              <Check className="w-3 h-3 text-[#120e07] stroke-[3]" />
                            )}
                          </span>
                        </span>
                        <span className="text-[13px] text-white/88 group-hover:text-white transition-colors whitespace-nowrap">
                          Remember me
                        </span>
                      </label>

                      <button
                        type="button"
                        tabIndex={mode === 'signin' ? 0 : -1}
                        onClick={() => switchMode('recovery')}
                        className="text-[13px] font-medium text-[#e4bc5a] hover:text-[#fbe59d] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Forgot password?
                      </button>
                    </div>

                    {/* Brushed Metallic Gold Sign-In Button */}
                    <button
                      type="submit"
                      tabIndex={mode === 'signin' ? 0 : -1}
                      disabled={submitting || Boolean(oauthLoading)}
                      className="w-full h-[46px] mt-4 rounded-[10px] bg-gradient-to-r from-[#d4a442] via-[#e9c56a] to-[#cfa03d] text-[#120e07] font-semibold text-[15px] flex items-center justify-center gap-2 shadow-[0_12px_30px_-8px_rgba(229,190,87,0.52)] hover:brightness-105 hover:-translate-y-[1px] active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Signing in…</span>
                        </>
                      ) : (
                        <>
                          <span>Sign in</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                        </>
                      )}
                    </button>

                    {/* Continue with Google & Continue with Apple */}
                    {renderSocialAuthButtons()}
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Tagline Below Card — Flanking Gold Hairlines */}
        <div className="relative z-10 mt-6 w-full max-w-[390px] flex items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c89d3e]/65"
          />
          <span className="text-[13px] text-white/65 tracking-[0.01em] whitespace-nowrap">
            A more immersive way to discover.
          </span>
          <span
            aria-hidden="true"
            className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c89d3e]/65"
          />
        </div>

        {/* Shown ONLY on fresh deployments where internal staff accounts have neither env secrets nor claimed passwords yet */}
        {unclaimedStaff.length > 0 && mode !== 'staff-claim' && (
          <button
            type="button"
            onClick={() => switchMode('staff-claim')}
            className="relative z-10 mt-3 text-[12px] text-[#e5be57]/85 hover:text-[#fbe59d] underline underline-offset-4 transition-colors cursor-pointer"
          >
            First-time staff portal activation ({unclaimedStaff.length} pending)
          </button>
        )}
      </main>
    </div>
  );
};

export default LoginPage;
