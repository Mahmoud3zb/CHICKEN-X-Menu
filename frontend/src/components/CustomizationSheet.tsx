import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Flame, Minus, Plus, X } from 'lucide-react';
import type { CartItem, Language, MenuItem, SelectedOption } from '../types/menu';
import { UI_TEXT } from '../data/menuData';
import { SideItemVisual } from './BrandMark';

interface CustomizationSheetProps {
  item: MenuItem | null;
  editingCartItem?: CartItem | null;
  lang: Language;
  onClose: () => void;
  onSaveToCart: (cartItem: CartItem, replaceCartItemId?: string) => void;
}

const MAX_NOTES_LENGTH = 140;

export const CustomizationSheet: React.FC<CustomizationSheetProps> = ({
  item,
  editingCartItem = null,
  lang,
  onClose,
  onSaveToCart,
}) => {
  const [singleSelections, setSingleSelections] = useState<Record<string, string>>({});
  const [multiSelections, setMultiSelections] = useState<Record<string, string[]>>({});
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // Initialize from editingCartItem or item defaults
  useEffect(() => {
    if (!item) return;

    const defaults: Record<string, string> = {};
    const multis: Record<string, string[]> = {};

    item.optionGroups?.forEach((group) => {
      if (group.type === 'single') {
        defaults[group.id] = group.defaultChoiceId ?? group.choices[0]?.id ?? '';
      } else {
        multis[group.id] = [];
      }
    });

    if (editingCartItem) {
      editingCartItem.selectedOptions.forEach((opt) => {
        const group = item.optionGroups?.find((g) => g.id === opt.groupId);
        if (!group) return;
        if (group.type === 'single') {
          defaults[group.id] = opt.choiceId;
        } else {
          multis[group.id] = [...(multis[group.id] ?? []), opt.choiceId];
        }
      });
      setNotes(editingCartItem.notes ?? '');
      setQuantity(editingCartItem.quantity);
    } else {
      setNotes('');
      setQuantity(1);
    }

    setSingleSelections(defaults);
    setMultiSelections(multis);
  }, [item, editingCartItem]);

  // Body scroll lock, Escape dismiss, and focus management
  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus?.();
    };
  }, [item, onClose]);

  const selectedOptions = useMemo<SelectedOption[]>(() => {
    if (!item?.optionGroups) return [];
    const list: SelectedOption[] = [];

    for (const group of item.optionGroups) {
      if (group.type === 'single') {
        const chosenId = singleSelections[group.id];
        const choice = group.choices.find((c) => c.id === chosenId);
        if (choice) {
          list.push({
            groupId: group.id,
            groupTitle: group.title,
            choiceId: choice.id,
            choiceLabel: choice.label,
            priceDelta: choice.priceDelta,
          });
        }
      } else {
        const chosenIds = multiSelections[group.id] ?? [];
        for (const id of chosenIds) {
          const choice = group.choices.find((c) => c.id === id);
          if (choice) {
            list.push({
              groupId: group.id,
              groupTitle: group.title,
              choiceId: choice.id,
              choiceLabel: choice.label,
              priceDelta: choice.priceDelta,
            });
          }
        }
      }
    }
    return list;
  }, [item, singleSelections, multiSelections]);

  const unitPrice = useMemo(() => {
    if (!item) return 0;
    const extras = selectedOptions.reduce((sum, opt) => sum + opt.priceDelta, 0);
    return item.price + extras;
  }, [item, selectedOptions]);

  const totalPrice = unitPrice * quantity;

  const summaryLine = useMemo(
    () => selectedOptions.map((o) => o.choiceLabel[lang]).join(' • '),
    [selectedOptions, lang]
  );

  const toggleMultiChoice = (groupId: string, choiceId: string) => {
    setMultiSelections((prev) => {
      const current = prev[groupId] ?? [];
      const exists = current.includes(choiceId);
      return {
        ...prev,
        [groupId]: exists ? current.filter((id) => id !== choiceId) : [...current, choiceId],
      };
    });
  };

  const handleSubmit = () => {
    if (!item) return;
    const optionKey = selectedOptions
      .map((o) => `${o.groupId}:${o.choiceId}`)
      .sort()
      .join('|');
    const trimmedNotes = notes.trim().slice(0, MAX_NOTES_LENGTH);
    const cartItemId = `${item.id}__${optionKey}__${trimmedNotes}`;

    onSaveToCart(
      {
        cartItemId,
        menuItemId: item.id,
        name: item.name,
        image: item.image,
        sideIcon: item.sideIcon,
        basePrice: item.price,
        unitPrice,
        quantity,
        selectedOptions,
        notes: trimmedNotes || undefined,
      },
      editingCartItem?.cartItemId
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="customization-sheet-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          {/* Bottom Sheet with functional swipe-to-dismiss */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 500) {
                onClose();
              }
            }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 w-full max-w-[440px] max-h-[92dvh] bg-white rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Drag Handle & 44px Close Button */}
            <div className="relative flex items-center justify-center pt-3 pb-2 bg-white shrink-0 cursor-grab active:cursor-grabbing">
              <div className="w-12 h-1.5 rounded-full bg-gray-300" aria-hidden="true" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={UI_TEXT.ariaCloseSheet[lang]}
                className="absolute top-2 end-2.5 min-w-[44px] min-h-[44px] rounded-full bg-[#F8F9FA] hover:bg-gray-200 flex items-center justify-center text-gray-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1 px-4 pb-6 space-y-5">
              {/* Meal Hero Preview */}
              <div className="bg-white pt-1 flex flex-col items-center text-center">
                {item.image ? (
                  <div className="w-full h-[160px] flex items-center justify-center bg-white">
                    <img
                      src={item.image}
                      alt=""
                      aria-hidden="true"
                      className="max-h-[155px] w-auto object-contain mix-blend-multiply"
                    />
                  </div>
                ) : (
                  <SideItemVisual type={item.sideIcon} size="md" />
                )}

                <h2
                  id="customization-sheet-title"
                  className="text-xl font-black text-[#1A1A1A] mt-2"
                >
                  {item.name[lang]}
                </h2>

                <div className="flex items-center justify-center gap-2 mt-1 tabular-nums">
                  <span className="text-base font-black text-[#D31126]">
                    {item.price} {UI_TEXT.currency[lang]}
                  </span>
                  <span className="text-gray-300" aria-hidden="true">
                    •
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-600">
                    <Flame className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
                    {item.calories.toLocaleString('en-US')} {UI_TEXT.calUnit[lang]}
                  </span>
                </div>

                <p className="text-xs text-gray-600 font-medium leading-relaxed mt-1.5 max-w-sm">
                  {item.description[lang]}
                </p>
              </div>

              {/* Option Groups (2-column compact grid for 2-choice groups like Flavor & Size) */}
              {item.optionGroups?.map((group) => {
                const useTwoCol = group.type === 'single' && group.choices.length === 2;
                const groupHeadingId = `group-${group.id}`;

                return (
                  <div key={group.id} className="space-y-2.5 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <h3 id={groupHeadingId} className="text-sm font-extrabold text-[#1A1A1A]">
                        {group.title[lang]}
                      </h3>
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          group.required
                            ? 'bg-[#D31126]/10 text-[#D31126]'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {group.required ? UI_TEXT.required[lang] : UI_TEXT.optional[lang]}
                      </span>
                    </div>

                    <div
                      role={group.type === 'single' ? 'radiogroup' : 'group'}
                      aria-labelledby={groupHeadingId}
                      className={useTwoCol ? 'grid grid-cols-2 gap-2.5' : 'space-y-2'}
                    >
                      {group.choices.map((choice) => {
                        const isSelected =
                          group.type === 'single'
                            ? singleSelections[group.id] === choice.id
                            : (multiSelections[group.id] ?? []).includes(choice.id);

                        return (
                          <button
                            key={choice.id}
                            type="button"
                            role={group.type === 'single' ? 'radio' : 'checkbox'}
                            aria-checked={isSelected}
                            onClick={() =>
                              group.type === 'single'
                                ? setSingleSelections((prev) => ({
                                    ...prev,
                                    [group.id]: choice.id,
                                  }))
                                : toggleMultiChoice(group.id, choice.id)
                            }
                            className={`w-full min-h-[48px] flex items-center justify-between gap-2 p-3 rounded-xl border transition-all text-start cursor-pointer active:scale-[0.99] ${
                              isSelected
                                ? 'border-[#D31126] bg-[#D31126]/[0.05] shadow-2xs'
                                : 'border-gray-200 bg-[#F8F9FA]/70 hover:bg-[#F8F9FA]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {group.type === 'single' ? (
                                <span
                                  aria-hidden="true"
                                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected ? 'border-[#D31126]' : 'border-gray-400'
                                  }`}
                                >
                                  {isSelected && (
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#D31126]" />
                                  )}
                                </span>
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? 'border-[#D31126] bg-[#D31126] text-white'
                                      : 'border-gray-400 bg-white'
                                  }`}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </span>
                              )}

                              <span
                                className={`text-xs font-bold leading-snug ${
                                  isSelected ? 'text-[#1A1A1A]' : 'text-gray-700'
                                }`}
                              >
                                {choice.label[lang]}
                              </span>
                            </div>

                            {choice.priceDelta > 0 && (
                              <span className="text-xs font-extrabold text-[#D31126] shrink-0 tabular-nums">
                                +{choice.priceDelta} {UI_TEXT.currency[lang]}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Kitchen Notes with maxLength & live counter */}
              <div className="space-y-2 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="kitchen-notes"
                    className="block text-sm font-extrabold text-[#1A1A1A]"
                  >
                    {UI_TEXT.notesLabel[lang]}
                  </label>
                  <span className="text-[11px] font-bold text-gray-600 tabular-nums">
                    {notes.length}/{MAX_NOTES_LENGTH}
                  </span>
                </div>
                <textarea
                  id="kitchen-notes"
                  rows={2}
                  maxLength={MAX_NOTES_LENGTH}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={UI_TEXT.notesPlaceholder[lang]}
                  className="w-full rounded-xl border border-gray-300 bg-[#F8F9FA] px-3 py-2.5 text-xs font-medium text-[#1A1A1A] placeholder:text-gray-500 focus:border-[#D31126] focus:bg-white transition-colors resize-none"
                />
              </div>
            </div>

            {/* Sticky Bottom Action Bar + Live Selection Summary */}
            <div className="bg-white border-t border-gray-100 shadow-[0_-6px_20px_rgba(0,0,0,0.06)] shrink-0">
              {summaryLine && (
                <div className="px-4 pt-2.5 pb-1 flex items-center gap-1.5 text-[11.5px] text-gray-700 bg-[#F8F9FA] border-b border-gray-100">
                  <span className="font-extrabold text-[#D31126] shrink-0">
                    {UI_TEXT.yourSelections[lang]}
                  </span>
                  <span className="font-semibold truncate">{summaryLine}</span>
                </div>
              )}

              <div className="p-3.5 flex items-center gap-3">
                {/* Quantity Stepper (44px touch targets) */}
                <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-gray-200 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label={UI_TEXT.ariaDecreaseQty[lang]}
                    className="w-10 h-10 rounded-lg bg-white shadow-2xs flex items-center justify-center text-[#1A1A1A] disabled:opacity-40 active:scale-95 transition-transform cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-6 text-center text-sm font-black text-[#1A1A1A] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label={UI_TEXT.ariaIncreaseQty[lang]}
                    className="w-10 h-10 rounded-lg bg-white shadow-2xs flex items-center justify-center text-[#D31126] active:scale-95 transition-transform cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Dynamic Total CTA */}
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 min-h-[48px] rounded-xl bg-[#D31126] hover:bg-[#A90D1E] active:scale-[0.98] text-white font-extrabold text-sm px-4 flex items-center justify-between shadow-md transition-all cursor-pointer"
                >
                  <span>
                    {editingCartItem ? UI_TEXT.saveChanges[lang] : UI_TEXT.addToCart[lang]}
                  </span>
                  <span className="bg-black/20 px-2.5 py-1 rounded-lg text-xs font-black tabular-nums">
                    {totalPrice} {UI_TEXT.currency[lang]}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
