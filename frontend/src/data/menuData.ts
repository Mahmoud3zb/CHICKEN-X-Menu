import type { CategoryId, LocalizedText, MenuItem, OptionGroup } from '../types/menu';

// Egyptian WhatsApp number (+20 100 648 8707)
export const WHATSAPP_NUMBER = '201006488707';

export const CATEGORIES: { id: CategoryId; label: LocalizedText }[] = [
  { id: 'all', label: { ar: 'الكل', en: 'All' } },
  { id: 'boxes', label: { ar: 'بوكسات X', en: 'X Boxes' } },
  { id: 'sandwiches', label: { ar: 'ساندويتشات', en: 'Sandwiches' } },
  { id: 'broasted', label: { ar: 'بروستد', en: 'Broasted' } },
  { id: 'sides', label: { ar: 'إضافات', en: 'Sides' } },
];

export const DRINK_ONLY_OPTION_GROUPS: OptionGroup[] = [
  {
    id: 'drink-flavor',
    title: { ar: 'اختر نوع المشروب', en: 'Choose Drink Flavor' },
    required: true,
    type: 'single',
    defaultChoiceId: 'cola',
    choices: [
      { id: 'cola', label: { ar: 'كولا مثلجة', en: 'Chilled Cola' }, priceDelta: 0 },
      { id: '7up', label: { ar: 'سفن أب', en: '7Up' }, priceDelta: 0 },
      { id: 'mirinda', label: { ar: 'ميرندا برتقال', en: 'Mirinda Orange' }, priceDelta: 0 },
    ],
  },
];

export const MEAL_OPTION_GROUPS: OptionGroup[] = [
  {
    id: 'flavor',
    title: { ar: 'اختر النكهة', en: 'Choose Flavor' },
    required: true,
    type: 'single',
    defaultChoiceId: 'spicy',
    choices: [
      { id: 'spicy', label: { ar: 'حار سبايسي', en: 'Spicy' }, priceDelta: 0, isSpicy: true },
      { id: 'original', label: { ar: 'عادي أوريجينال', en: 'Original Crispy' }, priceDelta: 0 },
    ],
  },
  {
    id: 'size',
    title: { ar: 'حجم الوجبة', en: 'Meal Size' },
    required: true,
    type: 'single',
    defaultChoiceId: 'regular',
    choices: [
      { id: 'regular', label: { ar: 'عادي', en: 'Regular' }, priceDelta: 0 },
      { id: 'large', label: { ar: 'كبير (بطاطس ومشروب)', en: 'Large (Fries & Drink)' }, priceDelta: 6 },
    ],
  },
  {
    id: 'drink',
    title: { ar: 'اختر المشروب', en: 'Choose Drink' },
    required: true,
    type: 'single',
    defaultChoiceId: 'cola',
    choices: [
      { id: 'cola', label: { ar: 'كولا', en: 'Cola' }, priceDelta: 0 },
      { id: '7up', label: { ar: 'سفن أب', en: '7Up' }, priceDelta: 0 },
      { id: 'mirinda', label: { ar: 'ميرندا برتقال', en: 'Mirinda Orange' }, priceDelta: 0 },
      { id: 'water', label: { ar: 'ماء معدني', en: 'Mineral Water' }, priceDelta: 0 },
    ],
  },
  {
    id: 'addons',
    title: { ar: 'إضافات اختيارية', en: 'Optional Add-ons' },
    required: false,
    type: 'multi',
    choices: [
      { id: 'extra-garlic', label: { ar: 'صوص ثومية إضافي', en: 'Extra Garlic Sauce' }, priceDelta: 3 },
      { id: 'cheddar-dip', label: { ar: 'صوص جبنة شيدر', en: 'Cheddar Cheese Dip' }, priceDelta: 4 },
      { id: 'extra-strip', label: { ar: 'قطعة ستريبس إضافية', en: 'Extra Crispy Strip' }, priceDelta: 6 },
    ],
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'spicy-double-box',
    categories: ['boxes', 'sandwiches'],
    name: {
      ar: 'بوكس دبل كرسبي X الحار',
      en: 'Spicy Double Crispy X Box',
    },
    description: {
      ar: 'برجر دجاج مقرمش طبقتين بالجبن مع 2 ستريبس حار، بطاطس، مشروب غازي، و2 كاتشب.',
      en: 'Double crispy chicken burger with melted cheese, 2 spicy strips, fries, soft drink, and 2 ketchup sachets.',
    },
    price: 34,
    calories: 1240,
    image: '/images/spicy-double-box.jpeg',
    badges: [
      { text: { ar: 'الأكثر مبيعاً', en: 'Best Seller' }, variant: 'gold' },
      { text: { ar: 'حار', en: 'Spicy' }, variant: 'spicy' },
    ],
    customizable: true,
    optionGroups: MEAL_OPTION_GROUPS,
  },
  {
    id: 'broasted-mix-box',
    categories: ['boxes', 'broasted'],
    name: {
      ar: 'بوكس بروستد ومكس X',
      en: 'Broasted & Strips Mix X Box',
    },
    description: {
      ar: 'قطعتين بروستد مقرمش مع 3 ستريبس، بطاطس، خبز طازج، صوص ثومية، مشروب غازي، و2 كاتشب.',
      en: '2 crispy broasted pieces with 3 strips, fries, fresh bun, garlic sauce, soft drink, and 2 ketchup sachets.',
    },
    price: 38,
    calories: 1380,
    image: '/images/broasted-mix-box.jpg',
    badges: [
      { text: { ar: 'وجبة متكاملة', en: 'Complete Meal' }, variant: 'dark' },
    ],
    customizable: true,
    optionGroups: MEAL_OPTION_GROUPS.map((group) =>
      group.id === 'flavor' ? { ...group, defaultChoiceId: 'original' } : group
    ),
  },
  {
    id: 'garlic-sauce',
    categories: ['sides'],
    name: {
      ar: 'صوص ثومية كريمي',
      en: 'Creamy Garlic Sauce',
    },
    description: {
      ar: 'صوص الثومية السعودي الأصلي بقوام كريمي غني.',
      en: 'Signature rich & creamy Saudi garlic sauce.',
    },
    price: 3,
    calories: 180,
    sideIcon: 'garlic',
    customizable: false,
  },
  {
    id: 'soft-drink',
    categories: ['sides'],
    name: {
      ar: 'مشروب غازي بارد',
      en: 'Chilled Soft Drink',
    },
    description: {
      ar: 'اختر مشروبك المفضل: كولا، سفن أب أو ميرندا مثلجة.',
      en: 'Choose your favorite: ice-cold Cola, 7Up, or Mirinda.',
    },
    price: 5,
    calories: 140,
    sideIcon: 'drink',
    customizable: true,
    optionGroups: DRINK_ONLY_OPTION_GROUPS,
  },
];

