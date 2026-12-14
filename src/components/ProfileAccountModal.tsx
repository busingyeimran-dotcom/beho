import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  LayoutDashboard,
  LogIn,
  Mail,
  MapPin,
  Moon,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { OPTISPACE_PLANS, OptiSpacePlan, UserAccount, formatUgx } from '../data/catalog';
import type { AppTheme } from '../utils/theme';
import shopAvatarImg from '../assets/images/shop_avatar_storefront_1796536643502.jpg';

function formatTrialCountdown(trialEndsAt?: number, now = Date.now()) {
  const target = trialEndsAt ?? now + 7 * 24 * 60 * 60 * 1000;
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  const pctLeft = Math.min(100, Math.max(0, (diff / (7 * 24 * 60 * 60 * 1000)) * 100));
  return {
    label: `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`,
    pctLeft,
  };
}

export interface AppPreferences {
  ultraPbr: boolean;
  autoRotateDefault: boolean;
  arGridDefault: boolean;
  priceAlerts: boolean;
}

interface ProfileAccountModalProps {
  account: UserAccount;
  accounts: UserAccount[];
  preferences: AppPreferences;
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
  onUpdatePreferences: (next: AppPreferences) => void;
  onSwitchAccount: (account: UserAccount) => void;
  onSignInNewAccount: (payload: { name: string; email: string; role: 'seller' | 'buyer' }) => void;
  onSelectPlan: (planId: OptiSpacePlan['id']) => void;
  onOpenMasterDashboard: () => void;
  onOpenAutomatedAgent?: () => void;
  onClose: () => void;
}

