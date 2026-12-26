export type Language = 'ar' | 'en';

export type OrderMode = 'delivery' | 'pickup';

export type CategoryId = 'all' | 'boxes' | 'sandwiches' | 'broasted' | 'sides';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface OptionChoice {
  id: string;
  label: LocalizedText;
  priceDelta: number;
  isSpicy?: boolean;
}

export interface OptionGroup {
  id: string;
  title: LocalizedText;
  required: boolean;
  type: 'single' | 'multi';
  defaultChoiceId?: string;
  choices: OptionChoice[];
}

export interface MenuBadge {
  text: LocalizedText;
  variant: 'gold' | 'spicy' | 'dark';
}

export interface MenuItem {
  id: string;
  categories: CategoryId[];
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  calories: number;
  image?: string;
  sideIcon?: 'garlic' | 'drink';
  badges?: MenuBadge[];
  customizable: boolean;
  optionGroups?: OptionGroup[];
}

export interface SelectedOption {
  groupId: string;
  groupTitle: LocalizedText;
  choiceId: string;
  choiceLabel: LocalizedText;
  priceDelta: number;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: LocalizedText;
  image?: string;
  sideIcon?: MenuItem['sideIcon'];
  basePrice: number;
  unitPrice: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
}
