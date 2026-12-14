import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Car,
  Footprints,
  LocateFixed,
  LocateOff,
  MapPin,
  Navigation,
  RefreshCw,
} from 'lucide-react';
import { SELLER_INFO } from '../data/catalog';
import { useAppTheme } from '../utils/theme';

// OptiTech Mobile Store on Kampala Road, Kampala, Uganda
export const SHOP_COORDS = {
  lat: 0.31361,
  lng: 32.58112,
};

// Default buyer preview origin (~1.9 km NW near Makerere / Nakasero) used only
// while awaiting or when browser geolocation is blocked in embedded frames.
const FALLBACK_USER_COORDS = {
  lat: 0.3264,
  lng: 32.5735,
};

export function resolveShopCoordsFromLocation(location?: string): { lat: number; lng: number } {
  const loc = (location || '').toLowerCase();
  if (loc.includes('dubai') || loc.includes('burj')) return { lat: 25.1972, lng: 55.2744 };
  if (loc.includes('zanzibar') || loc.includes('nungwi') || loc.includes('stone town')) return { lat: -6.1659, lng: 39.2026 };
  if (loc.includes('entebbe') || loc.includes('victoria')) return { lat: 0.0612, lng: 32.4435 };
  if (loc.includes('munyonyo') || loc.includes('speke')) return { lat: 0.2371, lng: 32.6137 };
  if (loc.includes('kololo')) return { lat: 0.3264, lng: 32.5937 };
  if (loc.includes('acacia') || loc.includes('kisementi')) return { lat: 0.3333, lng: 32.5861 };
  if (loc.includes('lugogo')) return { lat: 0.3269, lng: 32.6075 };
  if (loc.includes('ntinda')) return { lat: 0.3497, lng: 32.6132 };
  if (loc.includes('bugolobi')) return { lat: 0.3145, lng: 32.6225 };
  if (loc.includes('nakawa')) return { lat: 0.3324, lng: 32.6147 };
  if (loc.includes('nakasero')) return { lat: 0.3228, lng: 32.5784 };
  if (loc.includes('naguru')) return { lat: 0.3401, lng: 32.6012 };
  if (loc.includes('muyenga')) return { lat: 0.2896, lng: 32.6164 };
  if (loc.includes('industrial') || loc.includes('6th street') || loc.includes('namanve')) return { lat: 0.3121, lng: 32.6016 };
  if (loc.includes('jinja')) return { lat: 0.4479, lng: 33.2026 };
  if (loc.includes('nairobi')) return { lat: -1.2921, lng: 36.8219 };
  if (loc.includes('kigali')) return { lat: -1.9441, lng: 30.0619 };
  return SHOP_COORDS;
}

type TravelModeKey = 'WALKING' | 'DRIVING';

interface RouteSummary {
  durationMinutes: number;
  distanceMeters: number;
  mode: TravelModeKey;
  source: 'google' | 'estimate';
}

