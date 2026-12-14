import React, { useState } from 'react';
import { Check, Plus, Shield, Sparkles } from 'lucide-react';
import phoneCaseImg from '../assets/images/lux_acc_phone_case_1796532783834.jpg';
import screenGuardImg from '../assets/images/lux_acc_screen_guard_1796532785492.jpg';
import ganChargerImg from '../assets/images/lux_acc_gan_charger_1796532785118.jpg';
import airpodsProImg from '../assets/images/lux_acc_airpods_pro_1796532785593.jpg';
import laptopGearImg from '../assets/images/lux_acc_laptop_gear_1796532786819.jpg';
import carAlloyWrapImg from '../assets/images/lux_acc_car_alloy_wrap_1796532787357.jpg';
import carBumperKitImg from '../assets/images/lux_acc_car_bumper_kit_1796533843910.jpg';
import carTyresKitImg from '../assets/images/lux_acc_car_tyres_kit_1796533844622.jpg';
import { AccessoryItem, SellerAddonItem, formatUgx } from '../data/catalog';

export type MiniVisualKind =
  | 'phone-case'
  | 'screen-guard'
  | 'lens-ring'
  | 'charger'
  | 'airpods'
  | 'laptop-shell'
  | 'laptop-gear'
  | 'car-wrap'
  | 'car-buff'
  | 'car-alloy'
  | 'car-bumper'
  | 'car-tyres';

export function resolveAccessoryVisual(item: AccessoryItem): {
  imageSrc: string;
  objectPosition: string;
  swatchHex: string;
  caption: string;
} {
  if (item.forProductCategory === 'Cars') {
    if (item.category === 'front-bumper') {
      return {
        imageSrc: carBumperKitImg,
        objectPosition: '24% 56%',
        swatchHex: item.colorHex,
        caption: item.visualStyle === 'bullbar' ? 'Steel Guard' : 'Front Lip',
      };
    }
    if (item.category === 'rear-bumper') {
      return {
        imageSrc: carBumperKitImg,
        objectPosition: '74% 52%',
        swatchHex: item.colorHex,
        caption: item.visualStyle === 'rear-guard' ? 'Rear Guard' : 'Quad Diffuser',
      };
    }
    if (item.category === 'tyres') {
      return {
        imageSrc: carTyresKitImg,
        objectPosition: item.visualStyle === 'all-terrain' ? '76% 50%' : '26% 50%',
        swatchHex: item.colorHex,
        caption:
          item.visualStyle === 'all-terrain'
            ? 'Off-Road A/T'
            : item.visualStyle === 'luxury-whitewall'
            ? 'Whitewall'
            : 'Sport Radial',
      };
    }
    if (item.category === 'car-aero') {
      return {
        imageSrc: carBumperKitImg,
        objectPosition: item.visualStyle === 'roof-rack' ? '45% 44%' : '62% 46%',
        swatchHex: item.colorHex,
        caption: item.visualStyle === 'roof-rack' ? 'Roof Bars' : 'GT Carbon',
      };
    }
    if (item.category === 'lens-protector') {
      return {
        imageSrc: carAlloyWrapImg,
        objectPosition: '22% 50%',
        swatchHex: item.colorHex,
        caption:
          item.visualStyle === 'bronze'
            ? 'Bronze Alloy'
            : item.visualStyle === 'chrome'
            ? 'Chrome Rim'
            : 'Forged Alloy',
      };
    }
    if (item.category === 'screen-guard') {
      return {
        imageSrc: carAlloyWrapImg,
        objectPosition: '76% 52%',
        swatchHex: item.colorHex,
        caption: item.visualStyle === 'limo-tint' ? 'VIP Tint' : '9H Ceramic',
      };
    }
    return {
      imageSrc: carAlloyWrapImg,
      objectPosition: '78% 58%',
      swatchHex: item.colorHex,
      caption: 'Body Wrap',
    };
  }

  if (item.forProductCategory === 'Laptops') {
    if (item.category === 'covers') {
      return {
        imageSrc: laptopGearImg,
        objectPosition: '54% 28%',
        swatchHex: item.colorHex,
        caption: 'Hard Shell',
      };
    }
    if (item.category === 'screen-guard') {
      return {
        imageSrc: screenGuardImg,
        objectPosition: '46% 45%',
        swatchHex: item.colorHex,
        caption: 'Privacy Film',
      };
    }
    if (item.category === 'lens-protector') {
      return {
        imageSrc: laptopGearImg,
        objectPosition: '36% 85%',
        swatchHex: item.colorHex,
        caption: 'USB-C Hub',
      };
    }
    if (item.category === 'keyboard-skin') {
      return {
        imageSrc: laptopGearImg,
        objectPosition: '58% 54%',
        swatchHex: item.colorHex,
        caption: 'TPU Guard',
      };
    }
    return {
      imageSrc: laptopGearImg,
      objectPosition: '60% 66%',
      swatchHex: item.colorHex,
      caption: 'Riser Stand',
    };
  }

  // Phones
  if (item.category === 'screen-guard') {
    return {
      imageSrc: screenGuardImg,
      objectPosition: '42% 42%',
      swatchHex: item.colorHex,
      caption: '9H Glass',
    };
  }
  if (item.category === 'lens-protector') {
    return {
      imageSrc: screenGuardImg,
      objectPosition: '74% 72%',
      swatchHex: item.colorHex,
      caption: 'Lens Armor',
    };
  }
  return {
    imageSrc: phoneCaseImg,
    objectPosition: '52% 48%',
    swatchHex: item.colorHex,
    caption: item.pattern === 'carbon' ? 'Aramid 3K' : 'Case Fit',
  };
}

