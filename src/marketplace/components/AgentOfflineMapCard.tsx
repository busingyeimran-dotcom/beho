import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Phone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AgentRichCard } from '../agent/types';

type ShopMapCardData = Extract<AgentRichCard, { type: 'shop_map' }>;

interface AgentOfflineMapCardProps {
  mapData: ShopMapCardData;
  compact?: boolean;
  isDark?: boolean;
  onOpenDirections?: () => void;
}

/**
 * 100% Offline interactive architectural street map card rendered directly inside the chat
 * whenever the user asks for shop location, directions, or Kampala Road map.
 */
export const AgentOfflineMapCard: React.FC<AgentOfflineMapCardProps> = ({
  mapData,
  compact = false,
  isDark,
  onOpenDirections,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    try {
      navigator.clipboard?.writeText(`${mapData.businessName} — ${mapData.address}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const cardSurface =
    isDark === undefined
      ? 'bg-white border-slate-200/90 text-slate-900 dark:bg-[#0c1428] dark:border-sky-400/25 dark:text-slate-100'
      : isDark
      ? 'bg-[#0c1428] border-sky-400/25 text-slate-100'
      : 'bg-white border-slate-200/90 text-slate-900';

  const mutedText =
    isDark === undefined
      ? 'text-slate-500 dark:text-slate-400'
      : isDark
      ? 'text-slate-400'
      : 'text-slate-500';

  return (
    <div className={`mt-2.5 w-full rounded-2xl border overflow-hidden ${cardSurface}`}>
      {/* Interactive 100% Offline Vector Street Map Viewport */}
      <div
        className={`relative w-full overflow-hidden bg-[#0a1329] ${
          compact ? 'h-36' : 'h-44'
        }`}
      >
        <svg
          viewBox="0 0 360 190"
          role="img"
          aria-label={`Offline map showing ${mapData.businessName} at ${mapData.address}`}
          style={{
            transform: zoomed ? 'scale(1.28)' : 'scale(1)',
            transformOrigin: '54% 48%',
          }}
          className="w-full h-full transition-transform duration-300 ease-out"
        >
          <defs>
            <linearGradient id="mapBgGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0b1530" />
              <stop offset="100%" stopColor="#070e20" />
            </linearGradient>
            <radialGradient id="pinBeacon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="360" height="190" fill="url(#mapBgGrad)" />

          {/* Architectural City Blocks */}
          <g fill="#122042" stroke="#1d3363" strokeWidth="0.7">
            <rect x="14" y="14" width="66" height="44" rx="4" />
            <rect x="92" y="14" width="74" height="40" rx="4" />
            <rect x="180" y="14" width="72" height="44" rx="4" />
            <rect x="266" y="16" width="78" height="42" rx="4" />
            <rect x="16" y="114" width="62" height="58" rx="4" />
            <rect x="268" y="116" width="76" height="56" rx="4" />
            {/* Mabirizi Complex Highlighted Footprint */}
            <rect x="174" y="72" width="52" height="34" rx="5" fill="#1b346b" stroke="#38bdf8" strokeWidth="1.1" />
          </g>

          {/* City Square Park Green Zone */}
          <rect
            x="92"
            y="116"
            width="88"
            height="54"
            rx="8"
            fill="#0d2c30"
            stroke="#165a5e"
            strokeWidth="0.9"
          />
          <text x="136" y="146" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontWeight="600" opacity="0.85">
            City Square
          </text>

          {/* Secondary Streets */}
          <g stroke="#223b70" strokeWidth="6" strokeLinecap="round">
            <line x1="84" y1="0" x2="84" y2="190" />
            <line x1="170" y1="0" x2="170" y2="190" />
            <line x1="258" y1="0" x2="258" y2="190" />
          </g>

          {/* Main Artery: Kampala Road */}
          <path
            d="M 0 94 Q 120 82 220 90 T 360 82"
            fill="none"
            stroke="#2a4a8f"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 0 94 Q 120 82 220 90 T 360 82"
            fill="none"
            stroke="#60a5fa"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            opacity="0.7"
          />

          {/* Highlighted Walking Route from City Square to Shop */}
          <path
            d="M 136 116 L 136 92 L 200 90"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Road & Landmark Labels */}
          <text x="46" y="88" fill="#cbd5e1" fontSize="8" fontWeight="700" letterSpacing="0.5">
            KAMPALA RD
          </text>
          <text x="292" y="76" fill="#94a3b8" fontSize="7.5" fontWeight="600">
            JINJA RD
          </text>
          <text x="216" y="40" textAnchor="middle" fill="#93c5fd" fontSize="7.5" fontWeight="600">
            Bank of Uganda
          </text>
          <text x="305" y="148" textAnchor="middle" fill="#94a3b8" fontSize="7.5">
            Cham Towers
          </text>

          {/* Store Location Pin */}
          <circle cx="200" cy="89" r="24" fill="url(#pinBeacon)" />
          <circle cx="200" cy="89" r="7.5" fill="#2563eb" stroke="#ffffff" strokeWidth="2.4" />
          <g transform="translate(200, 62)">
            <rect x="-52" y="-12" width="104" height="20" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
            <text x="0" y="1" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700">
              {mapData.businessName.slice(0, 18)}
            </text>
          </g>
        </svg>

        {/* Top-Right Interactive Map Zoom Control */}
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Zoom out map' : 'Zoom in map'}
          className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-white/15 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
        >
          {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
        </button>

        {/* Offline Vector Coordinates Overlay */}
        <div className="absolute bottom-2 left-2.5 text-[10px] font-mono text-sky-200/90 bg-slate-950/70 px-2 py-0.5 rounded-md border border-white/10 backdrop-blur-sm">
          {mapData.coordinatesLabel} · Offline Map
        </div>
      </div>

      {/* Store Location Details & Working Quick Actions */}
      <div className="p-3 space-y-2">
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold leading-snug">{mapData.businessName}</div>
            <div className={`text-[11px] leading-snug mt-0.5 ${mutedText}`}>
              {mapData.address}
            </div>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] ${mutedText}`}>
          {mapData.openingHours && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 shrink-0" />
              {mapData.openingHours}
            </span>
          )}
          {mapData.landmarks[0] && (
            <>
              <span aria-hidden="true">·</span>
              <span>{mapData.landmarks[0]}</span>
            </>
          )}
        </div>

        <div className="pt-0.5 flex items-center gap-1.5">
          {onOpenDirections && (
            <button
              type="button"
              onClick={onOpenDirections}
              className="flex-1 h-8 px-2.5 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#0284c7] hover:brightness-110 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            >
              <Navigation className="w-3 h-3 shrink-0" />
              <span>Directions</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyAddress}
            className="flex-1 h-8 px-2.5 rounded-xl bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/8 dark:hover:bg-white/14 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 shrink-0" />
                <span>Copy Address</span>
              </>
            )}
          </button>

          <a
            href={`tel:${mapData.contactPhone.replace(/\s+/g, '')}`}
            className="h-8 px-2.5 rounded-xl bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/8 dark:hover:bg-white/14 text-[11px] font-semibold inline-flex items-center justify-center gap-1 active:scale-95 transition-colors shrink-0"
          >
            <Phone className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Call</span>
          </a>
        </div>
      </div>
    </div>
  );
};
