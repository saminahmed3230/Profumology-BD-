export type GenderCategory = 'men' | 'women' | 'unisex';
export type Season = 'summer' | 'winter' | 'spring' | 'autumn';
export type ScentFamily = 'fresh' | 'woody' | 'sweet' | 'floral' | 'amber' | 'spicy';
export type Occasion = 'office' | 'date' | 'wedding' | 'daily' | 'evening';
export type DecantSize = '1.5ml' | '3ml' | '5ml' | '8ml' | '10ml' | '30ml';
export type DeliveryZone = 'dhaka' | 'outside';
export type PaymentMethod = 'cod' | 'bkash' | 'sslcommerz';
export type AppView = 'home' | 'collections' | 'combos' | 'gift-box' | 'refill' | 'finder';

export interface ProductVariant {
  size: DecantSize;
  price: number;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  concentration: 'EDP' | 'EDT' | 'Parfum' | 'Extrait';
  category: GenderCategory;
  seasons: Season[];
  occasions: Occasion[];
  family: ScentFamily;
  featured: boolean;
  tag?: 'Bestseller' | 'Exclusive' | 'New Arrival';
  rating: number;
  reviews: number;
  shortNote: string;
  description: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  longevity: string;
  projection: string;
  bottleStyle: 'square' | 'tall' | 'apothecary' | 'faceted' | 'rounded';
  juiceColor: string;
  capColor: string;
  accentBg: string;
  imageUrl?: string;
  variants: ProductVariant[];
}

export interface ComboBundle {
  id: string;
  title: string;
  label: string;
  itemSize: '3ml' | '5ml' | '8ml' | '10ml';
  description: string;
  productIds: string[];
  price: number;
  originalPrice: number;
  season: Season | 'all';
}

export interface CartItem {
  key: string;
  kind: 'decant' | 'combo' | 'gift-box' | 'refill';
  productId?: string;
  title: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  eligibleForBundleDiscount: boolean;
  juiceColor: string;
  meta?: string[];
}

export interface ProductFilters {
  category: 'all' | GenderCategory;
  season: 'all' | Season;
  brand: string;
  search: string;
  testerOnly: boolean;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating';
}

export interface QuizAnswers {
  gender: GenderCategory | 'any';
  season: Season | null;
  occasion: Occasion | null;
  family: ScentFamily | null;
}

export interface QuizMatch {
  product: Product;
  score: number;
  reasons: string[];
}

export interface CartTotals {
  subtotal: number;
  eligibleDecantCount: number;
  discountRate: number;
  discountLabel: string | null;
  discountAmount: number;
  deliveryFee: number;
  freeDeliveryRemaining: number;
  nextTierNeeded: number;
  nextTierPercent: number | null;
  grandTotal: number;
}

export interface GiftBoxPricing {
  selectedCount: number;
  slotCount: 3 | 5 | 7;
  itemsTotal: number;
  boxFee: number;
  bundleDiscount: number;
  total: number;
  isComplete: boolean;
}

export interface CheckoutForm {
  name: string;
  phone: string;
  zone: DeliveryZone;
  city: string;
  address: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  note: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  zone: DeliveryZone;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  totals: CartTotals;
  status: string;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  purchased: string;
  quote: string;
  rating: number;
}
