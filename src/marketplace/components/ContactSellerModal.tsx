import React, { useState } from 'react';
import {
  BadgeCheck,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getWhatsAppHref, normalizeUgandaPhone } from '../data/userListingsStore';

export interface ContactSellerModalProps {
  isOpen: boolean;
  onClose: () => void;
  sellerName: string;
  sellerTier?: string;
  sellerLocation?: string;
  phone: string;
  whatsapp?: string;
  productTitle?: string;
  onOpenChat?: () => void;
}

export const ContactSellerModal: React.FC<ContactSellerModalProps> = ({
  isOpen,
  onClose,
  sellerName,
  sellerTier,
  sellerLocation,
  phone,
  whatsapp,
  productTitle,
  onOpenChat,
}) => {
  const [copiedKey, setCopiedKey] = useState<'phone' | 'whatsapp' | null>(null);

  if (!isOpen) return null;

  const formattedPhone = normalizeUgandaPhone(phone);
  const formattedWhatsapp = normalizeUgandaPhone(whatsapp || phone);

  const handleCopy = (key: 'phone' | 'whatsapp', val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-950/60 dark:bg-black/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Contact Seller"
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0e1320] border-t sm:border border-stone-200/90 dark:border-white/12 p-5 pb-7 sm:pb-5 shadow-2xl text-left space-y-4"
      >
        <div className="w-10 h-1 rounded-full bg-stone-300 dark:bg-white/20 mx-auto sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-extrabold text-stone-900 dark:text-white font-['Outfit'] truncate">
                {sellerName}
              </h3>
              <BadgeCheck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            </div>
            {(sellerTier || sellerLocation) && (
              <p className="text-xs text-stone-500 dark:text-neutral-400 mt-0.5 flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="truncate">{sellerLocation || sellerTier}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="w-9 h-9 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/15 flex items-center justify-center text-stone-600 dark:text-neutral-300 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Phone Number Card */}
        <div className="p-3.5 rounded-2xl bg-[#faf8f3] dark:bg-white/[0.04] border border-stone-200/90 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-neutral-400">
              Seller Phone Number
            </div>
            <div className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-white tabular-nums mt-0.5 truncate">
              {formattedPhone}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy('phone', formattedPhone)}
              className="h-9 px-2.5 rounded-xl bg-white dark:bg-white/10 border border-stone-200 dark:border-white/15 text-xs font-semibold text-stone-700 dark:text-neutral-200 flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'phone' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'phone' ? 'Copied' : 'Copy'}</span>
            </button>

            <a
              href={`tel:${formattedPhone.replace(/[^+0-9]/g, '')}`}
              className="h-9 px-3.5 rounded-xl gold-gradient-btn text-xs font-extrabold flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call</span>
            </a>
          </div>
        </div>

        {/* WhatsApp Number Card */}
        <div className="p-3.5 rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              WhatsApp Number
            </div>
            <div className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-white tabular-nums mt-0.5 truncate">
              {formattedWhatsapp}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy('whatsapp', formattedWhatsapp)}
              className="h-9 px-2.5 rounded-xl bg-white dark:bg-white/10 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-stone-700 dark:text-neutral-200 flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === 'whatsapp' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'whatsapp' ? 'Copied' : 'Copy'}</span>
            </button>

            <a
              href={getWhatsAppHref(formattedWhatsapp, productTitle)}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Footer Safety & Optional In-App Chat */}
        <div className="pt-2 border-t border-stone-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            Verified beho Uganda Seller
          </span>

          {onOpenChat && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChat();
              }}
              className="font-bold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open In-App Chat</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
