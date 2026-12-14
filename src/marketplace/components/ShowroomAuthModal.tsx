import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LogOut,
  Mail,
  Plus,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { BehoBrandLockup } from '../../components/BehoBrand';
import type {
  MarketplaceUserProfile,
  ShowroomAccount,
} from '../data/showroomHubStore';
import imranAvatarImg from '../../assets/images/imran_avatar_1792162225536.jpg';

export type AuthModalMode = 'login' | 'signup' | 'switch';

interface ShowroomAuthModalProps {
  isOpen: boolean;
  initialMode: AuthModalMode;
  marketplaceUser: MarketplaceUserProfile;
  accounts: ShowroomAccount[];
  activeAccount: ShowroomAccount | null;
  onClose: () => void;
  onSelectAccount: (account: ShowroomAccount) => void;
  onSignOut: () => void;
}

const GoogleGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.27-2.09 3.56-5.17 3.56-8.66z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.1c.94-2.84 3.59-4.95 6.71-4.95z"
    />
  </svg>
);

const AppleGlyph: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 fill-current" aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

export const ShowroomAuthModal: React.FC<ShowroomAuthModalProps> = ({
  isOpen,
  initialMode,
  marketplaceUser,
  accounts,
  activeAccount,
  onClose,
  onSelectAccount,
  onSignOut,
}) => {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setShowEmailForm(false);
      setFormError('');
      setPassword('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleContinueMarketplace = () => {
    const handleBase = marketplaceUser.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    onSelectAccount({
      id: 'acct-marketplace-primary',
      name: marketplaceUser.fullName,
      email: marketplaceUser.email,
      handle: `@${handleBase || 'beho_member'}`,
      provider: 'marketplace',
      avatar: marketplaceUser.avatar || imranAvatarImg,
      isMarketplaceLinked: true,
    });
    onClose();
  };

  const handleProviderAuth = (provider: 'google' | 'apple') => {
    const isGoogle = provider === 'google';
    onSelectAccount({
      id: `acct-${provider}-${marketplaceUser.email}`,
      name: marketplaceUser.fullName,
      email: marketplaceUser.email,
      handle: isGoogle ? '@imran.google' : '@imran.apple',
      provider,
      avatar: marketplaceUser.avatar || imranAvatarImg,
      isMarketplaceLinked: false,
    });
    onClose();
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedContact = emailOrPhone.trim();
    if (!cleanedContact) {
      setFormError('Enter your email address or phone number.');
      return;
    }
    if (mode === 'signup' && fullName.trim().length < 2) {
      setFormError('Enter your full name or business name.');
      return;
    }
    if (password.trim().length < 4) {
      setFormError('Password must be at least 4 characters.');
      return;
    }

    const displayName =
      mode === 'signup'
        ? fullName.trim()
        : cleanedContact.includes('@')
        ? cleanedContact.split('@')[0].replace(/[._-]+/g, ' ')
        : marketplaceUser.fullName;

    const normalizedName = displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' ');

    const handleSlug = normalizedName.toLowerCase().replace(/[^a-z0-9]+/g, '');
    onSelectAccount({
      id: `acct-email-${cleanedContact.toLowerCase()}`,
      name: normalizedName || 'Showroom Member',
      email: cleanedContact,
      handle: `@${handleSlug || 'showroom_user'}`,
      provider: 'email',
      avatar: imranAvatarImg,
      isMarketplaceLinked: false,
    });
    onClose();
  };

  const isSignUp = mode === 'signup';
  const isSwitch = mode === 'switch';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#02040c]/82 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="3D Showroom Account"
    >
      <div
        onClick={onClose}
        className="absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-[430px] rounded-t-[28px] sm:rounded-[28px] bg-gradient-to-b from-[#12100b] via-[#090806] to-[#050608] border border-[#d4af37]/30 text-white shadow-[0_28px_80px_rgba(0,0,0,0.88)] overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1 rounded-full bg-[#d4af37]/35" />
        </div>

        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
          {showEmailForm ? (
            <button
              type="button"
              onClick={() => {
                setShowEmailForm(false);
                setFormError('');
              }}
              aria-label="Back to sign-in options"
              className="min-h-[40px] min-w-[40px] -ml-2 rounded-full flex items-center justify-center text-stone-300 hover:text-[#f2cf72] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <BehoBrandLockup iconSize={20} wordmarkHeight={15} />
              <span className="text-[11px] font-semibold tracking-wide text-[#f2cf72]/90">
                · 3D Showroom
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="min-h-[40px] min-w-[40px] -mr-2 rounded-full flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pt-2 pb-6 overflow-y-auto overscroll-contain flex-1">
          {isSwitch ? (
            <div className="space-y-4">
              <div className="text-center space-y-1.5 pt-1">
                <h2 className="text-xl font-bold tracking-tight text-white font-['Outfit']">
                  Switch Account
                </h2>
                <p className="text-xs text-stone-400 leading-relaxed max-w-[300px] mx-auto">
                  Manage synced beho Marketplace and 3D Showroom accounts.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {accounts.map((acct) => {
                  const isCurrent = activeAccount?.id === acct.id;
                  return (
                    <button
                      key={acct.id}
                      type="button"
                      onClick={() => {
                        onSelectAccount(acct);
                        onClose();
                      }}
                      className={`w-full min-h-[62px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#13224d]/90 border-sky-400/50'
                          : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={acct.avatar}
                          alt={acct.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover ring-1 ring-sky-400/50 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {acct.name}
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {acct.email} ·{' '}
                            {acct.provider === 'marketplace'
                              ? 'Marketplace'
                              : acct.provider === 'google'
                              ? 'Google'
                              : acct.provider === 'apple'
                              ? 'Apple'
                              : 'Email'}
                          </div>
                        </div>
                      </div>

                      {isCurrent ? (
                        <span className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailForm(false);
                    setMode('login');
                  }}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/12 text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-sky-300" />
                  <span>Add another account</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="w-full min-h-[44px] px-4 rounded-xl text-xs font-semibold text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out of 3D Showroom</span>
                </button>
              </div>
            </div>
          ) : showEmailForm ? (
            <form onSubmit={handleEmailSubmit} className="space-y-4 pt-1">
              <div className="text-center space-y-1">
                <h2 className="text-xl font-bold tracking-tight text-white font-['Outfit']">
                  {isSignUp ? 'Create Showroom Account' : 'Log in with Email or Phone'}
                </h2>
                <p className="text-xs text-slate-400">
                  {isSignUp
                    ? 'Set up your private seller & buyer 3D inspection profile.'
                    : 'Access your private 3D showrooms and active links.'}
                </p>
              </div>

              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Full Name or Business Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setFormError('');
                    }}
                    placeholder="e.g. Kampala Prestige Motors"
                    className="w-full h-12 px-4 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Email or Phone Number
                </label>
                <input
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => {
                    setEmailOrPhone(e.target.value);
                    setFormError('');
                  }}
                  placeholder="name@company.ug or +256 7..."
                  className="w-full h-12 px-4 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Enter password"
                  className="w-full h-12 px-4 rounded-xl bg-white/[0.05] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
              </div>

              {formError && (
                <p className="text-xs text-rose-300 font-medium">{formError}</p>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#2563eb] hover:brightness-110 active:scale-[0.98] text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,0.4)] transition-all cursor-pointer"
              >
                {isSignUp ? 'Create Account & Continue' : 'Log in to 3D Showroom'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* TikTok-style Centered Title & Mode Toggle */}
              <div className="text-center space-y-1.5 pt-1">
                <h2 className="text-[22px] font-bold tracking-tight text-white font-['Outfit'] text-balance">
                  {isSignUp ? 'Sign up for 3D Showroom' : 'Log in to 3D Showroom'}
                </h2>
                <p className="text-xs text-slate-300/80 leading-relaxed max-w-[320px] mx-auto">
                  Expand your business inspection beyond limits — unlock private 3D walkarounds, share 24-hour links, and verify every detail.
                </p>
              </div>

              {/* Segmented Log in / Sign up Switcher */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    !isSignUp
                      ? 'bg-[#1a2b5e] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isSignUp
                      ? 'bg-[#1a2b5e] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sign up
                </button>
              </div>

              {/* Continue as Existing Marketplace User (Primary Featured Button) */}
              <button
                type="button"
                onClick={handleContinueMarketplace}
                className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#241c0d] via-[#2c210e] to-[#1a140a] hover:brightness-110 active:scale-[0.99] border border-[#d4af37]/45 flex items-center justify-between gap-3 text-left shadow-[0_12px_32px_rgba(212,175,55,0.22)] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={marketplaceUser.avatar}
                    alt={marketplaceUser.fullName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-[#f2cf72]/75 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      Continue as {marketplaceUser.fullName}
                    </div>
                    <div className="text-[11px] text-[#f2cf72]/90 truncate">
                      {marketplaceUser.email} · beho Account
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#f2cf72] shrink-0" />
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 py-0.5">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[11px] font-medium text-slate-400">
                  or {isSignUp ? 'sign up' : 'continue'} with
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* TikTok-style Stacked Provider Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleProviderAuth('google')}
                  className="w-full h-12 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] active:scale-[0.99] border border-white/12 flex items-center justify-between text-sm font-semibold text-white transition-all cursor-pointer"
                >
                  <GoogleGlyph />
                  <span className="flex-1 text-center">Continue with Google</span>
                  <span className="w-5 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => handleProviderAuth('apple')}
                  className="w-full h-12 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] active:scale-[0.99] border border-white/12 flex items-center justify-between text-sm font-semibold text-white transition-all cursor-pointer"
                >
                  <AppleGlyph />
                  <span className="flex-1 text-center">Continue with Apple</span>
                  <span className="w-5 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="w-full h-12 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] active:scale-[0.99] border border-white/12 flex items-center justify-between text-sm font-semibold text-white transition-all cursor-pointer"
                >
                  {isSignUp ? (
                    <UserPlus className="w-5 h-5 text-sky-300 shrink-0" />
                  ) : (
                    <Mail className="w-5 h-5 text-sky-300 shrink-0" />
                  )}
                  <span className="flex-1 text-center">Use phone or email</span>
                  <span className="w-5 shrink-0" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Private 3D sessions are encrypted and seller-controlled.</span>
              </div>
            </div>
          )}
        </div>

        {/* TikTok-style Bottom Footer Mode Switch */}
        {!isSwitch && (
          <div className="px-6 py-4 bg-[#040814] border-t border-white/[0.08] flex items-center justify-center gap-1.5 text-xs shrink-0">
            <span className="text-slate-400">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            </span>
            <button
              type="button"
              onClick={() => {
                setShowEmailForm(false);
                setFormError('');
                setMode(isSignUp ? 'login' : 'signup');
              }}
              className="font-bold text-sky-300 hover:text-sky-200 underline-offset-2 hover:underline cursor-pointer px-1 py-1"
            >
              {isSignUp ? 'Log in' : 'Sign up'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
