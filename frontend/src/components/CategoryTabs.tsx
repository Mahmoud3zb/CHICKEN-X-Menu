import React from 'react';
import { motion } from 'framer-motion';
import type { CategoryId, Language } from '../types/menu';
import { CATEGORIES, UI_TEXT } from '../data/menuData';

interface CategoryTabsProps {
  lang: Language;
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  lang,
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <nav
      aria-label={UI_TEXT.ariaCategoriesNav[lang]}
      className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
    >
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2.5">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(cat.id)}
              className={`relative shrink-0 min-h-[40px] px-4 py-2 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
                isActive ? 'text-white' : 'text-gray-700 bg-[#F3F4F6] hover:bg-gray-200/70'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="active-category-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#D31126] shadow-xs"
                />
              )}
              <span className="relative z-10">{cat.label[lang]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
