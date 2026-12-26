import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Plus, SlidersHorizontal } from 'lucide-react';
import type { Language, MenuItem } from '../types/menu';
import { UI_TEXT } from '../data/menuData';
import { BrandLogoMark, SideItemVisual } from './BrandMark';

interface MealCardProps {
  item: MenuItem;
  lang: Language;
  isFirstMeal?: boolean;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  item,
  lang,
  isFirstMeal = false,
  onSelect,
  onQuickAdd,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  // Side / Add-on card (includes both quick-add garlic sauce and customizable soft drink)
  if (!item.image) {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-gray-100 p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center gap-3"
      >
        <SideItemVisual type={item.sideIcon} size="md" />

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-extrabold text-[#1A1A1A] truncate">{item.name[lang]}</h3>
          <p className="text-xs text-gray-600 line-clamp-2 mt-0.5 leading-snug">
            {item.description[lang]}
          </p>
          <div className="flex items-center justify-between gap-2 mt-2.5">
            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-base font-black text-[#D31126]">{item.price}</span>
              <span className="text-[11px] font-bold text-gray-600">{UI_TEXT.currency[lang]}</span>
              <span className="text-[11px] text-gray-600 font-semibold ms-1.5">
                • {item.calories.toLocaleString('en-US')} {UI_TEXT.calUnit[lang]}
              </span>
            </div>

            <button
              type="button"
              onClick={() => (item.customizable ? onSelect(item) : onQuickAdd(item))}
              className="min-h-[40px] min-w-[44px] px-3.5 rounded-xl bg-[#D31126] hover:bg-[#A90D1E] active:scale-95 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              {item.customizable ? (
                <>
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{UI_TEXT.chooseOption[lang]}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[2.6]" aria-hidden="true" />
                  <span>{UI_TEXT.quickAdd[lang]}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.article>
    );
  }

  // Hero Meal Card (pure white canvas for seamless image blending, no nested interactive elements)
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(211,17,38,0.08)] transition-shadow group"
    >
      {/* Pure White Image Stage (accessible button trigger) */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`${UI_TEXT.customizeAndAdd[lang]} — ${item.name[lang]}`}
        className="w-full relative bg-white pt-4 px-4 pb-2 flex items-center justify-center cursor-pointer text-start"
      >
        {/* Badges */}
        {item.badges && item.badges.length > 0 && (
          <div className="absolute top-3 start-3 z-10 flex flex-wrap gap-1.5">
            {item.badges.map((badge, idx) => {
              const style =
                badge.variant === 'gold'
                  ? 'bg-[#FFB703] text-[#1A1A1A]'
                  : badge.variant === 'spicy'
                    ? 'bg-[#D31126] text-white'
                    : 'bg-[#1A1A1A] text-white';
              return (
                <span
                  key={idx}
                  className={`inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs ${style}`}
                >
                  {badge.variant === 'spicy' && (
                    <Flame className="w-3 h-3 fill-[#FFB703] text-[#FFB703]" aria-hidden="true" />
                  )}
                  <span>{badge.text[lang]}</span>
                </span>
              );
            })}
          </div>
        )}

        {/* Calories Pill (standardized Western numerals) */}
        <div className="absolute top-3 end-3 z-10 inline-flex items-center gap-1 bg-[#F8F9FA] border border-gray-200/80 text-gray-700 text-[10.5px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">
          <Flame className="w-3 h-3 text-[#D31126]" aria-hidden="true" />
          <span>
            {item.calories.toLocaleString('en-US')} {UI_TEXT.calUnit[lang]}
          </span>
        </div>

        <div className="w-full h-[200px] flex items-center justify-center bg-white">
          {imgFailed ? (
            <div className="flex flex-col items-center justify-center gap-2 text-gray-500">
              <BrandLogoMark className="w-14 h-14" />
              <span className="text-xs font-bold">{item.name[lang]}</span>
            </div>
          ) : (
            <img
              src={item.image}
              alt=""
              loading={isFirstMeal ? 'eager' : 'lazy'}
              onError={() => setImgFailed(true)}
              className="max-h-[195px] w-auto object-contain mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-300"
            />
          )}
        </div>
      </button>

      {/* Content */}
      <div className="px-4 pb-4 pt-1 space-y-2.5">
        <div>
          <h3 className="text-[17px] font-black text-[#1A1A1A] leading-snug">
            {item.name[lang]}
          </h3>
          <p className="text-xs text-gray-600 font-medium leading-relaxed mt-1">
            {item.description[lang]}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-baseline gap-1 tabular-nums">
            <span className="text-[22px] font-black text-[#D31126] leading-none">
              {item.price}
            </span>
            <span className="text-xs font-extrabold text-gray-600">
              {UI_TEXT.currency[lang]}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(item)}
            className="min-h-[44px] px-4 rounded-xl bg-[#D31126] hover:bg-[#A90D1E] active:scale-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{UI_TEXT.customizeAndAdd[lang]}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};
