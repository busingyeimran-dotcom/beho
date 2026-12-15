import React, { useEffect } from 'react';
import { ShieldAlert, ArrowRight, LogOut } from 'lucide-react';
import { useAuth } from './AuthContext';
import { ROLE_DESTINATIONS, ROLE_LABELS, type UserRole } from './apiClient';
import { BehoBrandLockup, BehoPageLoader } from '../components/BehoBrand';
import { navigateToPath } from '../utils/seoRouting';

interface ProtectedRouteGateProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRouteGate: React.FC<ProtectedRouteGateProps> = ({
  allowedRoles,
  children,
}) => {
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigateToPath('/login', { replace: true });
    } else if (!loading && user && user.mustChangePassword) {
      navigateToPath('/login', { replace: true });
    }
  }, [loading, user]);

  if (loading || !user || user.mustChangePassword) {
    return <BehoPageLoader fullScreen={true} label="Verifying BEHO Global session…" />;
  }

  if (!allowedRoles.includes(user.role)) {
    const homeDest = ROLE_DESTINATIONS[user.role] || '/';
    return (
      <div className="min-h-screen w-full bg-[#050608] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#0b0e15] border border-white/10 p-8 shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
          <div className="flex items-center justify-between mb-6">
            <BehoBrandLockup layout="horizontal" size="sm" />
            <span className="text-[11px] font-mono text-white/45">HTTP 403</span>
          </div>

          <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center mb-5">
            <ShieldAlert className="w-5 h-5 text-[#e5be57]" />
          </div>

          <h1 className="font-['Outfit'] text-2xl font-semibold tracking-tight text-white">
            Access restricted
          </h1>
          <p className="text-sm text-white/65 mt-2 leading-relaxed">
            Your signed-in account (<span className="text-white/90">{user.email}</span> ·{' '}
            {ROLE_LABELS[user.role]}) is not authorized to open this management portal.
          </p>

          <div className="mt-7 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigateToPath(homeDest)}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#fbe59d] via-[#e5be57] to-[#c99831] text-[#08090c] font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition cursor-pointer"
            >
              <span>Go to my authorized workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigateToPath('/login');
              }}
              className="w-full h-11 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white/80 text-sm font-medium flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out and switch account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