interface InteractiveShopMapProps {
  variant?: 'default' | 'monochrome' | 'obsidian';
  heightClass?: string;
  shopName?: string;
  shopAddress?: string;
  destCoords?: { lat: number; lng: number };
  showDirectionsButton?: boolean;
  onOpenDirections?: () => void;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

// Haversine distance in meters (used to throttle tiny GPS jitter & provide fallback estimates if quota/network unavailable)
function distanceMetersBetween(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function estimateFallbackSummary(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  mode: TravelModeKey
): RouteSummary {
  // Street-grid multiplier ~1.28x straight line
  const streetMeters = Math.max(250, distanceMetersBetween(origin, dest) * 1.28);
  // Typical Kampala walking ~4.7 km/h, urban car/boda ride ~14-18 km/h
  const speedMpm = mode === 'WALKING' ? 78 : 165;
  return {
    durationMinutes: Math.max(1, Math.round(streetMeters / speedMpm)),
    distanceMeters: Math.round(streetMeters),
    mode,
    source: 'estimate',
  };
}

function isQuotaError(err: unknown): boolean {
  const text =
    typeof err === 'string'
      ? err
      : err instanceof Error
      ? `${err.name} ${err.message}`
      : JSON.stringify(err ?? '');
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('429') ||
    text.includes('QuotaExceeded') ||
    text.includes('OverQuotaMapError')
  );
}

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;

interface RouteLayerProps {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  activeMode: TravelModeKey;
  monochrome: boolean;
  onSummaries: (summaries: Partial<Record<TravelModeKey, RouteSummary>>) => void;
  onLoadingChange: (loading: boolean) => void;
}

/**
 * Computes and renders active WALKING / DRIVING routes via Maps JS SDK
 * google.maps.routes.Route.computeRoutes() with strict loop & quota protection.
 */
const ShopRouteLayer: React.FC<RouteLayerProps> = ({
  originLat,
  originLng,
  destLat,
  destLng,
  activeMode,
  monochrome,
  onSummaries,
  onLoadingChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  // Cache settled route summaries & polylines per (roundedOrigin|mode) to avoid redundant quota usage on toggle
  const summaryCacheRef = useRef<Record<string, RouteSummary>>({});
  const onSummariesRef = useRef(onSummaries);
  const onLoadingChangeRef = useRef(onLoadingChange);
  onSummariesRef.current = onSummaries;
  onLoadingChangeRef.current = onLoadingChange;

  // Round to 4 decimals (~11m) so minor GPS jitter doesn't re-trigger API calls
  const oLat = Number(originLat.toFixed(4));
  const oLng = Number(originLng.toFixed(4));
  const dLat = Number(destLat.toFixed(4));
  const dLng = Number(destLng.toFixed(4));

  useEffect(() => {
    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const pairKey = `${oLat},${oLng}->${dLat},${dLng}`;
    const requestKey = `${pairKey}:${activeMode}`;

    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    onLoadingChangeRef.current(true);

    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: oLat, lng: oLng },
        destination: { lat: dLat, lng: dLng },
        travelMode: activeMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onLoadingChangeRef.current(false);

        const route = routes?.[0];
        if (!route) return;

        // Render route polyline via native createPolylines()
        const newPolylines = route.createPolylines();
        const strokeColor = monochrome
          ? activeMode === 'WALKING'
            ? '#e5e7eb'
            : '#ffffff'
          : activeMode === 'WALKING'
          ? '#38bdf8'
          : '#6366f1';

        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor,
            strokeOpacity: 0.94,
            strokeWeight: activeMode === 'WALKING' ? 4 : 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (route.viewport) {
          map.fitBounds(route.viewport, { top: 28, right: 28, bottom: 28, left: 28 });
        }

        const durationMs =
          typeof route.durationMillis === 'number' ? route.durationMillis : 0;
        const distanceMeters =
          typeof route.distanceMeters === 'number'
            ? route.distanceMeters
            : distanceMetersBetween({ lat: oLat, lng: oLng }, { lat: dLat, lng: dLng });

        const primarySummary: RouteSummary = {
          durationMinutes: Math.max(1, Math.round(durationMs / 60000)),
          distanceMeters,
          mode: activeMode,
          source: 'google',
        };
        summaryCacheRef.current[requestKey] = primarySummary;

        // Also compute the companion mode once per origin pair if not yet cached
        const otherMode: TravelModeKey = activeMode === 'WALKING' ? 'DRIVING' : 'WALKING';
        const otherKey = `${pairKey}:${otherMode}`;
        const cachedOther = summaryCacheRef.current[otherKey];

        if (cachedOther) {
          onSummariesRef.current({
            [activeMode]: primarySummary,
            [otherMode]: cachedOther,
          });
        } else {
          // Immediately surface primary + realistic estimate for secondary while fetching secondary
          onSummariesRef.current({
            [activeMode]: primarySummary,
            [otherMode]: estimateFallbackSummary(
              { lat: oLat, lng: oLng },
              { lat: dLat, lng: dLng },
              otherMode
            ),
          });

          routesLib.Route.computeRoutes({
            origin: { lat: oLat, lng: oLng },
            destination: { lat: dLat, lng: dLng },
            travelMode: otherMode,
            fields: ['distanceMeters', 'durationMillis'],
          })
            .then(({ routes: altRoutes }) => {
              if (cancelled) return;
              const altRoute = altRoutes?.[0];
              if (!altRoute) return;
              const altMs =
                typeof altRoute.durationMillis === 'number' ? altRoute.durationMillis : 0;
              const altDist =
                typeof altRoute.distanceMeters === 'number'
                  ? altRoute.distanceMeters
                  : distanceMeters;
              const altSummary: RouteSummary = {
                durationMinutes: Math.max(1, Math.round(altMs / 60000)),
                distanceMeters: altDist,
                mode: otherMode,
                source: 'google',
              };
              summaryCacheRef.current[otherKey] = altSummary;
              onSummariesRef.current({ [otherMode]: altSummary });
            })
            .catch((altErr: unknown) => {
              if (isQuotaError(altErr)) {
                window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
              }
            });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        // Latch key and NEVER auto-retry inside catch
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onLoadingChangeRef.current(false);

        if (isQuotaError(error)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        // Provide graceful non-crashing distance/time estimate if routing fails
        onSummariesRef.current({
          WALKING: estimateFallbackSummary(
            { lat: oLat, lng: oLng },
            { lat: dLat, lng: dLng },
            'WALKING'
          ),
          DRIVING: estimateFallbackSummary(
            { lat: oLat, lng: oLng },
            { lat: dLat, lng: dLng },
            'DRIVING'
          ),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, oLat, oLng, dLat, dLng, activeMode, monochrome]);

  // Remove polylines on unmount
  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

export const InteractiveShopMap: React.FC<InteractiveShopMapProps> = ({
  variant = 'default',
  heightClass = 'h-[210px]',
  shopName = SELLER_INFO.name,
  shopAddress = SELLER_INFO.address,
  destCoords,
  showDirectionsButton = false,
  onOpenDirections,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const monochrome = variant === 'monochrome' || variant === 'obsidian';
  const obsidian = variant === 'obsidian';
  const { isLight } = useAppTheme();

  const targetCoords = destCoords ?? SHOP_COORDS;
  const defaultOrigin =
    distanceMetersBetween(FALLBACK_USER_COORDS, targetCoords) > 150_000
      ? { lat: targetCoords.lat + 0.011, lng: targetCoords.lng - 0.009 }
      : FALLBACK_USER_COORDS;

  const [activeMode, setActiveMode] = useState<TravelModeKey>('DRIVING');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>(defaultOrigin);
  const [locationMode, setLocationMode] = useState<
    'locating' | 'live' | 'custom' | 'paused' | 'fallback'
  >('locating');
  const [trackingEnabled, setTrackingEnabled] = useState<boolean>(true);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const [summaries, setSummaries] = useState<Record<TravelModeKey, RouteSummary>>(() => ({
    WALKING: estimateFallbackSummary(defaultOrigin, targetCoords, 'WALKING'),
    DRIVING: estimateFallbackSummary(defaultOrigin, targetCoords, 'DRIVING'),
  }));

  const watchIdRef = useRef<number | null>(null);
  const lastAppliedCoordsRef = useRef<{ lat: number; lng: number }>(defaultOrigin);

  useEffect(() => {
    setSummaries({
      WALKING: estimateFallbackSummary(userCoords, targetCoords, 'WALKING'),
      DRIVING: estimateFallbackSummary(userCoords, targetCoords, 'DRIVING'),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetCoords.lat, targetCoords.lng]);

  const stopTracking = () => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTrackingEnabled(false);
    setLocationMode('paused');
  };

  const requestLiveLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationMode('fallback');
      return;
    }
    setTrackingEnabled(true);
    setLocationMode('locating');

    const applyPosition = (pos: GeolocationPosition) => {
      const next = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      // Only update route origin when moved > 35m to avoid jittering quota
      const moved = distanceMetersBetween(lastAppliedCoordsRef.current, next);
      if (moved >= 35 || locationMode !== 'live') {
        lastAppliedCoordsRef.current = next;
        setUserCoords(next);
      }
      setLocationMode('live');
    };

    const handleGeoError = () => {
      // Keep clean Kampala start point & let user tap anywhere on the map to set origin
      setLocationMode('fallback');
    };

    navigator.geolocation.getCurrentPosition(applyPosition, handleGeoError, {
      enableHighAccuracy: true,
      timeout: 7000,
      maximumAge: 15000,
    });

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      applyPosition,
      () => {
        // Silent watch fallback
      },
      {
        enableHighAccuracy: false,
        timeout: 12000,
        maximumAge: 30000,
      }
    );
  };

  // Immediately track buyer location on mount (with revocable Live GPS toggle in header)
  useEffect(() => {
    requestLiveLocation();
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSummariesUpdate = (partial: Partial<Record<TravelModeKey, RouteSummary>>) => {
    setSummaries((prev) => ({
      WALKING: partial.WALKING ?? prev.WALKING,
      DRIVING: partial.DRIVING ?? prev.DRIVING,
    }));
  };

  const activeSummary = summaries[activeMode];
  const walkingSummary = summaries.WALKING;
  const drivingSummary = summaries.DRIVING;

  const stopMapPropagation = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      onPointerDown={stopMapPropagation}
      onTouchStart={stopMapPropagation}
      className={`rounded-2xl border p-3 space-y-2.5 ${
        obsidian
          ? 'bg-[#0b0c10] border-white/[0.1]'
          : monochrome
          ? 'bg-white/[0.05] border-white/[0.14]'
          : 'bg-white dark:bg-[#0b1022] border-slate-200/90 dark:border-white/12 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.12)] dark:shadow-none'
      }`}
    >
      {/* Top Location Header + Live GPS Status / Revocable Toggle */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              obsidian
                ? 'bg-[#f2cf72]/15 border border-[#f2cf72]/35 text-[#f2cf72]'
                : monochrome
                ? 'bg-white/[0.1] border border-white/[0.15] text-white'
                : 'bg-indigo-50 border border-indigo-200 text-indigo-600 dark:bg-indigo-500/20 dark:border-indigo-400/35 dark:text-sky-300'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className={`text-[12.5px] font-bold leading-tight truncate ${monochrome ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
              {shopName}
            </div>
            <div
              className={`text-[10.5px] truncate mt-0.5 ${
                monochrome ? 'text-neutral-300' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {shopAddress}
            </div>
          </div>
        </div>

        {/* Revocable Live GPS Consent / Re-center Control */}
        <button
          type="button"
          onClick={() => (trackingEnabled ? stopTracking() : requestLiveLocation())}
          title={
            trackingEnabled
              ? 'Live location tracking active — tap to pause'
              : 'Tap to track your live GPS location'
          }
          className={`shrink-0 h-7 px-2.5 rounded-xl border text-[10px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
            locationMode === 'live' && trackingEnabled
              ? monochrome
                ? 'bg-white/[0.18] border-white/35 text-white'
                : 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-400/45 dark:text-emerald-200'
              : monochrome
              ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/[0.14] text-neutral-200'
              : 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-700 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/14 dark:text-slate-200'
          }`}
        >
          {locationMode === 'locating' ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : trackingEnabled ? (
            <LocateFixed className="w-3 h-3" />
          ) : (
            <LocateOff className="w-3 h-3" />
          )}
          <span>
            {locationMode === 'live'
              ? 'Live GPS'
              : locationMode === 'locating'
              ? 'Locating'
              : locationMode === 'custom'
              ? 'Pin Set'
              : 'Track Me'}
          </span>
        </button>
      </div>

      {/* Live Dual Travel Time Mode Switcher (Ride vs Walk) */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveMode('DRIVING')}
          className={`rounded-xl px-2.5 py-2 border text-left transition-all flex items-center justify-between gap-1.5 ${
            activeMode === 'DRIVING'
              ? monochrome
                ? 'bg-white/[0.18] border-white/40 text-white shadow-sm'
                : 'bg-indigo-50 border-indigo-400 text-indigo-950 dark:bg-gradient-to-r dark:from-[#4f46e5]/35 dark:to-[#2563eb]/35 dark:border-indigo-400/70 dark:text-white shadow-xs dark:shadow-[0_4px_16px_rgba(79,70,229,0.28)]'
              : monochrome
              ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.1] text-neutral-300'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] dark:border-white/10 dark:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Car
              className={`w-4 h-4 shrink-0 ${
                activeMode === 'DRIVING'
                  ? monochrome
                    ? 'text-white'
                    : 'text-indigo-600 dark:text-indigo-300'
                  : 'text-slate-400'
              }`}
            />
            <div className="min-w-0">
              <div className="text-[12px] font-bold tabular-nums leading-tight truncate">
                {formatDuration(drivingSummary.durationMinutes)} ride
              </div>
              <div className="text-[9.5px] opacity-75 tabular-nums truncate">
                {formatDistance(drivingSummary.distanceMeters)}
              </div>
            </div>
          </div>
          {activeMode === 'DRIVING' && (
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                monochrome ? 'bg-white' : 'bg-indigo-500 dark:bg-indigo-400'
              }`}
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveMode('WALKING')}
          className={`rounded-xl px-2.5 py-2 border text-left transition-all flex items-center justify-between gap-1.5 ${
            activeMode === 'WALKING'
              ? monochrome
                ? 'bg-white/[0.18] border-white/40 text-white shadow-sm'
                : 'bg-sky-50 border-sky-400 text-sky-950 dark:bg-gradient-to-r dark:from-[#0284c7]/35 dark:to-[#2563eb]/35 dark:border-sky-400/70 dark:text-white shadow-xs dark:shadow-[0_4px_16px_rgba(56,189,248,0.24)]'
              : monochrome
              ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.1] text-neutral-300'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-white/[0.03] dark:hover:bg-white/[0.07] dark:border-white/10 dark:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Footprints
              className={`w-4 h-4 shrink-0 ${
                activeMode === 'WALKING'
                  ? monochrome
                    ? 'text-white'
                    : 'text-sky-600 dark:text-sky-300'
                  : 'text-slate-400'
              }`}
            />
            <div className="min-w-0">
              <div className="text-[12px] font-bold tabular-nums leading-tight truncate">
                {formatDuration(walkingSummary.durationMinutes)} walk
              </div>
              <div className="text-[9.5px] opacity-75 tabular-nums truncate">
                {formatDistance(walkingSummary.distanceMeters)}
              </div>
            </div>
          </div>
          {activeMode === 'WALKING' && (
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                monochrome ? 'bg-white' : 'bg-sky-500 dark:bg-sky-400'
              }`}
            />
          )}
        </button>
      </div>

      {/* Interactive Google Maps Canvas (Explicit Height, Zero Legacy APIs) */}
      <div
        className={`relative w-full ${heightClass} rounded-xl overflow-hidden border ${
          monochrome ? 'border-white/[0.18] bg-[#14161b]' : 'border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-[#0a1124]'
        }`}
      >
        {apiKey ? (
          <APIProvider
            apiKey={apiKey}
            libraries={['routes', 'marker']}
            language="en"
            region="UG"
          >
            <GoogleMap
              key={`${targetCoords.lat.toFixed(4)},${targetCoords.lng.toFixed(4)}`}
              className="w-full h-full"
              style={{ width: '100%', height: '100%' }}
              defaultCenter={{
                lat: (targetCoords.lat + defaultOrigin.lat) / 2,
                lng: (targetCoords.lng + defaultOrigin.lng) / 2,
              }}
              defaultZoom={14}
              mapId="DEMO_MAP_ID"
              colorScheme={monochrome ? 'DARK' : isLight ? 'LIGHT' : 'DARK'}
              gestureHandling="greedy"
              disableDefaultUI={false}
              streetViewControl={false}
              mapTypeControl={false}
              fullscreenControl={false}
              zoomControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              onClick={(ev) => {
                const latLng = ev.detail?.latLng;
                if (!latLng) return;
                const picked = { lat: latLng.lat, lng: latLng.lng };
                lastAppliedCoordsRef.current = picked;
                setUserCoords(picked);
                setLocationMode('custom');
              }}
            >
              {/* Shop Advanced Marker */}
              <AdvancedMarker position={targetCoords} title={shopName}>
                <div className="flex flex-col items-center">
                  <div
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold shadow-lg border whitespace-nowrap mb-1 ${
                      obsidian
                        ? 'bg-[#12100b] text-[#f6d97e] border-[#f2cf72]/45'
                        : monochrome
                        ? 'bg-[#18191e] text-white border-white/30'
                        : 'bg-[#1e1b4b] text-white border-indigo-400/60'
                    }`}
                  >
                    {shopName}
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full border-2 border-white shadow-xl flex items-center justify-center ${
                      obsidian ? 'bg-[#d4a843]' : monochrome ? 'bg-neutral-900' : 'bg-[#4f46e5]'
                    }`}
                  >
                    <MapPin className={`w-3.5 h-3.5 ${obsidian ? 'text-[#0b0c10]' : 'text-white'}`} />
                  </div>
                </div>
              </AdvancedMarker>

              {/* Buyer Live Location Advanced Marker */}
              <AdvancedMarker position={userCoords} title="Your starting location">
                <div className="relative flex items-center justify-center">
                  <span
                    className={`absolute w-7 h-7 rounded-full opacity-35 ${
                      monochrome ? 'bg-white' : 'bg-sky-400'
                    }`}
                  />
                  <span
                    className={`relative w-3.5 h-3.5 rounded-full border-2 border-white shadow-md ${
                      monochrome ? 'bg-neutral-200' : 'bg-sky-500'
                    }`}
                  />
                </div>
              </AdvancedMarker>

              <ShopRouteLayer
                originLat={userCoords.lat}
                originLng={userCoords.lng}
                destLat={targetCoords.lat}
                destLng={targetCoords.lng}
                activeMode={activeMode}
                monochrome={monochrome}
                onSummaries={handleSummariesUpdate}
                onLoadingChange={setRouteLoading}
              />
            </GoogleMap>
          </APIProvider>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 text-xs text-slate-300">
            <MapPin className="w-5 h-5 text-sky-400 mb-1.5" />
            <div className="font-semibold text-white">{shopName}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{shopAddress}</div>
          </div>
        )}

        {/* Compact Top-Left Live Status Chip inside Map */}
        <div
          className={`pointer-events-none absolute top-2 left-2 px-2 py-1 rounded-lg text-[9.5px] font-medium border shadow-md flex items-center gap-1.5 ${
            monochrome
              ? 'bg-[#18191e]/88 border-white/15 text-neutral-200'
              : 'bg-white/92 dark:bg-[#090e1f]/90 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              locationMode === 'live'
                ? 'bg-emerald-500 dark:bg-emerald-400'
                : locationMode === 'custom'
                ? 'bg-sky-500 dark:bg-sky-400'
                : 'bg-amber-500 dark:bg-amber-400'
            }`}
          />
          <span>
            {routeLoading
              ? 'Updating route…'
              : locationMode === 'live'
              ? 'Your live GPS → Shop'
              : locationMode === 'custom'
              ? 'Pinned start → Shop'
              : 'Tap map to set your start'}
          </span>
        </div>
      </div>

      {/* Footer Info & Optional Directions Action */}
      <div className="flex items-center justify-between gap-2 text-[10px]">
        <span className={monochrome ? 'text-neutral-300/85' : 'text-slate-600 dark:text-slate-300/85'}>
          {activeMode === 'DRIVING' ? 'Fastest ride' : 'Walking route'} ·{' '}
          <strong className={`${monochrome ? 'text-white' : 'text-slate-900 dark:text-white'} tabular-nums`}>
            {formatDuration(activeSummary.durationMinutes)}
          </strong>{' '}
          ({formatDistance(activeSummary.distanceMeters)})
        </span>
        {showDirectionsButton && onOpenDirections && (
          <button
            type="button"
            onClick={onOpenDirections}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition-colors shrink-0 ${
              monochrome
                ? 'bg-white/[0.14] hover:bg-white/[0.22] text-white border border-white/[0.18]'
                : 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600/85 dark:hover:bg-indigo-500 text-white'
            }`}
          >
            <Navigation className="w-3 h-3" />
            <span>Route Details</span>
          </button>
        )}
      </div>
    </div>
  );
};
