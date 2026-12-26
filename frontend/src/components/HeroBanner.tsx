import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flame } from 'lucide-react';
import type { Language, MenuItem } from '../types/menu';
import { UI_TEXT } from '../data/menuData';

interface HeroBannerProps {
  lang: Language;
  featuredMeal: MenuItem;
  onOrderFeatured: (meal: MenuItem) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ lang, featuredMeal, onOrderFeatured }) => {
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="px-4 pt-3 pb-1" aria-label={UI_TEXT.heroTag[lang]}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#D31126] via-[#C20E22] to-[#980A19] text-white p-4 shadow-md"
      >
        {/* Subtle decorative X watermark */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-8 -end-4 text-[130px] font-black leading-none text-white/[0.07]"
        >
          X
        </span>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0 flex flex-col items-start gap-1.5">
            <span className="inline-flex items-center gap-1 bg-[#FFB703] text-[#1A1A1A] text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full">
              <Flame className="w-3 h-3 fill-[#D31126] text-[#D31126]" aria-hidden="true" />
              <span>{UI_TEXT.heroTag[lang]}</span>
            </span>

            <h2 className="w-full text-start text-[17px] font-black leading-snug">
              {UI_TEXT.heroTitle[lang]}
            </h2>

            <p className="w-full text-start text-xs text-white/95 font-medium leading-relaxed">
              {UI_TEXT.heroSubtitle[lang]}
            </p>

            <div className="pt-1.5">
              <button
                type="button"
                onClick={() => onOrderFeatured(featuredMeal)}
                className="min-h-[40px] inline-flex items-center gap-1.5 bg-white text-[#D31126] hover:bg-[#FFB703] hover:text-[#1A1A1A] active:scale-95 text-xs font-extrabold px-4 py-2 rounded-full shadow-sm transition-colors cursor-pointer"
              >
                <span>{UI_TEXT.heroCta[lang]}</span>
                <ArrowIcon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Floating Pure-White Meal Medallion */}
          <div className="w-[104px] h-[104px] rounded-2xl bg-white p-1.5 shadow-lg shrink-0 flex items-center justify-center rotate-2">
            <img
              src={featuredMeal.image}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
};