export const ProfileAccountModal: React.FC<ProfileAccountModalProps> = ({
  account,
  accounts,
  preferences,
  theme,
  onChangeTheme,
  onUpdatePreferences,
  onSwitchAccount,
  onSignInNewAccount,
  onSelectPlan,
  onOpenMasterDashboard,
  onOpenAutomatedAgent,
  onClose,
}) => {
  const [section, setSection] = useState<'overview' | 'plans' | 'settings' | 'accounts'>('overview');
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'seller' | 'buyer'>('seller');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hasTrial = account.role === 'seller' && (Boolean(account.trialEndsAt) || account.planId === 'growth');
  const countdown = formatTrialCountdown(account.trialEndsAt, nowMs);
  const activePlan = OPTISPACE_PLANS.find((p) => p.id === account.planId) ?? OPTISPACE_PLANS[0];
  const initials = account.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const handleCreateLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    onSignInNewAccount({
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
    });
    setNewName('');
    setNewEmail('');
    setSection('overview');
  };

  const renderThemeSwitcherCard = (compact = false) => (
    <div className="rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/10 p-3.5 shadow-[0_6px_22px_-12px_rgba(15,23,42,0.12)] dark:shadow-none space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            App Appearance
          </div>
          <div className="text-[12.5px] font-bold text-slate-900 dark:text-white mt-0.5">
            {theme === 'light' ? 'Light Theme Active' : 'Dark Theme Active'}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-indigo-500/15 dark:text-sky-300 dark:border-indigo-400/30 shrink-0">
          {theme === 'light' ? <Sun className="w-3 h-3 text-amber-500" /> : <Moon className="w-3 h-3 text-sky-300" />}
          <span>Dual-Surface</span>
        </span>
      </div>

      {/* Segmented Dark / Light Switcher */}
      <div
        role="radiogroup"
        aria-label="Theme appearance mode"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#070a16] border border-slate-200/90 dark:border-white/10"
      >
        <button
          type="button"
          role="radio"
          aria-checked={theme === 'dark'}
          onClick={() => onChangeTheme('dark')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-[11.5px] font-bold transition-all ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-white shadow-[0_4px_14px_rgba(37,99,235,0.4)]'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Dark</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={theme === 'light'}
          onClick={() => onChangeTheme('light')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-[11.5px] font-bold transition-all ${
            theme === 'light'
              ? 'bg-white text-slate-900 border border-slate-200/90 shadow-[0_4px_14px_rgba(15,23,42,0.12)]'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Sun className="w-3.5 h-3.5 text-amber-500" />
          <span>Light</span>
        </button>
      </div>

      {!compact && (
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <div className="rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.07] px-2.5 py-2 flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-[#ffffff] via-[#e2ebfc] to-[#4f46e5] border-indigo-300'
                  : 'bg-gradient-to-br from-[#131b38] via-[#090d20] to-[#3b82f6] border-indigo-400/50'
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">
                3D Showroom
              </div>
              <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                {theme === 'light' ? 'Ceramic Daylight' : 'Midnight Obsidian'}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/60 dark:bg-white/[0.03] border border-amber-200/80 dark:border-white/[0.07] px-2.5 py-2 flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                theme === 'light'
                  ? 'bg-gradient-to-br from-[#fffdf7] via-[#f6efe0] to-[#b45309] border-amber-400/70'
                  : 'bg-gradient-to-br from-[#1c160c] via-[#090b12] to-[#eab308] border-amber-400/50'
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">
                Marketplace
              </div>
              <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                {theme === 'light' ? 'Ivory & Brass Gold' : 'Charcoal & Gold'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-b from-[#fafcff] via-[#f2f6fd] to-[#e9effa] dark:from-[#0b1126] dark:via-[#070b19] dark:to-[#050812] text-slate-900 dark:text-white select-none overflow-hidden transition-colors duration-200">
      {/* Full-Page Top Navigation Bar */}
      <header className="px-4 pt-3 pb-2.5 border-b border-slate-200/90 dark:border-white/10 flex items-center justify-between gap-2 shrink-0 bg-white/90 dark:bg-[#080d1e]/95 backdrop-blur-md">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white px-2.5 py-1.5 -ml-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-[14.5px] font-bold text-slate-900 dark:text-white tracking-tight truncate">
            Account & Store Hub
          </h1>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
            {account.id === 'acc-marketplace-user'
              ? 'beho Marketplace Profile'
              : account.role === 'seller'
              ? 'Verified Seller Workspace'
              : 'Personal Buyer Profile'}
          </p>
        </div>

        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          <span>Active</span>
        </span>
      </header>

      {/* Hero Account Identity Banner */}
      <div className="px-4 pt-3.5 pb-2.5 shrink-0">
        <div className="rounded-2xl bg-gradient-to-br from-white via-[#f7faff] to-[#eef4ff] dark:from-[#131c3c] dark:via-[#0d142c] dark:to-[#090e1f] border border-slate-200/90 dark:border-white/12 p-3.5 flex items-center gap-3 shadow-[0_10px_28px_-12px_rgba(15,23,42,0.14)] dark:shadow-lg">
          <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-br from-[#4f46e5] via-[#3b82f6] to-[#38bdf8] shrink-0 overflow-hidden">
            {account.avatarUrl ? (
              <img
                src={account.avatarUrl}
                alt={account.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover bg-slate-100 dark:bg-[#090e1f]"
              />
            ) : account.role === 'seller' ? (
              <img
                src={shopAvatarImg}
                alt={account.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover bg-slate-100 dark:bg-[#090e1f]"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-indigo-50 dark:bg-[#090e1f] flex items-center justify-center text-sm font-extrabold text-indigo-700 dark:text-white">
                {initials}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[15.5px] font-bold text-slate-900 dark:text-white truncate">{account.name}</h2>
              {account.verified && (
                <BadgeCheck className="w-4 h-4 text-[#2563eb] dark:text-[#3b82f6] fill-[#2563eb] dark:fill-[#3b82f6] stroke-white shrink-0" />
              )}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{account.storeName}</div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              <span>{account.handle}</span>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-600 dark:text-sky-300 font-semibold">{activePlan.name} Plan</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Section Navigation Bar */}
      <div className="px-4 pb-2.5 shrink-0">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#070a16] border border-slate-200/90 dark:border-white/10">
          {[
            { id: 'overview' as const, label: 'Overview' },
            { id: 'plans' as const, label: 'Plans' },
            { id: 'settings' as const, label: 'Settings' },
            { id: 'accounts' as const, label: 'Accounts' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`py-2 rounded-lg text-[11px] font-semibold transition-all ${
                section === tab.id
                  ? 'bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-white shadow'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Full-Page Body */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pb-6 space-y-3.5">
        {section === 'overview' && (
          <>
            {/* Automated Business Agent Shared Entry */}
            {onOpenAutomatedAgent && (
              <button
                type="button"
                onClick={onOpenAutomatedAgent}
                className="w-full p-3.5 rounded-2xl bg-slate-900 dark:bg-[#0e1938] hover:brightness-110 active:scale-[0.99] border border-sky-400/35 transition-all flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3 text-left min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-white leading-tight">
                      Automated Agent
                    </div>
                    <div className="text-[11px] text-sky-200/80 truncate mt-0.5">
                      {account.role === 'seller'
                        ? 'Offline assistant setup, Q&A & 3-day review'
                        : 'Ask verified product & store questions offline'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-sky-300 shrink-0" />
              </button>
            )}

            {/* Master Seller Control Room Launcher */}
            <button
              type="button"
              onClick={onOpenMasterDashboard}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#3b82f6] to-[#1d4ed8] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-between gap-3 shadow-[0_12px_30px_rgba(37,99,235,0.34)] dark:shadow-[0_12px_30px_rgba(37,99,235,0.42)]"
            >
              <div className="flex items-center gap-3 text-left min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/18 flex items-center justify-center shrink-0">
                  <LayoutDashboard className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-white leading-tight">
                    Master Seller Control Room
                  </div>
                  <div className="text-[11px] text-sky-100/90 truncate mt-0.5">
                    Manage 3D inventory, live viewers & radar
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white shrink-0" />
            </button>

            {/* Dual-Interface Light / Dark Theme Switcher */}
            {renderThemeSwitcherCard(false)}

            {/* Account Contact & Location Details */}
            <div className="rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/10 p-3.5 space-y-2.5 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.1)] dark:shadow-none">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Account Details
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
                  <Store className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span className="font-medium truncate">{account.storeName}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0" />
                  <span className="truncate">{account.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">{account.location}</span>
                </div>
              </div>
            </div>

            {/* 7-Day Free Trial & Subscription Status */}
            <div className="rounded-2xl bg-gradient-to-br from-[#fffdf7] via-[#fef9ea] to-[#f4f7ff] dark:from-[#1d173c] dark:via-[#131d43] dark:to-[#0b132b] border border-amber-300/80 dark:border-[#f4c84a]/35 p-4 space-y-3 shadow-[0_8px_24px_-12px_rgba(180,134,42,0.18)] dark:shadow-none">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-[#f4c84a]/20 border border-amber-300 dark:border-[#f4c84a]/40 flex items-center justify-center shrink-0">
                    <Crown className="w-4.5 h-4.5 text-amber-700 dark:text-[#f4c84a]" />
                  </div>
                  <div>
                    <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                      {hasTrial ? 'Growth Seller · 7-Day Free Trial' : 'beho Premium Plans'}
                    </div>
                    <div className="text-[11px] text-amber-800/85 dark:text-amber-200/85">
                      Current tier:{' '}
                      <span className="font-semibold text-slate-950 dark:text-white">{activePlan.name}</span>
                    </div>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-amber-700 dark:text-[#f4c84a] shrink-0">Save 29%</span>
              </div>

              {hasTrial && (
                <div className="rounded-xl bg-white/85 dark:bg-black/35 border border-emerald-300/80 dark:border-emerald-400/30 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Trial Remaining</span>
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {countdown.label}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 dark:from-emerald-400 dark:to-sky-400"
                      style={{ width: `${countdown.pctLeft.toFixed(1)}%` }}
                    />
                  </div>
                </div>
              )}

              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Unlock unlimited 3D showrooms across Phones, Laptops & Cars, live buyer radar analytics, and custom storefront links.
              </p>

              <button
                type="button"
                onClick={() => setSection('plans')}
                className="w-full py-2.5 rounded-xl bg-[#f4c84a] hover:brightness-105 text-slate-950 text-xs font-bold transition-all shadow-sm"
              >
                Explore & Upgrade Plans
              </button>
            </div>

            {/* Quick Section Shortcuts */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSection('settings')}
                className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/90 dark:border-white/10 flex items-center gap-2.5 text-left transition-colors shadow-xs dark:shadow-none"
              >
                <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">App Settings</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Theme, PBR & AR</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSection('accounts')}
                className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/90 dark:border-white/10 flex items-center gap-2.5 text-left transition-colors shadow-xs dark:shadow-none"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/30 flex items-center justify-center shrink-0">
                  <LogIn className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Switch Account</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{accounts.length} saved</div>
                </div>
              </button>
            </div>
          </>
        )}

        {section === 'plans' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">beho Plans</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Save 29% with annual billing</p>
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-[#070a16] border border-slate-200 dark:border-white/10 text-[10px] font-semibold shrink-0">
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-2.5 py-1 rounded-md ${
                    billingCycle === 'annual' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Yearly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-2.5 py-1 rounded-md ${
                    billingCycle === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {OPTISPACE_PLANS.map((plan) => {
                const isCurrent = account.planId === plan.id;
                const price = billingCycle === 'annual' ? plan.annualMonthlyUgx : plan.monthlyUgx;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-2xl p-4 border transition-all ${
                      plan.id === 'master-pro'
                        ? 'bg-gradient-to-br from-[#f0f5ff] to-white dark:from-[#161e42] dark:to-[#0b1024] border-blue-400/70 dark:border-[#3b82f6]/60 shadow-[0_8px_24px_rgba(59,130,246,0.14)] dark:shadow-[0_8px_24px_rgba(59,130,246,0.2)]'
                        : 'bg-white dark:bg-white/[0.04] border-slate-200/90 dark:border-white/10 shadow-xs dark:shadow-none'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-slate-900 dark:text-white">{plan.name}</span>
                          {plan.badge && (
                            <span className="text-[10px] font-semibold text-amber-700 dark:text-[#f4c84a]">· {plan.badge}</span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{plan.tagline}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[13px] font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums">
                          {price === 0 ? 'Free' : formatUgx(price)}
                        </div>
                        {price > 0 && <div className="text-[9.5px] text-slate-500 dark:text-slate-400">/month</div>}
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-[11px] text-slate-700 dark:text-slate-200">
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => onSelectPlan(plan.id)}
                      disabled={isCurrent}
                      className={`mt-3.5 w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
                        isCurrent
                          ? 'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/40 text-emerald-700 dark:text-emerald-300 cursor-default'
                          : plan.id === 'master-pro'
                          ? 'bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-white hover:brightness-110 shadow-sm'
                          : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white/10 dark:hover:bg-white/18'
                      }`}
                    >
                      {isCurrent ? 'Current Active Plan' : `Activate ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'settings' && (
          <div className="space-y-2.5">
            {renderThemeSwitcherCard(true)}

            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-1 mb-1">
              Showroom & Rendering Preferences
            </div>
            {[
              {
                key: 'ultraPbr' as const,
                title: 'Ultra PBR 3D Materials',
                desc: 'High-precision Titanium & Sapphire reflections',
              },
              {
                key: 'autoRotateDefault' as const,
                title: 'Auto-Rotate 3D Showroom',
                desc: 'Automatically orbit products when opened',
              },
              {
                key: 'arGridDefault' as const,
                title: 'Spatial AR Floor Reticle',
                desc: 'Display spatial placement rings in AR preview',
              },
              {
                key: 'priceAlerts' as const,
                title: 'Seller & Viewer Notifications',
                desc: 'Instant alerts for new showroom visitors & orders',
              },
            ].map((item) => {
              const enabled = preferences[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({
                      ...preferences,
                      [item.key]: !enabled,
                    })
                  }
                  className="w-full p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/10 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-white/[0.07] transition-colors shadow-xs dark:shadow-none"
                >
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                  </div>
                  <span
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                      enabled ? 'bg-[#3b82f6] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                    }`}
                  >
                    <span className="w-4.5 h-4.5 rounded-full bg-white shadow" />
                  </span>
                </button>
              );
            })}

            <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 flex items-center gap-2.5 text-[11px] text-slate-600 dark:text-slate-300 mt-2">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Verified beho App · Buyer & Seller Showrooms Synced</span>
            </div>
          </div>
        )}

        {section === 'accounts' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Saved Accounts
              </div>
              <div className="space-y-2">
                {accounts.map((acc) => {
                  const isCurrent = acc.id === account.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        onSwitchAccount(acc);
                        setSection('overview');
                      }}
                      className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-2 text-left transition-colors ${
                        isCurrent
                          ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-400/70 dark:border-indigo-400/50'
                          : 'bg-white dark:bg-white/[0.04] border-slate-200/90 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-bold text-slate-900 dark:text-white flex items-center gap-1 truncate">
                          <span>{acc.name}</span>
                          {acc.verified && <BadgeCheck className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {acc.email} · {acc.role === 'seller' ? 'Seller Master' : 'Buyer'}
                        </div>
                      </div>
                      {isCurrent ? (
                        <UserCheck className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <span className="text-[11px] text-indigo-600 dark:text-sky-300 font-semibold shrink-0">Switch</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add / Sign In to Another Account */}
            <form
              onSubmit={handleCreateLogin}
              className="rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/10 p-4 space-y-3 shadow-xs dark:shadow-none"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <UserPlus className="w-4 h-4 text-indigo-600 dark:text-sky-400" />
                <span>Sign In with Another Account</span>
              </div>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Account or Business Name"
                className="w-full rounded-xl bg-slate-50 dark:bg-[#070a16] border border-slate-200 dark:border-white/12 px-3 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-sky-400"
              />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl bg-slate-50 dark:bg-[#070a16] border border-slate-200 dark:border-white/12 px-3 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-sky-400"
              />
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {(['seller', 'buyer'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewRole(r)}
                    className={`py-2 rounded-xl font-semibold capitalize border transition-colors ${
                      newRole === r
                        ? 'bg-indigo-600 border-indigo-500 text-white dark:bg-indigo-600/35 dark:border-indigo-400'
                        : 'bg-slate-50 dark:bg-[#070a16] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {r} Account
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#2563eb] text-xs font-bold text-white hover:brightness-110 flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sign In & Switch Account</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
