import {
  CartItem,
  CartTotals,
  CheckoutForm,
  DeliveryZone,
  GiftBoxPricing,
  Product,
  ProductFilters,
  QuizAnswers,
  QuizMatch,
} from '../types';

export const FREE_DELIVERY_THRESHOLD = 2000;
export const DHAKA_DELIVERY_FEE = 60;
export const OUTSIDE_DHAKA_DELIVERY_FEE = 120;
export const REFILL_DISCOUNT_RATIO = 0.85; // 15% savings on empty-tube refill

export const GIFT_BOX_FEE: Record<3 | 5 | 7, number> = {
  3: 250,
  5: 350,
  7: 450,
};

export function formatBDT(amount: number): string {
  const rounded = Math.round(amount);
  return `৳${rounded.toLocaleString('en-US')}`;
}

export function getPriceRange(product: Product): { min: number; max: number } {
  const prices = product.variants.map((v) => v.price);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

export function calculateRefillPrice(basePrice: number): number {
  return Math.round((basePrice * REFILL_DISCOUNT_RATIO) / 10) * 10;
}

export function calculateCartTotals(
  items: CartItem[],
  zone: DeliveryZone = 'dhaka'
): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const eligibleDecantCount = items.reduce(
    (sum, item) => (item.eligibleForBundleDiscount ? sum + item.quantity : sum),
    0
  );

  let discountRate = 0;
  let discountLabel: string | null = null;
  let nextTierNeeded = 0;
  let nextTierPercent: number | null = null;

  if (eligibleDecantCount >= 6) {
    discountRate = 0.1;
    discountLabel = 'Buy 6+ Save 10%';
  } else if (eligibleDecantCount >= 4) {
    discountRate = 0.05;
    discountLabel = 'Buy 4+ Save 5%';
    nextTierNeeded = 6 - eligibleDecantCount;
    nextTierPercent = 10;
  } else if (eligibleDecantCount > 0) {
    nextTierNeeded = 4 - eligibleDecantCount;
    nextTierPercent = 5;
  } else {
    nextTierNeeded = 4;
    nextTierPercent = 5;
  }

  const discountAmount = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discountAmount);

  const deliveryFee =
    items.length === 0
      ? 0
      : afterDiscount >= FREE_DELIVERY_THRESHOLD
      ? 0
      : zone === 'dhaka'
      ? DHAKA_DELIVERY_FEE
      : OUTSIDE_DHAKA_DELIVERY_FEE;

  const freeDeliveryRemaining =
    items.length === 0 ? FREE_DELIVERY_THRESHOLD : Math.max(0, FREE_DELIVERY_THRESHOLD - afterDiscount);

  return {
    subtotal,
    eligibleDecantCount,
    discountRate,
    discountLabel,
    discountAmount,
    deliveryFee,
    freeDeliveryRemaining,
    nextTierNeeded,
    nextTierPercent,
    grandTotal: afterDiscount + deliveryFee,
  };
}

export function calculateGiftBoxPrice(
  slots: (Product | null)[],
  slotCount: 3 | 5 | 7,
  unitSize: '5ml' | '8ml' = '5ml'
): GiftBoxPricing {
  const filled = slots.filter((p): p is Product => p !== null);
  const itemsTotal = filled.reduce((sum, product) => {
    const variant = product.variants.find((v) => v.size === unitSize) ?? product.variants[0];
    return sum + variant.price;
  }, 0);

  const isComplete = filled.length === slotCount;
  const rawBoxFee = GIFT_BOX_FEE[slotCount];
  // Complimentary luxury magnetic box when all slots are filled for 5 or 7 slot boxes
  const boxFee = isComplete && slotCount >= 5 ? 0 : rawBoxFee;
  const discountRate = isComplete ? (slotCount === 7 ? 0.12 : slotCount === 5 ? 0.08 : 0.05) : 0;
  const bundleDiscount = Math.round(itemsTotal * discountRate);

  return {
    selectedCount: filled.length,
    slotCount,
    itemsTotal,
    boxFee,
    bundleDiscount,
    total: Math.max(0, itemsTotal + boxFee - bundleDiscount),
    isComplete,
  };
}

export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const q = filters.search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }
    if (filters.season !== 'all' && !product.seasons.includes(filters.season)) {
      return false;
    }
    if (filters.brand !== 'all' && product.brand !== filters.brand) {
      return false;
    }
    if (filters.testerOnly) {
      const hasTester = product.variants.some((v) => v.size === '1.5ml' && v.inStock);
      if (!hasTester) return false;
    }
    if (q) {
      const haystack = [
        product.name,
        product.brand,
        product.shortNote,
        product.family,
        ...product.topNotes,
        ...product.heartNotes,
        ...product.baseNotes,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'price-asc') {
    sorted.sort((a, b) => getPriceRange(a).min - getPriceRange(b).min);
  } else if (filters.sortBy === 'price-desc') {
    sorted.sort((a, b) => getPriceRange(b).min - getPriceRange(a).min);
  } else if (filters.sortBy === 'rating') {
    sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  } else {
    sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviews - a.reviews);
  }

  return sorted;
}

export function getQuizRecommendations(
  products: Product[],
  answers: QuizAnswers
): QuizMatch[] {
  const matches: QuizMatch[] = products.map((product) => {
    let score = 0;
    const reasons: string[] = [];

    if (answers.gender === 'any' || product.category === answers.gender) {
      score += 3;
      if (answers.gender !== 'any') reasons.push(`Tailored ${answers.gender} profile`);
    } else if (product.category === 'unisex') {
      score += 2;
      reasons.push('Versatile unisex balance');
    }

    if (answers.season && product.seasons.includes(answers.season)) {
      score += 3;
      reasons.push(`Ideal for ${answers.season}`);
    }

    if (answers.occasion && product.occasions.includes(answers.occasion)) {
      score += 3;
      reasons.push(`Built for ${answers.occasion} wear`);
    }

    if (answers.family && product.family === answers.family) {
      score += 4;
      reasons.push(`${capitalize(answers.family)} scent signature`);
    }

    score += product.rating * 0.25;

    return { product, score, reasons };
  });

  return matches.sort((a, b) => b.score - a.score).slice(0, 3);
}

export function validateCheckoutForm(form: CheckoutForm): Record<string, string> {
  const errors: Record<string, string> = {};
  if (form.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  const cleanPhone = form.phone.replace(/[\s-]/g, '');
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(cleanPhone)) {
    errors.phone = 'Enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX).';
  }
  if (form.city.trim().length < 2) {
    errors.city = 'Please enter your city or district.';
  }
  if (form.address.trim().length < 8) {
    errors.address = 'Please enter a full delivery address (road, house, area).';
  }
  return errors;
}

export function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
}