export function resolveSellerAddonVisual(addon: SellerAddonItem): {
  imageSrc: string;
  objectPosition: string;
  swatchHex: string;
  caption: string;
} {
  if (addon.kind === 'airpods') {
    return {
      imageSrc: airpodsProImg,
      objectPosition: '50% 48%',
      swatchHex: addon.accentHex,
      caption: 'Audio Case',
    };
  }
  return {
    imageSrc: ganChargerImg,
    objectPosition: '50% 50%',
    swatchHex: addon.accentHex,
    caption: addon.kind === 'laptop-adapter' ? 'PD Power' : 'Fast Brick',
  };
}

export const CHARGER_STUDIO_IMAGE = ganChargerImg;

interface LuxuryMiniCatalogCardProps {
  title: string;
  subtitle?: string;
  priceText: string;
  imageSrc: string;
  objectPosition?: string;
  swatchHex?: string;
  active?: boolean;
  compact?: boolean;
  neutralTheme?: boolean;
  actionLabel?: string;
  onSelect: () => void;
  onQuickAdd?: () => void;
}

const LuxuryMiniCatalogCardInner: React.FC<LuxuryMiniCatalogCardProps> = ({
  title,
  subtitle,
  priceText,
  imageSrc,
  objectPosition = '50% 50%',
  swatchHex,
  active = false,
  compact = false,
  neutralTheme = false,
  actionLabel,
  onSelect,
  onQuickAdd,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const cardSurface = neutralTheme
    ? active
      ? 'bg-white/[0.16] border-white/45 text-white'
      : 'bg-[#1a1b1f]/65 border-white/[0.11] text-neutral-200 hover:bg-white/[0.1]'
    : active
    ? 'bg-indigo-50/90 border-indigo-500 text-slate-900 shadow-[0_6px_16px_rgba(79,70,229,0.18)] dark:bg-[#17213d] dark:border-sky-400/75 dark:text-white dark:shadow-[0_0_14px_rgba(56,189,248,0.22)]'
    : 'bg-white border-slate-200/90 text-slate-800 hover:border-indigo-300 shadow-[0_4px_12px_-8px_rgba(15,23,42,0.14)] dark:shadow-none dark:bg-[#0e1326] dark:border-white/14 dark:text-slate-200 dark:hover:border-white/30';

  return (
    <div
      className={`group rounded-xl border overflow-hidden transition-all duration-150 flex flex-col ${cardSurface}`}
    >
      {/* Luxury Studio Mini Product Photo */}
      <button
        type="button"
        onClick={onSelect}
        className="w-full text-left flex flex-col flex-1 focus-visible:outline-none"
      >
        <div className={neutralTheme ? 'w-full' : 'p-1 pb-0 dark:p-0 w-full'}>
          <div
            className={`relative w-full overflow-hidden ${
              neutralTheme
                ? 'bg-[#0a0c12]'
                : 'rounded-lg dark:rounded-none opti-media-stage ring-1 ring-slate-900/10 dark:ring-0'
            } ${compact ? 'h-[50px]' : 'h-[62px]'}`}
          >
            {!imgFailed ? (
              <img
                src={imageSrc}
                alt={title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{ objectPosition }}
                className={`${neutralTheme ? '' : 'opti-dark-card-img '}w-full h-full object-cover transition-transform duration-300 group-hover:scale-105`}
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle at 50% 40%, ${swatchHex || '#475569'}55, #0a0c12 80%)`,
                }}
              >
                <Shield className="w-4 h-4 text-white/60" />
              </div>
            )}

            {/* Subtle finish tint overlay + dark studio bottom scrim */}
            {swatchHex && swatchHex !== 'transparent' && (
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.18] mix-blend-color"
                style={{ backgroundColor: swatchHex }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/68 via-transparent to-black/10 pointer-events-none" />

            {/* Tiny finish swatch dot in top-left */}
            {swatchHex && swatchHex !== 'transparent' && (
              <span
                className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full border border-white/65 shadow"
                style={{ backgroundColor: swatchHex }}
              />
            )}

            {/* Active Fitted Check Indicator */}
            {active && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-white text-neutral-950 flex items-center justify-center shadow">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}
          </div>
        </div>

        {/* Clean Unboxed Luxury Typography */}
        <div className={compact ? 'px-2 py-1.5 space-y-0.5' : 'px-2 py-1.5 space-y-0.5'}>
          <div
            className={`${
              compact ? 'text-[9.5px]' : 'text-[10px]'
            } font-semibold truncate leading-tight ${
              neutralTheme ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            {title}
          </div>
          {subtitle && (
            <div
              className={`text-[8.5px] truncate leading-tight ${
                neutralTheme ? 'text-neutral-400' : 'text-slate-500 dark:text-neutral-400'
              }`}
            >
              {subtitle}
            </div>
          )}
          <div className="flex items-center justify-between gap-1 pt-0.5">
            <span
              className={`${
                compact ? 'text-[9px]' : 'text-[9.5px]'
              } font-semibold tabular-nums truncate ${
                neutralTheme ? 'text-neutral-200' : 'text-[#b45309] dark:text-[#f4c84a]'
              }`}
            >
              {priceText}
            </span>
            {active && !onQuickAdd && (
              <span
                className={`text-[8px] font-semibold shrink-0 ${
                  neutralTheme ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                On 3D
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Optional Separate Quick-Add Row (e.g. Seller Adapters & AirPods) */}
      {onQuickAdd && (
        <div
          className={`px-1.5 pb-1.5 pt-0.5 border-t ${
            neutralTheme ? 'border-white/[0.08]' : 'border-slate-200/80 dark:border-white/[0.08]'
          }`}
        >
          <button
            type="button"
            onClick={onQuickAdd}
            className={`w-full h-6 rounded-lg text-[9px] font-semibold flex items-center justify-center gap-1 transition-colors ${
              neutralTheme
                ? 'bg-white/[0.12] hover:bg-white/[0.22] text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600/85 dark:hover:bg-indigo-500 text-white'
            }`}
          >
            <Plus className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate">{actionLabel || 'Add to Bag'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export const LuxuryMiniCatalogCard = React.memo(LuxuryMiniCatalogCardInner);

export function formatCompactUgx(priceUgx: number): string {
  return formatUgx(priceUgx);
}

export const LuxuryStudioBadgeIcon: React.FC = () => (
  <Sparkles className="w-3 h-3 text-neutral-300 shrink-0" />
);
