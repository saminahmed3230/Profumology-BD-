import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateGiftBoxPrice,
  calculateRefillPrice,
  filterProducts,
  formatBDT,
  getQuizRecommendations,
  validateCheckoutForm,
} from './commerce';
import { PRODUCTS } from '../data/catalog';
import { CartItem } from '../types';

function makeDecantItem(id: string, unitPrice: number, quantity = 1): CartItem {
  return {
    key: `${id}-5ml`,
    kind: 'decant',
    productId: id,
    title: id,
    subtitle: '5ml Decant',
    unitPrice,
    quantity,
    eligibleForBundleDiscount: true,
    juiceColor: '#C8A568',
  };
}

test('formatBDT formats integer taka values cleanly', () => {
  assert.equal(formatBDT(1250), '৳1,250');
  assert.equal(formatBDT(0), '৳0');
  assert.equal(formatBDT(4950.4), '৳4,950');
});

test('calculateCartTotals applies 0%, 5% (4+), and 10% (6+) volume tiers accurately', () => {
  const empty = calculateCartTotals([], 'dhaka');
  assert.equal(empty.grandTotal, 0);
  assert.equal(empty.deliveryFee, 0);

  const twoItems = calculateCartTotals([makeDecantItem('a', 500, 2)], 'dhaka');
  assert.equal(twoItems.discountRate, 0);
  assert.equal(twoItems.deliveryFee, 60);
  assert.equal(twoItems.freeDeliveryRemaining, 1000);
  assert.equal(twoItems.nextTierNeeded, 2);
  assert.equal(twoItems.grandTotal, 1060);

  const fourItems = calculateCartTotals([makeDecantItem('a', 600, 4)], 'dhaka');
  assert.equal(fourItems.discountRate, 0.05);
  assert.equal(fourItems.discountAmount, 120);
  assert.equal(fourItems.deliveryFee, 0);
  assert.equal(fourItems.nextTierNeeded, 2);
  assert.equal(fourItems.nextTierPercent, 10);
  assert.equal(fourItems.grandTotal, 2280);

  const sixItems = calculateCartTotals([makeDecantItem('a', 400, 6)], 'outside');
  assert.equal(sixItems.discountRate, 0.1);
  assert.equal(sixItems.discountAmount, 240);
  assert.equal(sixItems.deliveryFee, 0);
  assert.equal(sixItems.grandTotal, 2160);
});

test('calculateCartTotals charges outside Dhaka delivery when below free threshold', () => {
  const outside = calculateCartTotals([makeDecantItem('a', 500, 1)], 'outside');
  assert.equal(outside.deliveryFee, 120);
  assert.equal(outside.grandTotal, 620);
});

test('calculateGiftBoxPrice applies bundle savings and waives box fee for complete 5-slot boxes', () => {
  const three = [PRODUCTS[0], PRODUCTS[1], PRODUCTS[2]];
  const p3 = calculateGiftBoxPrice(three, 3, '5ml');
  assert.equal(p3.isComplete, true);
  assert.equal(p3.boxFee, 250);
  assert.ok(p3.bundleDiscount > 0);
  assert.equal(p3.total, p3.itemsTotal + p3.boxFee - p3.bundleDiscount);

  const five = [PRODUCTS[0], PRODUCTS[1], PRODUCTS[2], PRODUCTS[3], PRODUCTS[4]];
  const p5 = calculateGiftBoxPrice(five, 5, '5ml');
  assert.equal(p5.isComplete, true);
  assert.equal(p5.boxFee, 0);
  assert.equal(p5.bundleDiscount, Math.round(p5.itemsTotal * 0.08));
});

test('calculateRefillPrice returns discounted price rounded to nearest 10 taka', () => {
  assert.equal(calculateRefillPrice(1000), 850);
  assert.equal(calculateRefillPrice(1250), 1060);
});

test('filterProducts filters by category, season, brand, and search text', () => {
  const women = filterProducts(PRODUCTS, {
    category: 'women',
    season: 'all',
    brand: 'all',
    search: '',
    testerOnly: false,
    sortBy: 'featured',
  });
  assert.ok(women.length >= 3);
  assert.ok(women.every((p) => p.category === 'women'));

  const layton = filterProducts(PRODUCTS, {
    category: 'all',
    season: 'all',
    brand: 'all',
    search: 'layton',
    testerOnly: false,
    sortBy: 'featured',
  });
  assert.equal(layton.length, 1);
  assert.equal(layton[0].id, 'pdm-layton');
});

test('getQuizRecommendations returns 3 scored matches prioritizing requested traits', () => {
  const matches = getQuizRecommendations(PRODUCTS, {
    gender: 'men',
    season: 'summer',
    occasion: 'office',
    family: 'fresh',
  });
  assert.equal(matches.length, 3);
  assert.ok(matches[0].score >= matches[1].score);
  assert.equal(matches[0].product.family, 'fresh');
});

test('validateCheckoutForm enforces Bangladesh phone format and required fields', () => {
  const bad = validateCheckoutForm({
    name: '',
    phone: '12345',
    zone: 'dhaka',
    city: '',
    address: 'short',
    postalCode: '',
    paymentMethod: 'cod',
    note: '',
  });
  assert.ok(bad.name);
  assert.ok(bad.phone);
  assert.ok(bad.city);
  assert.ok(bad.address);

  const good = validateCheckoutForm({
    name: 'Nadia Islam',
    phone: '01712345678',
    zone: 'dhaka',
    city: 'Dhaka',
    address: 'House 14, Road 7, Banani',
    postalCode: '1213',
    paymentMethod: 'cod',
    note: '',
  });
  assert.equal(Object.keys(good).length, 0);
});
