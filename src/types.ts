export type MenuCategory =
  | 'Barchasi'
  | 'Sovuq gazaklar'
  | 'Asosiy taomlar'
  | 'Gril va steyk'
  | 'Desertlar'
  | 'Ichimliklar';

export type DietaryTag = 'Chef tanlovi' | 'Vegetarian' | 'Achchiq';

export interface DishVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface DishAddOn {
  id: string;
  label: string;
  price: number;
}

export type SvgArtKind =
  | 'carpaccio'
  | 'burrata'
  | 'duck_breast'
  | 'sea_bass'
  | 'tiramisu'
  | 'lemonade'
  | 'espresso_tonic';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'Barchasi'>;
  description: string;
  ingredients: string;
  price: number;
  prepMinutes: number;
  weight: string;
  image?: string;
  svgArt?: SvgArtKind;
  tags: DietaryTag[];
  variants?: DishVariant[];
  addOns: DishAddOn[];
}

export interface CartItem {
  cartKey: string;
  dishId: string;
  name: string;
  image?: string;
  svgArt?: SvgArtKind;
  basePrice: number;
  selectedVariant?: DishVariant;
  selectedAddOns: DishAddOn[];
  kitchenNote: string;
  quantity: number;
  unitPrice: number;
}

export type FulfillmentType = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'card';
export type OrderStatus = 'accepted' | 'preparing' | 'ready' | 'completed';

export interface Order {
  id: string;
  createdAt: string;
  fulfillment: FulfillmentType;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  address?: string;
  apartment?: string;
  courierNote?: string;
  pickupTime?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  estimatedMinutes: number;
}

export type SeatingZone =
  | 'Asosiy zal'
  | 'Deraza yonida'
  | 'Yopiq kabina'
  | 'Yozgi ayvon';

export interface Reservation {
  code: string;
  createdAt: string;
  date: string;
  time: string;
  guests: number;
  zone: SeatingZone;
  customerName: string;
  customerPhone: string;
  occasionNote: string;
}
