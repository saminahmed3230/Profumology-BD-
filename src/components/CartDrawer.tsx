import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem, CheckoutForm, DeliveryZone, OrderRecord, PaymentMethod } from '../types';
import {
  calculateCartTotals,
  FREE_DELIVERY_THRESHOLD,
  formatBDT,
  validateCheckoutForm,
} from '../utils/commerce';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  orders: OrderRecord[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (form: CheckoutForm) => OrderRecord;
  onBrowseCollections: () => void;
}

type DrawerMode = 'bag' | 'checkout' | 'confirmation' | 'orders';

const INITIAL_FORM: CheckoutForm = {
  name: '',
  phone: '',
  zone: 'dhaka',
  city: 'Dhaka',
  address: '',
  postalCode: '',
  paymentMethod: 'cod',
  note: '',
};

export function CartDrawer({
  open,
  items,
  orders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onBrowseCollections,
}: CartDrawerProps) {
  const [mode, setMode] = useState<DrawerMode>('bag');
  const [form, setForm] = useState<CheckoutForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === 'confirmation' && items.length > 0) {
      setMode('bag');
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const totals = calculateCartTotals(items, form.zone);
  const freeProgress = Math.min(
    100,
    Math.round(((totals.subtotal - totals.discountAmount) / FREE_DELIVERY_THRESHOLD) * 100)
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const order = onPlaceOrder(form);
    setLastOrder(order);
    setForm(INITIAL_FORM);
    setErrors({});
    setMode('confirmation');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0E0D0B]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <div
        className="animate-drawer-in flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E6E0D6] px-6 py-4">
          <div className="flex items-center gap-3">
            {(mode === 'checkout' || mode === 'orders') && (
              <button
                type="button"
                onClick={() => setMode('bag')}
                aria-label="Back to shopping bag"
                className="flex h-8 w-8 items-center justify-center text-[#5C5449] hover:text-[#191612]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#191612]">
              {mode === 'bag' && `Your Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {mode === 'checkout' && 'Checkout'}
              {mode === 'confirmation' && 'Order Confirmed'}
              {mode === 'orders' && 'Order History'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'bag' && orders.length > 0 && (
              <button
                type="button"
                onClick={() => setMode('orders')}
                className="whitespace-nowrap text-xs font-medium text-[#5C5449] underline-offset-4 hover:text-[#191612] hover:underline"
              >
                Orders ({orders.length})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag"
              className="flex h-9 w-9 items-center justify-center text-[#5C5449] transition-colors hover:bg-[#EFEAE1] hover:text-[#191612]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mode: Bag */}
        {mode === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="space-y-2.5 border-b border-[#E6E0D6] bg-[#F3EFE8] px-6 py-3.5 text-xs">
                <div className="flex items-center justify-between text-[#191612]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Truck className="h-3.5 w-3.5 text-[#96722D]" aria-hidden="true" />
                    {totals.freeDeliveryRemaining === 0
                      ? 'You unlocked free delivery across Bangladesh'
                      : `Add ${formatBDT(totals.freeDeliveryRemaining)} more for free delivery`}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden bg-[#E2DBCE]">
                  <div
                    className="h-full bg-[#B68F40] transition-all duration-300"
                    style={{ width: `${Math.max(4, freeProgress)}%` }}
                  />
                </div>
                <div className="text-[#5C5449]">
                  {totals.discountLabel
                    ? `${totals.discountLabel} applied automatically`
                    : `Add ${totals.nextTierNeeded} more decant${
                        totals.nextTierNeeded === 1 ? '' : 's'
                      } for ${totals.nextTierPercent}% bundle savings`}
                  {totals.discountRate === 0.05 &&
                    ` · Add ${totals.nextTierNeeded} more for 10% off`}
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-10 w-10 text-[#BFB6A6]" aria-hidden="true" />
                  <p className="mt-4 font-display text-2xl font-semibold text-[#191612]">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 max-w-[240px] text-sm text-[#5C5449]">
                    Explore 1.5ml testers, refillable decants, or build a bespoke gift box.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseCollections();
                    }}
                    className="mt-6 bg-[#191612] px-6 py-3 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
                  >
                    Browse Collections
                  </button>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMode('orders')}
                      className="mt-3 text-xs font-medium text-[#96722D] hover:underline"
                    >
                      View past orders ({orders.length})
                    </button>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-[#E6E0D6]">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-4">
                      <div
                        className="flex h-16 w-12 shrink-0 items-end justify-center overflow-hidden border border-[#E6E0D6] p-1.5"
                        style={{ backgroundColor: '#F3EFE8' }}
                      >
                        <div
                          className="h-9 w-6 rounded-[2px]"
                          style={{ backgroundColor: item.juiceColor }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-[#191612]">
                            {item.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.title}`}
                            className="p-1 text-[#7D7366] hover:text-[#8E2A2A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="mt-0.5 text-xs text-[#5C5449]">{item.subtitle}</p>

                        {item.meta && item.meta.length > 0 && (
                          <p className="mt-1 text-[11px] leading-relaxed text-[#7A7165]">
                            {item.meta.join(' · ')}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#DDD6C9] bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center text-[#191612] hover:bg-[#F3EFE8]"
                            >
                              <Minus className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`Increase quantity of ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center text-[#191612] hover:bg-[#F3EFE8]"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#191612] tabular-nums">
                            {formatBDT(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E6E0D6] bg-white px-6 py-5">
                <div className="space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between text-[#5C5449]">
                    <span>Subtotal</span>
                    <span>{formatBDT(totals.subtotal)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-[#2E6A41]">
                      <span>Bundle discount ({totals.discountLabel})</span>
                      <span>−{formatBDT(totals.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5449]">
                    <span>Delivery ({form.zone === 'dhaka' ? 'Dhaka' : 'Outside Dhaka'})</span>
                    <span>
                      {totals.deliveryFee === 0 ? 'Free' : formatBDT(totals.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#F0EBE2] pt-2.5 text-base font-semibold text-[#191612]">
                    <span>Total</span>
                    <span>{formatBDT(totals.grandTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMode('checkout')}
                  className="mt-4 w-full bg-[#191612] px-6 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Mode: Checkout */}
        {mode === 'checkout' && (
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
            <div className="flex-1 space-y-4 px-6 py-5">
              <div>
                <label htmlFor="co-name" className="block text-xs font-semibold text-[#191612]">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Nadia Islam"
                  className="mt-1.5 w-full border border-[#D8D1C4] bg-white px-3.5 py-2.5 text-sm text-[#191612] focus:border-[#96722D] focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#8E2A2A]">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-phone" className="block text-xs font-semibold text-[#191612]">
                  Mobile Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="017XXXXXXXX"
                  className="mt-1.5 w-full border border-[#D8D1C4] bg-white px-3.5 py-2.5 text-sm text-[#191612] tabular-nums focus:border-[#96722D] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#8E2A2A]">{errors.phone}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-semibold text-[#191612]">
                    Delivery Zone
                  </span>
                  <div className="mt-1.5 grid grid-cols-1 gap-1.5">
                    {(['dhaka', 'outside'] as DeliveryZone[]).map((z) => (
                      <button
                        key={z}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            zone: z,
                            city: z === 'dhaka' ? 'Dhaka' : form.city === 'Dhaka' ? '' : form.city,
                          })
                        }
                        className={`border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          form.zone === z
                            ? 'border-[#191612] bg-[#191612] text-[#FAF8F4]'
                            : 'border-[#D8D1C4] bg-white text-[#191612] hover:border-[#96722D]'
                        }`}
                      >
                        {z === 'dhaka' ? 'Inside Dhaka · ৳60' : 'Outside Dhaka · ৳120'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="co-city" className="block text-xs font-semibold text-[#191612]">
                    City / District
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Chattogram"
                    className="mt-1.5 w-full border border-[#D8D1C4] bg-white px-3.5 py-2.5 text-sm text-[#191612] focus:border-[#96722D] focus:outline-none"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-[#8E2A2A]">{errors.city}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="co-address" className="block text-xs font-semibold text-[#191612]">
                  Full Delivery Address
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House, Road, Block, Area"
                  className="mt-1.5 w-full border border-[#D8D1C4] bg-white px-3.5 py-2.5 text-sm text-[#191612] focus:border-[#96722D] focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#8E2A2A]">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="co-postal" className="block text-xs font-semibold text-[#191612]">
                    Postal Code (Optional)
                  </label>
                  <input
                    id="co-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    placeholder="1213"
                    className="mt-1.5 w-full border border-[#D8D1C4] bg-white px-3.5 py-2.5 text-sm text-[#191612] tabular-nums focus:border-[#96722D] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-note" className="block text-xs font-semibold text-[#191612]">
                    Delivery Note
                  </label>
                  <input
                    id="co-note"
                    type="text"
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder="Call on arrival"
                    className="mt-1.5 w-full border border-[#D8D1C4] bg-white px-3.5 py-2.5 text-sm text-[#191612] focus:border-[#96722D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#191612]">
                  Payment Method
                </span>
                <div className="mt-1.5 space-y-2">
                  {(
                    [
                      { id: 'cod', label: 'Cash on Delivery', sub: 'Pay upon receiving your order' },
                      { id: 'bkash', label: 'bKash', sub: 'Pay via mobile wallet at confirmation' },
                      {
                        id: 'sslcommerz',
                        label: 'Card / SSLCommerz',
                        sub: 'Visa, Mastercard, Nagad & net banking',
                      },
                    ] as { id: PaymentMethod; label: string; sub: string }[]
                  ).map((method) => (
                    <label
                      key={method.id}
                      className={`flex cursor-pointer items-center justify-between border px-3.5 py-2.5 transition-colors ${
                        form.paymentMethod === method.id
                          ? 'border-[#191612] bg-[#F3EFE8]'
                          : 'border-[#D8D1C4] bg-white hover:border-[#96722D]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={form.paymentMethod === method.id}
                          onChange={() => setForm({ ...form, paymentMethod: method.id })}
                          className="accent-[#191612]"
                        />
                        <span>
                          <span className="block text-xs font-semibold text-[#191612]">
                            {method.label}
                          </span>
                          <span className="block text-[11px] text-[#5C5449]">{method.sub}</span>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#E6E0D6] bg-white px-6 py-5">
              <div className="mb-3 flex justify-between text-sm font-semibold text-[#191612] tabular-nums">
                <span>Payable Total</span>
                <span>{formatBDT(totals.grandTotal)}</span>
              </div>
              <button
                type="submit"
                className="w-full bg-[#191612] px-6 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
              >
                Place Order ({formatBDT(totals.grandTotal)})
              </button>
              <p className="mt-2 text-center text-[11px] text-[#7A7165]">
                Demo storefront checkout — order receipt is saved locally in your browser.
              </p>
            </div>
          </form>
        )}

        {/* Mode: Confirmation */}
        {mode === 'confirmation' && lastOrder && (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8">
            <div className="flex flex-col items-center text-center">
              <CheckCircle2 className="h-11 w-11 text-[#2E6A41]" aria-hidden="true" />
              <p className="mt-4 text-xs font-medium text-[#2E6A41]">
                {lastOrder.status}
              </p>
              <h3 className="mt-1 font-display text-3xl font-semibold text-[#191612]">
                Order #{lastOrder.id} Confirmed
              </h3>
              <p className="mt-2 text-sm text-[#5C5449]">
                Thank you, {lastOrder.customerName}. We will confirm dispatch via{' '}
                <span className="tabular-nums">{lastOrder.phone}</span> shortly.
              </p>
            </div>

            <div className="mt-6 border border-[#E6E0D6] bg-white p-4 text-xs">
              <div className="flex justify-between border-b border-[#F0EBE2] pb-2 font-semibold text-[#191612]">
                <span>Summary</span>
                <span className="tabular-nums">{formatBDT(lastOrder.totals.grandTotal)}</span>
              </div>
              <ul className="mt-3 space-y-2 text-[#5C5449]">
                {lastOrder.items.map((item) => (
                  <li key={item.key} className="flex justify-between gap-2">
                    <span className="truncate">
                      {item.quantity}× {item.title} ({item.subtitle})
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {formatBDT(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 border-t border-[#F0EBE2] pt-2 text-[#5C5449]">
                <div>Address: {lastOrder.address}</div>
                <div className="mt-0.5">
                  Payment:{' '}
                  {lastOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : lastOrder.paymentMethod === 'bkash'
                    ? 'bKash'
                    : 'Card / SSLCommerz'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMode('bag');
                onClose();
              }}
              className="mt-6 w-full bg-[#191612] px-6 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
            >
              Continue Shopping
            </button>
          </div>
        )}

        {/* Mode: Order History */}
        {mode === 'orders' && (
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {orders.length === 0 ? (
              <p className="text-sm text-[#5C5449]">No orders placed yet.</p>
            ) : (
              <ul className="space-y-4">
                {orders.map((order) => (
                  <li key={order.id} className="border border-[#E6E0D6] bg-white p-4 text-xs">
                    <div className="flex items-center justify-between font-semibold text-[#191612]">
                      <span>Order #{order.id}</span>
                      <span className="tabular-nums">{formatBDT(order.totals.grandTotal)}</span>
                    </div>
                    <p className="mt-1 text-[#5C5449]">
                      {order.status} · {order.createdAt}
                    </p>
                    <p className="mt-2 text-[#5C5449]">
                      {order.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
