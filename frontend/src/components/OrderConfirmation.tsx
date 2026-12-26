import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Clock, MapPin, MessageCircle, RotateCcw } from 'lucide-react';
import type { CartItem, CustomerDetails, Language, OrderMode } from '../types/menu';
import { UI_TEXT } from '../data/menuData';
import { buildWhatsAppOrderUrl } from './CartDrawer';

interface OrderConfirmationProps {
  isOpen: boolean;
  orderNumber: string;
  lang: Language;
  orderMode: OrderMode;
  customerDetails: CustomerDetails;
  items: CartItem[];
  total: number;
  onStartNewOrder: () => void;
}

export const OrderConfirmation: React.FC<OrderConfirmationProps> = ({
  isOpen,
  orderNumber,
  lang,
  orderMode,
  customerDetails,
  items,
  total,
  onStartNewOrder,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-confirmation-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', damping: 25, stiffness: 320 }}
            className="relative z-10 w-full max-w-[400px] max-h-[90dvh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Top Brand Accent */}
            <div className="bg-[#D31126] px-6 pt-6 pb-5 text-center text-white relative overflow-hidden shrink-0">
              <div className="flex justify-center mb-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
                  className="w-14 h-14 rounded-full bg-white text-[#D31126] flex items-center justify-center shadow-lg"
                >
                  <CheckCircle2 className="w-9 h-9 stroke-[2.2]" aria-hidden="true" />
                </motion.div>
              </div>

              <h2 id="order-confirmation-title" className="text-xl font-black">
                {UI_TEXT.orderConfirmedTitle[lang]}
              </h2>
              <p className="text-xs text-white/90 font-medium mt-1 leading-relaxed">
                {UI_TEXT.orderConfirmedSub[lang]}
              </p>

              <div className="mt-3.5 inline-flex items-center gap-2 bg-black/20 px-4 py-1.5 rounded-full">
                <span className="text-[11px] font-bold text-white/90">
                  {UI_TEXT.orderNumberLabel[lang]}:
                </span>
                <span className="text-sm font-black tracking-wider text-[#FFB703] tabular-nums" dir="ltr">
                  {orderNumber}
                </span>
              </div>
            </div>

            {/* Order Details */}
            <div className="p-5 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-[#F8F9FA] rounded-xl p-2.5 border border-gray-200/70">
                  <div className="flex items-center gap-1 text-gray-600 font-bold text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
                    <span>
                      {orderMode === 'delivery' ? UI_TEXT.delivery[lang] : UI_TEXT.pickup[lang]}
                    </span>
                  </div>
                  <p className="font-extrabold text-[#1A1A1A] mt-0.5 truncate">
                    {orderMode === 'delivery' && customerDetails.address
                      ? customerDetails.address
                      : lang === 'ar'
                        ? 'فرع العليا - الرياض'
                        : 'Olaya - Riyadh'}
                  </p>
                </div>

                <div className="bg-[#F8F9FA] rounded-xl p-2.5 border border-gray-200/70">
                  <div className="flex items-center gap-1 text-gray-600 font-bold text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-[#D31126]" aria-hidden="true" />
                    <span>{UI_TEXT.estimatedTime[lang]}</span>
                  </div>
                  <p className="font-extrabold text-[#1A1A1A] mt-0.5 tabular-nums">
                    {UI_TEXT.prepTime[lang]}
                  </p>
                </div>
              </div>

              {/* Full Itemized Receipt including Customizations & Notes */}
              <div className="bg-[#F8F9FA] rounded-xl p-3.5 border border-gray-200/70 space-y-2.5 max-h-[190px] overflow-y-auto">
                {items.map((item) => (
                  <div key={item.cartItemId} className="space-y-0.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-[#1A1A1A]">
                      <span className="truncate pe-2">
                        {item.quantity} × {item.name[lang]}
                      </span>
                      <span className="shrink-0 text-gray-700 tabular-nums">
                        {item.unitPrice * item.quantity} {UI_TEXT.currency[lang]}
                      </span>
                    </div>
                    {item.selectedOptions.length > 0 && (
                      <p className="text-[11px] text-gray-600 font-medium leading-snug">
                        {item.selectedOptions
                          .map((o) => o.choiceLabel[lang])
                          .join(lang === 'ar' ? '، ' : ', ')}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-[11px] text-amber-900 font-medium">
                        {lang === 'ar' ? 'ملاحظة:' : 'Note:'} {item.notes}
                      </p>
                    )}
                  </div>
                ))}

                <div className="flex items-center justify-between text-sm font-black text-[#D31126] pt-2 border-t border-gray-200 tabular-nums">
                  <span>{UI_TEXT.total[lang]}</span>
                  <span>
                    {total} {UI_TEXT.currency[lang]}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={buildWhatsAppOrderUrl(
                    items,
                    total,
                    lang,
                    orderMode,
                    customerDetails,
                    orderNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{UI_TEXT.whatsappOrder[lang]}</span>
                </a>

                <button
                  type="button"
                  onClick={onStartNewOrder}
                  className="w-full min-h-[46px] rounded-xl bg-[#1A1A1A] hover:bg-black text-white font-extrabold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{UI_TEXT.newOrder[lang]}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
