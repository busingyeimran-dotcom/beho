import React, { useState } from 'react';
import {
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react';
import { BehoBrandLockup } from '../components/BehoBrand';
import { useAuth } from '../auth/AuthContext';
import { ROLE_LABELS } from '../auth/apiClient';
import { navigateToPath } from '../utils/seoRouting';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface DashboardShellProps {
  portalName: string;
  portalSubtitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  portalName,
  portalSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  children,
}) => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await logout();
    navigateToPath('/login');
  };

  return (
    <div className="min-h-screen w-full bg-[#050608] text-white flex font-['Plus_Jakarta_Sans']">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] shrink-0 flex-col bg-[#080a0f] border-r border-white/[0.07]">
        <div className="p-6 border-b border-white/[0.06]">
          <button
            type="button"
            onClick={() => navigateToPath('/')}
            className="inline-flex items-center cursor-pointer"
          >
            <BehoBrandLockup layout="horizontal" size="sm" showTagline={false} />
          </button>
          <div className="mt-4">
            <p className="font-['Outfit'] text-sm font-semibold text-white">{portalName}</p>
            <p className="text-[11.5px] text-white/48 mt-0.5">{portalSubtitle}</p>
          </div>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#e5be57]/12 text-[#fbe59d] border border-[#e5be57]/30'
                    : 'text-white/65 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="text-[11px] font-mono text-[#e5be57]">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.06] space-y-2.5">
          {user && (
            <div className="px-2 py-1.5">
              <p className="text-xs font-semibold text-white truncate">{user.fullName}</p>
              <p className="text-[11px] text-white/45 truncate">{user.email}</p>
              <p className="text-[10.5px] text-[#e5be57]/85 mt-1">{ROLE_LABELS[user.role]}</p>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigateToPath('/')}
            className="w-full h-9 px-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-white/75 flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>Open Marketplace</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full h-9 px-3 rounded-lg hover:bg-red-500/10 border border-transparent hover:border-red-400/25 text-xs font-medium text-white/65 hover:text-red-300 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#080a0f]/95 border-b border-white/[0.07] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle portal menu"
              className="p-2 -ml-2 text-white/75 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="font-['Outfit'] text-sm font-semibold">{portalName}</span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-xs text-white/65 hover:text-red-300 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </header>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0b0e15] border-b border-white/[0.08] p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium cursor-pointer ${
                    active ? 'bg-[#e5be57]/15 text-[#fbe59d]' : 'text-white/70'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono text-[#e5be57]">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