export const UI_TEXT = {
  brandAr: 'تشيكن X',
  brandEn: 'ChickenX',
  currency: { ar: 'ر.س', en: 'SAR' },
  calUnit: { ar: 'سعرة', en: 'kcal' },
  delivery: { ar: 'توصيل', en: 'Delivery' },
  pickup: { ar: 'استلام من الفرع', en: 'Pickup' },
  branchDelivery: { ar: 'فرع العليا - الرياض', en: 'Olaya Branch - Riyadh' },
  branchPickup: { ar: 'الاستلام من فرع العليا - الرياض', en: 'Pickup at Olaya Branch - Riyadh' },
  branchHours: { ar: 'يومياً 12 م – 2 ص', en: 'Daily 12 PM – 2 AM' },
  freeDeliveryBadge: { ar: 'توصيل مجاني', en: 'Free Delivery' },
  prepTime: { ar: '20-30 دقيقة', en: '20-30 mins' },
  heroTag: { ar: 'عرض X المميز', en: 'X Featured Deal' },
  heroTitle: { ar: 'قرمشة حارة تضرب بالراس!', en: 'Double the Crunch, Double the Heat!' },
  heroSubtitle: { ar: 'بوكس دبل كرسبي X الحار بـ 34 ر.س مع بطاطس ومشروب', en: 'Spicy Double Crispy X Box for 34 SAR with fries & drink' },
  heroCta: { ar: 'اطلبه الآن', en: 'Order Now' },
  customizeAndAdd: { ar: 'تخصيص وإضافة', en: 'Customize & Add' },
  chooseOption: { ar: 'اختر النكهة', en: 'Choose' },
  quickAdd: { ar: 'إضافة', en: 'Add' },
  added: { ar: 'تمت الإضافة', en: 'Added' },
  removed: { ar: 'تم حذف الصنف', en: 'Item removed' },
  undo: { ar: 'تراجع', en: 'Undo' },
  edit: { ar: 'تعديل', en: 'Edit' },
  saveChanges: { ar: 'حفظ التعديلات', en: 'Save Changes' },
  required: { ar: 'مطلوب', en: 'Required' },
  optional: { ar: 'اختياري', en: 'Optional' },
  yourSelections: { ar: 'اختياراتك:', en: 'Selected:' },
  notesLabel: { ar: 'ملاحظات للمطبخ (اختياري)', en: 'Kitchen Notes (Optional)' },
  notesPlaceholder: { ar: 'مثال: بدون خس، كاتشب إضافي...', en: 'e.g., No lettuce, extra ketchup...' },
  addToCart: { ar: 'إضافة للسلة', en: 'Add to Cart' },
  viewCart: { ar: 'عرض السلة', en: 'View Cart' },
  cartTitle: { ar: 'سلة طلباتك', en: 'Your Order' },
  emptyCart: { ar: 'سلتك فاضية حالياً', en: 'Your cart is empty' },
  emptyCartSub: { ar: 'اختر وجبتك المفضلة من المنيو واستمتع بأقوى قرمشة!', en: 'Pick your favorite crispy meal from the menu!' },
  emptyCategory: { ar: 'لا توجد أصناف في هذا القسم حالياً', en: 'No items in this category yet' },
  upsellTitle: { ar: 'كمّل وجبتك بإضافات خفيفة', en: 'Complete Your Meal' },
  customerInfoTitle: { ar: 'بيانات الطلب', en: 'Order Details' },
  customerNameLabel: { ar: 'الاسم', en: 'Full Name' },
  customerNamePlaceholder: { ar: 'مثال: محمد العتيبي', en: 'e.g., Mohammed Al-Otaibi' },
  customerPhoneLabel: { ar: 'رقم الجوال', en: 'Mobile Number' },
  customerPhonePlaceholder: { ar: '05XXXXXXXX', en: '05XXXXXXXX' },
  customerAddressLabel: { ar: 'الحي والعنوان (للتوصيل)', en: 'District & Address (Delivery)' },
  customerAddressPlaceholder: { ar: 'مثال: حي العليا، شارع التحلية، مبنى 12', en: 'e.g., Olaya District, Tahlia St, Bldg 12' },
  phoneError: { ar: 'يرجى إدخال رقم جوال صحيح للتواصل', en: 'Please enter a valid mobile number' },
  addressError: { ar: 'يرجى إدخال عنوان التوصيل', en: 'Please enter your delivery address' },
  subtotal: { ar: 'المجموع الفرعي', en: 'Subtotal' },
  deliveryFee: { ar: 'رسوم التوصيل', en: 'Delivery Fee' },
  free: { ar: 'مجاني', en: 'Free' },
  total: { ar: 'الإجمالي', en: 'Total' },
  vatNote: { ar: 'جميع الأسعار شاملة ضريبة القيمة المضافة 15%', en: 'All prices include 15% Saudi VAT' },
  confirmOrder: { ar: 'تأكيد الطلب', en: 'Confirm Order' },
  whatsappOrder: { ar: 'إرسال الفاتورة عبر واتساب', en: 'Send Receipt via WhatsApp' },
  orderConfirmedTitle: { ar: 'تم تأكيد طلبك بنجاح!', en: 'Order Confirmed!' },
  orderNumberLabel: { ar: 'رقم الطلب', en: 'Order Number' },
  orderConfirmedSub: { ar: 'تم تسجيل طلبك في فرع العليا - الرياض ويمكنك إرساله مباشرة عبر واتساب للتأكيد السريع.', en: 'Your order is logged at Olaya Branch - Riyadh. You can also send it directly via WhatsApp.' },
  estimatedTime: { ar: 'الوقت المتوقع', en: 'Estimated Time' },
  newOrder: { ar: 'طلب جديد', en: 'Start New Order' },
  itemsCount: { ar: 'أصناف', en: 'items' },
  singleItem: { ar: 'صنف', en: 'item' },
  sidesSectionTitle: { ar: 'إضافات ومشروبات', en: 'Sides & Drinks' },
  mealsSectionTitle: { ar: 'الوجبات المميزة', en: 'Signature Meals' },
  // Localized ARIA labels
  ariaToggleLang: { ar: 'تبديل اللغة إلى الإنجليزية', en: 'Switch language to Arabic' },
  ariaCategoriesNav: { ar: 'أقسام المنيو', en: 'Menu categories' },
  ariaCloseSheet: { ar: 'إغلاق النافذة', en: 'Close sheet' },
  ariaCloseCart: { ar: 'إغلاق السلة', en: 'Close cart' },
  ariaRemoveItem: { ar: 'حذف الصنف من السلة', en: 'Remove item from cart' },
  ariaDecreaseQty: { ar: 'تقليل الكمية', en: 'Decrease quantity' },
  ariaIncreaseQty: { ar: 'زيادة الكمية', en: 'Increase quantity' },
  ariaAddUpsell: { ar: 'إضافة', en: 'Add' },
};
