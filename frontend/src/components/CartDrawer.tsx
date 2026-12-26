import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MapPin,
  Minus,
  Pencil,
  Phone,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { CartItem, CustomerDetails, Language, MenuItem, OrderMode } from '../types/menu';
import { MENU_ITEMS, UI_TEXT, WHATSAPP_NUMBER } from '../data/menuData';
import { SideItemVisual } from './BrandMark';

interface CartDrawerProps {
  isOpen: boolean;
  lang: Language;
  orderMode: OrderMode;
  items: CartItem[];
  upsellItems: MenuItem[];
  customerDetails: CustomerDetails;
  onCustomerDetailsChange: (details: CustomerDetails) => void;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onEditItem: (cartItem: CartItem) => void;
  onQuickAddUpsell: (item: MenuItem) => void;
  onConfirmOrder: () => void;
}

export function buildWhatsAppOrderUrl(
  items: CartItem[],
  total: number,
  lang: Language,
  orderMode: OrderMode,
  customerDetails: CustomerDetails,
  orderNumber?: string
): string {
  const modeLabel = orderMode === 'delivery' ? UI_TEXT.delivery[lang] : UI_TEXT.pickup[lang];
  const sep = lang === 'ar' ? '، ' : ', ';
  const orderTag = orderNumber ? ` (${orderNumber})` : '';

  const customerLines: string[] = [];
  if (customerDetails.name.trim()) {
    customerLines.push(
      lang === 'ar'
        ? `الاسم: ${customerDetails.name.trim()}`
        : `Name: ${customerDetails.name.trim()}`
    );
  }
  if (customerDetails.phone.trim()) {
    customerLines.push(
      lang === 'ar'
        ? `الجوال: ${customerDetails.phone.trim()}`
        : `Phone: ${customerDetails.phone.trim()}`
    );
  }
  if (orderMode === 'delivery' && customerDetails.address.trim()) {
    customerLines.push(
      lang === 'ar'
        ? `العنوان: ${customerDetails.address.trim()}`
        : `Address: ${customerDetails.address.trim()}`
    );
  }

  const header =
    lang === 'ar'
      ? `*طلب جديد من تشيكن X | ChickenX*${orderTag}\nفرع العليا - الرياض (${modeLabel})${
          customerLines.length ? `\n${customerLines.join('\n')}` : ''
        }\n━━━━━━━━━━━━━━`
      : `*New Order from ChickenX*${orderTag}\nOlaya Branch - Riyadh (${modeLabel})${
          customerLines.length ? `\n${customerLines.join('\n')}` : ''
        }\n━━━━━━━━━━━━━━`;

  const lines = items.map((item, idx) => {
    const opts = item.selectedOptions.map((o) => o.choiceLabel[lang]).join(sep);
    const noteLine = item.notes
      ? `\n   ${lang === 'ar' ? 'ملاحظة:' : 'Note:'} ${item.notes}`
      : '';
    return `${idx + 1}. *${item.quantity} × ${item.name[lang]}* — ${item.unitPrice * item.quantity} ${UI_TEXT.currency[lang]}${
      opts ? `\n   • ${opts}` : ''
    }${noteLine}`;
  });

  const footer =
    lang === 'ar'
      ? `━━━━━━━━━━━━━━\n*الإجمالي:* ${total} ر.س (شامل ضريبة 15%)`
      : `━━━━━━━━━━━━━━\n*Total:* ${total} SAR (Inc. 15% VAT)`;

  const message = `${header}\n${lines.join('\n')}\n${footer}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  lang,
  orderMode,
  items,
  upsellItems,
  customerDetails,
  onCustomerDetailsChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onEditItem,
  onQuickAddUpsell,
  onConfirmOrder,
}) => {
  const [errors, setErrors] = useState<{ phone?: string; address?: string }>({});
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const total = subtotal;

  const getSideQtyInCart = (menuItemId: string) =>
    items
      .filter((i) => i.menuItemId === menuItemId)
      .reduce((sum, i) => sum + i.quantity, 0);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { phone?: string; address?: string } = {};
    const cleanPhone = customerDetails.phone.replace(/\s+/g, '');

    if (cleanPhone.length < 9) {
      nextErrors.phone = UI_TEXT.phoneError[lang];
    }
    if (orderMode === 'delivery' && customerDetails.address.trim().length < 4) {
      nextErrors.address = UI_TEXT.addressError[lang];
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onConfirmOrder();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 500) {
                onClose();
              }
            }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 w-full max-w-[440px] max-h-[92dvh] bg-[#F8F9FA] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-white px-4 pt-3 pb-3 border-b border-gray-100 shrink-0 cursor-grab active:cursor-grabbing">
              <div className="w-12 h-1.5 rounded-full bg-gray-300 mx-auto mb-2.5" aria-hidden="true" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#D31126]" aria-hidden="true" />
                  <h2 id="cart-drawer-title" className="text-lg font-black text-[#1A1A1A]">
                    {UI_TEXT.cartTitle[lang]}
                  </h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label={UI_TEXT.ariaCloseCart[lang]}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-[#F8F9FA] hover:bg-gray-200 flex items-center justify-center text-gray-700 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body */}
            <form
              id="checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {items.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-white shadow-xs flex items-center justify-center mx-auto text-gray-400">
                    <ShoppingBag className="w-8 h-8" aria-hidden="true" />
                  </div>
                  <p className="text-base font-extrabold text-[#1A1A1A]">
                    {UI_TEXT.emptyCart[lang]}
                  </p>
                  <p className="text-xs text-gray-600 max-w-[240px] mx-auto">
                    {UI_TEXT.emptyCartSub[lang]}
                  </p>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3">
                    {items.map((item) => {
                      const menuItemDef = MENU_ITEMS.find((m) => m.id === item.menuItemId);
                      const canEdit = Boolean(menuItemDef?.customizable);

                      return (
                        <motion.div
                          layout
                          key={item.cartItemId}
                          className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-2xs space-y-2.5"
                        >
                          <div className="flex items-start gap-3">
                            {item.image ? (
                              <div className="w-16 h-16 rounded-xl bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0">
                                <img
                                  src={item.image}
                                  alt=""
                                  aria-hidden="true"
                                  className="w-full h-full object-contain mix-blend-multiply"
                                />
                              </div>
                            ) : (
                              <SideItemVisual type={item.sideIcon} size="sm" />
                            )}

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-extrabold text-[#1A1A1A] leading-snug">
                                  {item.name[lang]}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.cartItemId)}
                                  aria-label={UI_TEXT.ariaRemoveItem[lang]}
                                  className="min-w-[40px] min-h-[40px] -mt-1.5 -me-1.5 rounded-lg text-gray-500 hover:text-[#D31126] hover:bg-[#D31126]/5 flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>

                              {/* Selected Customizations */}
                              {item.selectedOptions.length > 0 && (
                                <ul className="mt-1 space-y-0.5">
                                  {item.selectedOptions.map((opt) => (
                                    <li
                                      key={`${opt.groupId}-${opt.choiceId}`}
                                      className="text-[11.5px] text-gray-600 font-medium flex items-center justify-between"
                                    >
                                      <span>• {opt.choiceLabel[lang]}</span>
                                      {opt.priceDelta > 0 && (
                                        <span className="text-gray-700 font-bold tabular-nums">
                                          +{opt.priceDelta} {UI_TEXT.currency[lang]}
                                        </span>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {item.notes && (
                                <p className="mt-1.5 text-[11.5px] text-amber-900 bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1 font-medium break-words">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-black text-[#D31126] tabular-nums">
                                {item.unitPrice * item.quantity} {UI_TEXT.currency[lang]}
                              </span>

                              {canEdit && (
                                <button
                                  type="button"
                                  onClick={() => onEditItem(item)}
                                  className="min-h-[36px] px-2.5 rounded-lg bg-[#F8F9FA] hover:bg-gray-200/80 text-gray-700 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" aria-hidden="true" />
                                  <span>{UI_TEXT.edit[lang]}</span>
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-gray-200 rounded-xl p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartItemId, -1)}
                                aria-label={
                                  item.quantity === 1
                                    ? UI_TEXT.ariaRemoveItem[lang]
                                    : UI_TEXT.ariaDecreaseQty[lang]
                                }
                                className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-gray-700 hover:text-[#D31126] active:scale-95 cursor-pointer"
                              >
                                {item.quantity === 1 ? (
                                  <Trash2 className="w-4 h-4 text-[#D31126]" aria-hidden="true" />
                                ) : (
                                  <Minus className="w-4 h-4" aria-hidden="true" />
                                )}
                              </button>
                              <span className="w-6 text-center text-xs font-black text-[#1A1A1A] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartItemId, 1)}
                                aria-label={UI_TEXT.ariaIncreaseQty[lang]}
                                className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-[#D31126] active:scale-95 cursor-pointer"
                              >
                                <Plus className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Lightweight Upsell Strip with live in-cart count badge */}
                  {upsellItems.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <h3 className="text-xs font-extrabold text-gray-700">
                        {UI_TEXT.upsellTitle[lang]}
                      </h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {upsellItems.map((side) => {
                          const qtyInCart = getSideQtyInCart(side.id);
                          return (
                            <div
                              key={side.id}
                              className="bg-white rounded-xl p-2.5 border border-gray-100 flex items-center justify-between gap-2 shadow-2xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="relative">
                                  <SideItemVisual type={side.sideIcon} size="sm" />
                                  {qtyInCart > 0 && (
                                    <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1A1A1A] text-white text-[10px] font-black flex items-center justify-center tabular-nums">
                                      {qtyInCart}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[11.5px] font-extrabold text-[#1A1A1A] truncate">
                                    {side.name[lang]}
                                  </p>
                                  <p className="text-[11px] font-black text-[#D31126] tabular-nums">
                                    {side.price} {UI_TEXT.currency[lang]}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onQuickAddUpsell(side)}
                                aria-label={`${UI_TEXT.ariaAddUpsell[lang]} ${side.name[lang]}`}
                                className="w-10 h-10 rounded-xl bg-[#D31126]/10 hover:bg-[#D31126] text-[#D31126] hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                              >
                                <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Customer Order Details (Name, Phone, Delivery Address) */}
                  <div className="bg-white rounded-2xl p-4 border border-gray-100 space-y-3">
                    <h3 className="text-sm font-extrabold text-[#1A1A1A]">
                      {UI_TEXT.customerInfoTitle[lang]}
                    </h3>

                    <div className="space-y-2.5">
                      <div>
                        <label
                          htmlFor="customer-name"
                          className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mb-1"
                        >
                          <User className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
                          <span>{UI_TEXT.customerNameLabel[lang]}</span>
                        </label>
                        <input
                          id="customer-name"
                          type="text"
                          autoComplete="name"
                          value={customerDetails.name}
                          onChange={(e) =>
                            onCustomerDetailsChange({ ...customerDetails, name: e.target.value })
                          }
                          placeholder={UI_TEXT.customerNamePlaceholder[lang]}
                          className="w-full min-h-[44px] rounded-xl border border-gray-300 bg-[#F8F9FA] px-3 text-xs font-semibold text-[#1A1A1A] placeholder:text-gray-500 focus:border-[#D31126] focus:bg-white transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="customer-phone"
                          className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mb-1"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
                          <span>{UI_TEXT.customerPhoneLabel[lang]} *</span>
                        </label>
                        <input
                          id="customer-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          dir="ltr"
                          value={customerDetails.phone}
                          onChange={(e) => {
                            onCustomerDetailsChange({ ...customerDetails, phone: e.target.value });
                            if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                          }}
                          placeholder={UI_TEXT.customerPhonePlaceholder[lang]}
                          aria-invalid={Boolean(errors.phone)}
                          className={`w-full min-h-[44px] rounded-xl border bg-[#F8F9FA] px-3 text-xs font-semibold text-[#1A1A1A] placeholder:text-gray-500 focus:bg-white transition-colors text-start ${
                            errors.phone
                              ? 'border-[#D31126] bg-red-50/40'
                              : 'border-gray-300 focus:border-[#D31126]'
                          }`}
                        />
                        {errors.phone && (
                          <p role="alert" className="text-[11px] font-bold text-[#D31126] mt-1">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      {orderMode === 'delivery' && (
                        <div>
                          <label
                            htmlFor="customer-address"
                            className="flex items-center gap-1.5 text-xs font-bold text-gray-700 mb-1"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
                            <span>{UI_TEXT.customerAddressLabel[lang]} *</span>
                          </label>
                          <input
                            id="customer-address"
                            type="text"
                            autoComplete="street-address"
                            value={customerDetails.address}
                            onChange={(e) => {
                              onCustomerDetailsChange({
                                ...customerDetails,
                                address: e.target.value,
                              });
                              if (errors.address)
                                setErrors((prev) => ({ ...prev, address: undefined }));
                            }}
                            placeholder={UI_TEXT.customerAddressPlaceholder[lang]}
                            aria-invalid={Boolean(errors.address)}
                            className={`w-full min-h-[44px] rounded-xl border bg-[#F8F9FA] px-3 text-xs font-semibold text-[#1A1A1A] placeholder:text-gray-500 focus:bg-white transition-colors ${
                              errors.address
                                ? 'border-[#D31126] bg-red-50/40'
                                : 'border-gray-300 focus:border-[#D31126]'
                            }`}
                          />
                          {errors.address && (
                            <p role="alert" className="text-[11px] font-bold text-[#D31126] mt-1">
                              {errors.address}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="bg-white rounded-2xl p-4 border border-gray-100 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-gray-600 tabular-nums">
                      <span>{UI_TEXT.subtotal[lang]}</span>
                      <span>
                        {subtotal} {UI_TEXT.currency[lang]}
                      </span>
                    </div>
                    {orderMode === 'delivery' && (
                      <div className="flex items-center justify-between text-xs font-semibold text-gray-600">
                        <span>{UI_TEXT.deliveryFee[lang]}</span>
                        <span className="text-emerald-700 font-extrabold">{UI_TEXT.free[lang]}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-base font-black text-[#1A1A1A] pt-2 border-t border-gray-100 tabular-nums">
                      <span>{UI_TEXT.total[lang]}</span>
                      <span className="text-[#D31126]">
                        {total} {UI_TEXT.currency[lang]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-600 font-semibold pt-1">
                      <Receipt className="w-3.5 h-3.5 text-[#D31126] shrink-0" aria-hidden="true" />
                      <span>{UI_TEXT.vatNote[lang]}</span>
                    </div>
                  </div>
                </>
              )}
            </form>

            {/* Single Unified Primary Checkout CTA */}
            {items.length > 0 && (
              <div className="p-4 bg-white border-t border-gray-100 shrink-0">
                <button
                  type="submit"
                  form="checkout-form"
                  className="w-full min-h-[50px] rounded-xl bg-[#D31126] hover:bg-[#A90D1E] active:scale-[0.98] text-white font-extrabold text-sm flex items-center justify-between px-4 shadow-md transition-all cursor-pointer"
                >
                  <span>{UI_TEXT.confirmOrder[lang]}</span>
                  <span className="bg-black/20 px-2.5 py-1 rounded-lg text-xs font-black tabular-nums">
                    {total} {UI_TEXT.currency[lang]}
                  </span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
