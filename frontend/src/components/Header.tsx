import React from 'react';
import { motion } from 'framer-motion';
import { Bike, Clock, Globe, MapPin, ShoppingBag, Store } from 'lucide-react';
import type { Language, OrderMode } from '../types/menu';
import { UI_TEXT } from '../data/menuData';
import { BrandLogoMark } from './BrandMark';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  orderMode: OrderMode;
  onOrderModeChange: (mode: OrderMode) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onToggleLang,
  orderMode,
  onOrderModeChange,
  cartCount,
  onOpenCart,
}) => {
  return (
    <header className="bg-white border-b border-gray-100 relative z-20">
      {/* Subtle KFC-style top red stripe accents */}
      <div className="flex justify-center">
        <div className="cx-top-stripes" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>

      {/* Main Header Row */}
      <div className="px-4 pt-2.5 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BrandLogoMark className="w-11 h-11" />
          <div className="leading-tight">
            <h1 className="text-[18px] font-black tracking-tight text-[#1A1A1A]">
              {lang === 'ar' ? (
                <>
                  تشيكن <span className="text-[#D31126]">X</span>
                </>
              ) : (
                <>
                  Chicken<span className="text-[#D31126]">X</span>
                </>
              )}
            </h1>
            <p className="text-[11px] font-bold text-gray-600 tracking-wide">
              {lang === 'ar' ? 'CHICKEN X • قرمشة سعودية' : 'تشيكن X • SAUDI CRISPY'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher (44px touch target) */}
          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[44px] px-3.5 rounded-full bg-[#F8F9FA] hover:bg-gray-100 active:scale-95 transition-all border border-gray-200 flex items-center gap-1.5 text-xs font-extrabold text-[#1A1A1A] cursor-pointer"
            aria-label={UI_TEXT.ariaToggleLang[lang]}
          >
            <Globe className="w-4 h-4 text-[#D31126]" aria-hidden="true" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Cart Button (44x44px touch target) */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative min-h-[44px] min-w-[44px] rounded-full bg-[#D31126]/10 hover:bg-[#D31126]/15 active:scale-95 transition-all flex items-center justify-center text-[#D31126] cursor-pointer"
            aria-label={UI_TEXT.viewCart[lang]}
          >
            <ShoppingBag className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="absolute top-0.5 end-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#D31126] text-white text-[10.5px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums"
              >
                {cartCount}
              </motion.span>
            )}
          </button>
        </div>
      </div>

      {/* Delivery / Pickup Segmented Toggle */}
      <div className="px-4 pb-3 space-y-2">
        <div
          className="grid grid-cols-2 p-1 rounded-xl bg-[#F3F4F6] relative"
          role="group"
          aria-label={lang === 'ar' ? 'طريقة الاستلام' : 'Order mode'}
        >
          {(['delivery', 'pickup'] as OrderMode[]).map((mode) => {
            const active = orderMode === mode;
            const Icon = mode === 'delivery' ? Bike : Store;
            const label = mode === 'delivery' ? UI_TEXT.delivery[lang] : UI_TEXT.pickup[lang];

            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => onOrderModeChange(mode)}
                className={`relative z-10 min-h-[40px] py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active ? 'text-[#1A1A1A]' : 'text-gray-600 hover:text-[#1A1A1A]'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="order-mode-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-lg shadow-xs border border-gray-200/80"
                  />
                )}
                <Icon
                  className={`w-4 h-4 relative z-10 ${active ? 'text-[#D31126]' : ''}`}
                  aria-hidden="true"
                />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Static Riyadh Branch Metadata Strip (clearly informational, not a fake button) */}
        <div className="flex items-center justify-between gap-2 text-[11.5px] text-gray-600 pt-0.5">
          <div className="flex items-center gap-1.5 font-semibold min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#D31126] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {orderMode === 'delivery' ? UI_TEXT.branchDelivery[lang] : UI_TEXT.branchPickup[lang]}
            </span>
            {orderMode === 'delivery' && (
              <span className="shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md">
                {UI_TEXT.freeDeliveryBadge[lang]}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-gray-600 font-bold shrink-0 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
            <span>{UI_TEXT.prepTime[lang]}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
