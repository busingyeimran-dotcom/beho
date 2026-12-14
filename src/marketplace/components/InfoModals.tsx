import React, { useState } from 'react';
import { BehoIcon } from '../../components/BehoBrand';
import {
  X,
  Play,
  CheckCircle2,
  Truck,
  ShieldCheck,
  CreditCard,
  Building,
  Smartphone,
  ArrowRight,
} from 'lucide-react';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0e121c] border border-amber-500/35 dark:border-white/20 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-2xl p-4 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#08090c] border border-[#d4af37]/40 flex items-center justify-center">
              <BehoIcon size={18} />
            </div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">Experience Shopping in 3D on beho</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-video rounded-xl overflow-hidden mt-3 bg-black flex items-center justify-center border border-stone-200 dark:border-white/10 group">
          <img
            src="/src/assets/images/hero_penthouse_shopping_1792162063058.jpg"
            alt="Video preview"
            className="w-full h-full object-cover brightness-75"
          />
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-[0_0_30px_rgba(234,179,8,0.7)] cursor-pointer hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-black ml-1" />
            </div>
            <span className="mt-3 text-xs font-semibold text-white tracking-wide">
              Click to Play 1-Min Overview
            </span>
          </div>
        </div>

        <p className="mt-3 text-xs text-stone-600 dark:text-neutral-300 leading-relaxed">
          See how beho bridges physical showroom touch with digital commerce across East Africa and globally.
        </p>
      </div>
    </div>
  );
};

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TrackingModal: React.FC<TrackingModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0e121c] border border-amber-500/35 dark:border-white/20 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-2xl p-5 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 flex items-center justify-center text-amber-700 dark:text-amber-400">
              <Truck className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">Uganda Doorstep Delivery Tracker</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/90 dark:border-white/10">
          <div className="flex items-center justify-between text-xs">
            <span className="text-stone-500 dark:text-neutral-400">Waybill #BEHO-84920</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-semibold text-[10px]">
              Out for Delivery
            </span>
          </div>
          <p className="text-xs font-bold text-stone-900 dark:text-white mt-1">Kampala Central ➔ Entebbe Corridor</p>
          <p className="text-[11px] text-stone-500 dark:text-neutral-400">Driver: Dennis Okello (+256 772 491 820)</p>
        </div>

        <div className="mt-4 space-y-3 relative pl-6 border-l-2 border-amber-500/40 ml-2 text-xs">
          <div>
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-amber-500 dark:bg-amber-400 border-2 border-white dark:border-black" />
            <p className="font-bold text-stone-900 dark:text-white">Dispatch Hub Kampala</p>
            <p className="text-[11px] text-stone-500 dark:text-neutral-400">08:15 AM — Loaded on beho Fleet Truck #04</p>
          </div>
          <div>
            <div className="absolute -left-[9px] top-12 w-4 h-4 rounded-full bg-amber-500 dark:bg-amber-400 border-2 border-white dark:border-black" />
            <p className="font-bold text-stone-900 dark:text-white">In Transit on Kampala Road</p>
            <p className="text-[11px] text-stone-500 dark:text-neutral-400">11:30 AM — Moving smoothly</p>
          </div>
          <div>
            <div className="absolute -left-[9px] top-24 w-4 h-4 rounded-full bg-stone-300 dark:bg-white/20 border-2 border-white dark:border-black" />
            <p className="font-bold text-stone-500 dark:text-neutral-400">Expected Delivery</p>
            <p className="text-[11px] text-stone-400 dark:text-neutral-500">Today before 4:30 PM</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 py-2 rounded-full bg-amber-400 text-black font-bold text-xs"
        >
          Close Tracker
        </button>
      </div>
    </div>
  );
};

interface PaymentMethodsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentMethodsModal: React.FC<PaymentMethodsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-[#0e121c] border border-amber-500/35 dark:border-white/20 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-2xl p-5 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-500/15 dark:bg-blue-500/20 flex items-center justify-center text-blue-700 dark:text-blue-400">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-white">Accepted Payment Methods</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/90 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-8 rounded bg-[#ffcc00] text-black font-extrabold text-xs flex items-center justify-center">
                MTN
              </div>
              <div>
                <p className="font-bold text-stone-900 dark:text-white">MTN Mobile Money</p>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Instant push prompt to *165#</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>

          <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/90 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-8 rounded bg-[#ff0000] text-white font-bold text-xs flex items-center justify-center">
                airtel
              </div>
              <div>
                <p className="font-bold text-stone-900 dark:text-white">Airtel Money</p>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">Instant push prompt to *185#</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>

          <div className="p-3 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200/90 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-8 rounded bg-[#1a1f71] text-white font-black italic text-xs flex items-center justify-center border border-white/20">
                VISA
              </div>
              <div>
                <p className="font-bold text-stone-900 dark:text-white">Visa & Mastercard</p>
                <p className="text-[10px] text-stone-500 dark:text-neutral-400">3D Secure 2.0 Global Card processing</p>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-2.5 rounded-full bg-amber-400 text-black font-bold text-xs"
        >
          Done
        </button>
      </div>
    </div>
  );
};

interface SellerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SellerModal: React.FC<SellerModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0e121c] border border-amber-500/40 dark:border-amber-500/30 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(32,22,8,0.22)] dark:shadow-2xl p-6 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#08090c] border border-[#d4af37]/40 flex items-center justify-center">
              <BehoIcon size={18} />
            </div>
            <h3 className="text-base font-bold text-stone-900 dark:text-white">Launch Your 3D Store on beho</h3>
          </div>
          <button
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
            className="p-1 rounded text-stone-500 dark:text-neutral-400 hover:text-stone-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-stone-600 dark:text-neutral-300 mt-3 leading-relaxed">
          Transform your physical storefront or product catalogue into interactive 3D spaces with automated AI sales agents.
        </p>

        {submitted ? (
          <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
            Your 3D Store application has been submitted to the beho Seller Onboarding team!
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            <input
              type="text"
              placeholder="Store Name (e.g. Kampala Prestige Furniture)"
              className="w-full p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
            />
            <input
              type="text"
              placeholder="Business Category (e.g. Home & Living, Electronics)"
              className="w-full p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
            />
            <input
              type="tel"
              placeholder="WhatsApp Phone Number (+256...)"
              className="w-full p-2.5 rounded-xl bg-[#f7f4ec] dark:bg-white/5 border border-stone-200 dark:border-white/10 text-xs text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-neutral-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400"
            />
          </div>
        )}

        <button
          onClick={() => {
            if (submitted) {
              setSubmitted(false);
              onClose();
            } else {
              setSubmitted(true);
            }
          }}
          className="w-full mt-5 py-2.5 rounded-full bg-gradient-to-r from-[#d4af37] via-[#f2cf72] to-[#c99732] text-black font-bold text-xs shadow-[0_0_15px_rgba(234,179,8,0.3)] cursor-pointer"
        >
          {submitted ? 'Done' : 'Submit Onboarding Request'}
        </button>
      </div>
    </div>
  );
};
