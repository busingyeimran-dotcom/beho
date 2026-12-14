import React, { useEffect, useState } from 'react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  MapPin,
  Navigation,
  Phone,
  Clock,
  ShieldCheck,
  Box,
} from 'lucide-react';
import {
  PHONE_CATALOG,
  PhoneProduct,
  SELLER_INFO,
  formatUgx,
} from '../data/catalog';
import { AndroidAppId, OneUIPhoneOS } from './OneUIPhoneOS';
import { ProductOSRouter } from './DeviceOSExperiences';
import { Explore3DStudio, Explore3DStudioProps } from './Explore3DStudio';
import { InteractiveShopMap } from './InteractiveShopMap';

export interface CartEntry {
  id: string;
  name: string;
  subtitle?: string;
  priceUgx: number;
  qty: number;
}

/* -------------------------------------------------------------------------- */
/* 1. Fullscreen 3D & AR Studio Modal ("Explore in 3D")                       */
/* -------------------------------------------------------------------------- */
export const Fullscreen3DModal: React.FC<Explore3DStudioProps> = (props) => (
  <Explore3DStudio {...props} />
);

/* -------------------------------------------------------------------------- */
/* 2. Full Interactive Device / Laptop / Cockpit Simulator Modal              */
/* -------------------------------------------------------------------------- */
export const FullPhoneModal: React.FC<{
  product: PhoneProduct;
  initialApp?: AndroidAppId;
  onClose: () => void;
}> = ({ product, initialApp = 'home', onClose }) => {
  const [app, setApp] = useState<AndroidAppId>(initialApp);
  const isWide = product.cameraLayout === 'car' || product.cameraLayout === 'laptop';
  const isIphone = product.cameraLayout === 'iphone-11';

  return (
    <div className="fixed inset-0 z-50 bg-black/88 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`relative w-full shadow-[0_28px_70px_rgba(0,0,0,0.85)] flex flex-col ${
          isWide
            ? 'max-w-[680px] h-[440px] max-h-[86vh] rounded-[22px] p-[7px] bg-gradient-to-b from-slate-600 via-slate-800 to-slate-950'
            : isIphone
            ? 'max-w-[366px] h-[720px] max-h-[92vh] rounded-[34px] p-[7px] bg-gradient-to-b from-[#697c6e] via-[#3c4a40] to-[#263029]'
            : 'max-w-[366px] h-[720px] max-h-[92vh] rounded-[24px] p-[7px] bg-gradient-to-b from-[#d1c9bc] via-[#7c756a] to-[#4a453f]'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Simulator"
          className="absolute -top-3 -right-3 z-40 w-9 h-9 rounded-full bg-slate-900 border border-white/25 text-white flex items-center justify-center shadow-lg hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>

        <div
          className={`flex-1 overflow-hidden relative flex flex-col bg-black border-2 border-black ${
            isIphone ? 'rounded-[28px]' : 'rounded-[16px]'
          }`}
        >
          <ProductOSRouter
            product={product}
            activeApp={app}
            onAppChange={setApp}
            renderSamsung={() => (
              <OneUIPhoneOS product={product} activeApp={app} onAppChange={setApp} />
            )}
          />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Cart & Checkout Drawer                                                  */
/* -------------------------------------------------------------------------- */
export const CartDrawer: React.FC<{
  items: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClearCart: () => void;
  onClose: () => void;
}> = ({ items, onUpdateQty, onRemove, onClearCart, onClose }) => {
  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'card' | 'pickup'>('momo');
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.priceUgx * item.qty, 0);

  const handleCheckout = () => {
    const orderNum = `OPT-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderPlaced(orderNum);
    onClearCart();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-black/75 backdrop-blur-[2px] flex justify-end">
      <div className="w-full max-w-md bg-white dark:bg-[#0a0f22] border-l border-slate-200 dark:border-white/15 h-full flex flex-col p-6 text-slate-900 dark:text-white shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-bold">Your beho Bag</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {orderPlaced ? (
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 p-6 text-center space-y-3 mt-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Order Confirmed</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Reference <span className="font-mono-tech text-emerald-700 dark:text-emerald-300">{orderPlaced}</span> is reserved at{' '}
                {SELLER_INFO.name}, {SELLER_INFO.address}.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-full bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 font-bold text-xs"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 text-sm">
              Your cart is empty. Add a phone, custom case, or 15% off bundle from the showroom.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{item.name}</div>
                  {item.subtitle && <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</div>}
                  <div className="text-xs font-bold text-[#b45309] dark:text-[#f4c84a] mt-1 tabular-nums">
                    {formatUgx(item.priceUgx * item.qty)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, -1)}
                    className="w-7 h-7 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-white/20 text-slate-700 dark:text-white flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-semibold tabular-nums">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, 1)}
                    className="w-7 h-7 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-white/20 text-slate-700 dark:text-white flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="w-7 h-7 rounded-lg text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 flex items-center justify-center ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !orderPlaced && (
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-3">
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {[
                { id: 'momo' as const, label: 'Mobile Money' },
                { id: 'card' as const, label: 'Visa / Card' },
                { id: 'pickup' as const, label: 'Pay at Shop' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`py-2 rounded-lg border font-medium transition-colors ${
                    paymentMethod === m.id
                      ? 'bg-indigo-600/12 dark:bg-indigo-600/30 border-indigo-500 dark:border-indigo-400 text-indigo-800 dark:text-white'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-300">Total</span>
              <span className="text-lg font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums">
                {formatUgx(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#5046e5] to-[#2e85ff] text-sm font-bold text-white shadow-lg hover:brightness-110 transition-all"
            >
              Complete Secure Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. OptiTech Store Catalog Modal                                            */
/* -------------------------------------------------------------------------- */
export const CatalogModal: React.FC<{
  activeProductId: string;
  products?: PhoneProduct[];
  onSelectProduct: (product: PhoneProduct) => void;
  onAddPhoneToCart: (product: PhoneProduct) => void;
  onClose: () => void;
}> = ({ activeProductId, products = PHONE_CATALOG, onSelectProduct, onAddPhoneToCart, onClose }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-[#f7fafe] dark:bg-[#0a0f22] border border-slate-200/90 dark:border-white/15 p-6 text-slate-900 dark:text-white shadow-2xl max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-white/10">
          <div>
            <h3 className="text-xl font-bold">{SELLER_INFO.name} · Flagship Showroom</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select any device to inspect in 3D, test the OS, and customize with cases.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-white/20 text-slate-700 dark:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto py-4">
          {products.map((phone) => {
            const isActive = phone.id === activeProductId;
            const showPhoto = Boolean(phone.imageUrl) && !failedImages[phone.id];
            return (
              <div
                key={phone.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  isActive
                    ? 'bg-indigo-50/75 dark:bg-indigo-950/45 border-indigo-400/80 dark:border-indigo-400/60 shadow-sm'
                    : 'bg-white dark:bg-white/5 border-slate-200/90 dark:border-white/10 hover:border-indigo-300 dark:hover:border-white/25 shadow-xs dark:shadow-none'
                }`}
              >
                <div>
                  <div className="w-full aspect-[16/10] rounded-xl overflow-hidden opti-media-stage mb-3 flex items-center justify-center">
                    {showPhoto ? (
                      <img
                        src={phone.imageUrl}
                        alt={phone.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [phone.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover object-center opti-dark-card-img"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{
                          background: `radial-gradient(circle at 50% 35%, ${phone.chassisColor}55, #0f172a 82%)`,
                        }}
                      >
                        <Box className="w-10 h-10 text-white/80" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-sky-300">
                      {phone.category || 'Phones'} · {phone.brand}
                    </span>
                    <div className="flex items-center gap-1">
                      {phone.condition && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/12 dark:bg-white/10 border border-amber-500/20 dark:border-transparent text-[9.5px] font-semibold text-amber-800 dark:text-amber-200">
                          {phone.condition}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                        -{phone.discountPercent}%
                      </span>
                    </div>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">{phone.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {phone.storage} · {phone.ram}
                  </p>

                  {/* Health % & Refurbishment Summary */}
                  {(() => {
                    const hp = phone.healthPercent ?? (phone.condition === 'Brand New' ? 100 : 85);
                    const refStatus =
                      phone.refurbishedStatus ??
                      (phone.condition === 'Brand New' ? 'Brand New Sealed' : 'Refurbished');
                    const isRef = refStatus === 'Refurbished';
                    return (
                      <div className="mt-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-2 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[10.5px]">
                          <span
                            className={`font-bold tabular-nums ${
                              hp >= 90
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : hp >= 80
                                ? 'text-sky-700 dark:text-sky-300'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {hp}% Healthy
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                              isRef
                                ? 'bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200'
                                : 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
                            }`}
                          >
                            {refStatus}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              hp >= 90
                                ? 'bg-emerald-500 dark:bg-emerald-400'
                                : hp >= 80
                                ? 'bg-sky-500 dark:bg-sky-400'
                                : 'bg-amber-500 dark:bg-amber-400'
                            }`}
                            style={{ width: `${Math.max(10, Math.min(100, hp))}%` }}
                          />
                        </div>
                        {phone.refurbishedParts && phone.refurbishedParts.length > 0 && (
                          <div className="text-[9.5px] text-slate-600 dark:text-slate-300/85 truncate">
                            {isRef ? 'Refurbished: ' : ''}
                            {phone.refurbishedParts.join(' · ')}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">{phone.cameraSpec}</p>
                </div>

                <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-[#b45309] dark:text-[#f4c84a] tabular-nums">
                      {formatUgx(phone.priceUgx)}
                    </div>
                    <div className="text-[11px] text-slate-400 line-through tabular-nums">
                      {formatUgx(phone.originalPriceUgx)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(phone);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
                    >
                      {isActive ? 'Inspecting' : 'Load in 3D'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddPhoneToCart(phone)}
                      title="Add to cart"
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Kampala Road Store Directions Modal                                     */
/* -------------------------------------------------------------------------- */
export const DirectionsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/82 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-lg max-h-[92dvh] rounded-3xl bg-white dark:bg-[#0a0f22] border border-slate-200 dark:border-white/15 p-4 sm:p-5 text-slate-900 dark:text-white shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between pb-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <h3 className="text-base sm:text-lg font-bold truncate">{SELLER_INFO.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close directions"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-3">
          <InteractiveShopMap
            variant="default"
            heightClass="h-[260px]"
            shopName={SELLER_INFO.name}
            shopAddress={SELLER_INFO.address}
          />

          <div className="rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 p-3.5 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold">
              <Navigation className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{SELLER_INFO.address}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{SELLER_INFO.hours}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="tabular-nums">{SELLER_INFO.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{SELLER_INFO.warranty}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full py-2.5 rounded-full bg-gradient-to-r from-[#5b4bff] to-[#3b82f6] font-semibold text-xs text-white shrink-0"
        >
          Done
        </button>
      </div>
    </div>
  );
};

