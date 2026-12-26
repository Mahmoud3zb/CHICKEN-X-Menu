import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check, RotateCcw, ShoppingBag } from 'lucide-react';
import type {
  CartItem,
  CategoryId,
  CustomerDetails,
  Language,
  MenuItem,
  OrderMode,
} from './types/menu';
import { MENU_ITEMS, UI_TEXT } from './data/menuData';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CategoryTabs } from './components/CategoryTabs';
import { MealCard } from './components/MealCard';
import { CustomizationSheet } from './components/CustomizationSheet';
import { CartDrawer } from './components/CartDrawer';
import { OrderConfirmation } from './components/OrderConfirmation';

const STORAGE_KEYS = {
  cart: 'cx_cart_v1',
  lang: 'cx_lang_v1',
  mode: 'cx_order_mode_v1',
  customer: 'cx_customer_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ToastState {
  message: string;
  undoItem?: CartItem;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => readStorage<Language>(STORAGE_KEYS.lang, 'ar'));
  const [orderMode, setOrderMode] = useState<OrderMode>(() =>
    readStorage<OrderMode>(STORAGE_KEYS.mode, 'delivery')
  );
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [selectedMeal, setSelectedMeal] = useState<MenuItem | null>(null);
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>(() =>
    readStorage<CustomerDetails>(STORAGE_KEYS.customer, { name: '', phone: '', address: '' })
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    items: CartItem[];
    total: number;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync HTML dir and lang attributes + persist preferences
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.mode, JSON.stringify(orderMode));
    } catch {
      // Ignore storage quota errors
    }
  }, [orderMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customer, JSON.stringify(customerDetails));
    } catch {
      // Ignore storage quota errors
    }
  }, [customerDetails]);

  const showToast = (message: string, undoItem?: CartItem) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoItem });
    toastTimerRef.current = window.setTimeout(
      () => {
        setToast(null);
      },
      undoItem ? 5000 : 2000
    );
  };

  const featuredMeal = MENU_ITEMS[0];
  const sideItems = useMemo(() => MENU_ITEMS.filter((i) => !i.image), []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.categories.includes(activeCategory));
  }, [activeCategory]);

  const mealsToDisplay = useMemo(
    () => filteredItems.filter((item) => Boolean(item.image)),
    [filteredItems]
  );
  const sidesToDisplay = useMemo(
    () => filteredItems.filter((item) => !item.image),
    [filteredItems]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalCartPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const handleSaveToCart = (newItem: CartItem, replaceCartItemId?: string) => {
    setCart((prev) => {
      const base = replaceCartItemId
        ? prev.filter((i) => i.cartItemId !== replaceCartItemId)
        : prev;
      const existing = base.find((i) => i.cartItemId === newItem.cartItemId);
      if (existing) {
        return base.map((i) =>
          i.cartItemId === newItem.cartItemId
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...base, newItem];
    });
    showToast(`${UI_TEXT.added[lang]}: ${newItem.name[lang]}`);
  };

  const handleQuickAddSide = (side: MenuItem) => {
    if (side.customizable) {
      setEditingCartItem(null);
      setSelectedMeal(side);
      return;
    }
    handleSaveToCart({
      cartItemId: side.id,
      menuItemId: side.id,
      name: side.name,
      image: side.image,
      sideIcon: side.sideIcon,
      basePrice: side.price,
      unitPrice: side.price,
      quantity: 1,
      selectedOptions: [],
    });
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    const target = cart.find((i) => i.cartItemId === cartItemId);
    if (!target) return;

    if (target.quantity + delta <= 0) {
      handleRemoveItem(cartItemId);
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    const removed = cart.find((i) => i.cartItemId === cartItemId);
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    if (removed) {
      showToast(`${UI_TEXT.removed[lang]}: ${removed.name[lang]}`, removed);
    }
  };

  const handleUndoRemove = () => {
    if (!toast?.undoItem) return;
    handleSaveToCart(toast.undoItem);
    setToast(null);
  };

  const handleEditCartItem = (cartItem: CartItem) => {
    const meal = MENU_ITEMS.find((m) => m.id === cartItem.menuItemId);
    if (!meal) return;
    setIsCartOpen(false);
    setEditingCartItem(cartItem);
    setSelectedMeal(meal);
  };

  const handleConfirmOrder = () => {
    const randomCode = Math.floor(100 + Math.random() * 900);
    setIsCartOpen(false);
    setConfirmedOrder({
      orderNumber: `#CX-${randomCode}`,
      items: cart,
      total: totalCartPrice,
    });
  };

  const handleStartNewOrder = () => {
    setConfirmedOrder(null);
    setCart([]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#ECEEF1] flex justify-center">
        {/* Mobile-First Centered App Shell (375px–430px native feel, clean on desktop) */}
        <div className="w-full max-w-[440px] min-h-dvh bg-[#F8F9FA] shadow-[0_0_40px_rgba(0,0,0,0.08)] flex flex-col relative">
          <Header
            lang={lang}
            onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
            orderMode={orderMode}
            onOrderModeChange={setOrderMode}
            cartCount={totalCartItems}
            onOpenCart={() => setIsCartOpen(true)}
          />

          <HeroBanner
            lang={lang}
            featuredMeal={featuredMeal}
            onOrderFeatured={(meal) => {
              setEditingCartItem(null);
              setSelectedMeal(meal);
            }}
          />

          <div className="mt-2">
            <CategoryTabs
              lang={lang}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />
          </div>

          {/* Main Menu Content */}
          <main className={`flex-1 px-4 pt-4 space-y-5 ${totalCartItems > 0 ? 'pb-28' : 'pb-10'}`}>
            {mealsToDisplay.length === 0 && sidesToDisplay.length === 0 && (
              <div className="py-12 text-center text-sm font-bold text-gray-600">
                {UI_TEXT.emptyCategory[lang]}
              </div>
            )}

            {mealsToDisplay.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-[#1A1A1A] flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-[#D31126]" aria-hidden="true" />
                    <span>{UI_TEXT.mealsSectionTitle[lang]}</span>
                  </h2>
                  <span className="text-xs font-bold text-gray-600 tabular-nums">
                    {mealsToDisplay.length}{' '}
                    {mealsToDisplay.length === 1
                      ? UI_TEXT.singleItem[lang]
                      : UI_TEXT.itemsCount[lang]}
                  </span>
                </div>

                <div className="space-y-3.5">
                  {mealsToDisplay.map((item, idx) => (
                    <MealCard
                      key={item.id}
                      item={item}
                      lang={lang}
                      isFirstMeal={idx === 0}
                      onSelect={(meal) => {
                        setEditingCartItem(null);
                        setSelectedMeal(meal);
                      }}
                      onQuickAdd={handleQuickAddSide}
                    />
                  ))}
                </div>
              </section>
            )}

            {sidesToDisplay.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-[#1A1A1A] flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-[#FFB703]" aria-hidden="true" />
                    <span>{UI_TEXT.sidesSectionTitle[lang]}</span>
                  </h2>
                </div>

                <div className="space-y-2.5">
                  {sidesToDisplay.map((item) => (
                    <MealCard
                      key={item.id}
                      item={item}
                      lang={lang}
                      onSelect={(meal) => {
                        setEditingCartItem(null);
                        setSelectedMeal(meal);
                      }}
                      onQuickAdd={handleQuickAddSide}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* High-Contrast Saudi VAT & Branch Hours Footer */}
            <footer className="pt-3 pb-4 text-center space-y-1 border-t border-gray-200/70">
              <p className="text-xs font-semibold text-gray-600">{UI_TEXT.vatNote[lang]}</p>
              <p className="text-[11px] font-bold text-gray-600">
                {UI_TEXT.branchDelivery[lang]} • {UI_TEXT.branchHours[lang]}
              </p>
            </footer>
          </main>

          {/* Accessible Live Toast (z-[60] above drawers + Undo support) */}
          <AnimatePresence>
            {toast && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className={`fixed left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] px-4 py-2.5 rounded-full bg-[#1A1A1A] text-white text-xs font-bold shadow-xl flex items-center gap-2.5 ${
                  totalCartItems > 0 && !isCartOpen ? 'bottom-22' : 'bottom-6'
                }`}
              >
                <Check className="w-4 h-4 text-[#FFB703] stroke-[3] shrink-0" aria-hidden="true" />
                <span className="truncate">{toast.message}</span>
                {toast.undoItem && (
                  <button
                    type="button"
                    onClick={handleUndoRemove}
                    className="ms-1 px-2.5 py-1 rounded-full bg-[#FFB703] text-[#1A1A1A] text-[11px] font-black inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>{UI_TEXT.undo[lang]}</span>
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating Red Cart Bar */}
          <AnimatePresence>
            {totalCartItems > 0 && !isCartOpen && !confirmedOrder && (
              <motion.div
                initial={{ y: 90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 90, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[408px] z-30"
              >
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="w-full h-14 rounded-2xl bg-[#D31126] hover:bg-[#A90D1E] active:scale-[0.98] text-white px-4 shadow-[0_10px_28px_rgba(211,17,38,0.38)] flex items-center justify-between transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#FFB703] text-[#1A1A1A] text-xs font-black flex items-center justify-center tabular-nums">
                      {totalCartItems}
                    </span>
                    <div className="text-start leading-tight">
                      <span className="block text-sm font-extrabold">{UI_TEXT.viewCart[lang]}</span>
                      <span className="block text-[11px] text-white/90 font-semibold">
                        {orderMode === 'delivery' ? UI_TEXT.delivery[lang] : UI_TEXT.pickup[lang]}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="text-base font-black">
                      {totalCartPrice} {UI_TEXT.currency[lang]}
                    </span>
                    <ShoppingBag className="w-4.5 h-4.5 opacity-95" aria-hidden="true" />
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Customization Bottom Sheet */}
          <CustomizationSheet
            item={selectedMeal}
            editingCartItem={editingCartItem}
            lang={lang}
            onClose={() => {
              setSelectedMeal(null);
              setEditingCartItem(null);
            }}
            onSaveToCart={handleSaveToCart}
          />

          {/* Cart & Checkout Drawer */}
          <CartDrawer
            isOpen={isCartOpen}
            lang={lang}
            orderMode={orderMode}
            items={cart}
            upsellItems={sideItems}
            customerDetails={customerDetails}
            onCustomerDetailsChange={setCustomerDetails}
            onClose={() => setIsCartOpen(false)}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onEditItem={handleEditCartItem}
            onQuickAddUpsell={handleQuickAddSide}
            onConfirmOrder={handleConfirmOrder}
          />

          {/* Order Confirmation Modal */}
          <OrderConfirmation
            isOpen={!!confirmedOrder}
            orderNumber={confirmedOrder?.orderNumber ?? '#CX-101'}
            lang={lang}
            orderMode={orderMode}
            customerDetails={customerDetails}
            items={confirmedOrder?.items ?? []}
            total={confirmedOrder?.total ?? 0}
            onStartNewOrder={handleStartNewOrder}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
