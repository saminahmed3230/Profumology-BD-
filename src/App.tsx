import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Gift,
  Menu,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import {
  COMBOS,
  FEATURED_BRANDS,
  MEDIA_ASSETS,
  POLICY_COPY,
  PRODUCTS,
  TESTIMONIALS,
} from './data/catalog';
import {
  AppView,
  CartItem,
  CheckoutForm,
  ComboBundle,
  DecantSize,
  GenderCategory,
  OrderRecord,
  Product,
  ProductFilters,
  Season,
} from './types';
import { calculateCartTotals, capitalize, filterProducts, formatBDT } from './utils/commerce';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { GiftBoxBuilder } from './components/GiftBoxBuilder';
import { RefillStudio } from './components/RefillStudio';
import { ScentFinder } from './components/ScentFinder';
import { CombosView } from './components/CombosView';
import { SearchOverlay } from './components/SearchOverlay';

const CART_STORAGE_KEY = 'profumology_bd_cart_v1';
const ORDERS_STORAGE_KEY = 'profumology_bd_orders_v1';

const DEFAULT_FILTERS: ProductFilters = {
  category: 'all',
  season: 'all',
  brand: 'all',
  search: '',
  testerOnly: false,
  sortBy: 'featured',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [seasonModalOpen, setSeasonModalOpen] = useState(false);
  const [policyKey, setPolicyKey] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalInitialSize, setModalInitialSize] = useState<DecantSize>('5ml');
  const [refillProductId, setRefillProductId] = useState<string | null>(null);
  const [filters, setFilters] = useState<ProductFilters>(DEFAULT_FILTERS);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );

  const [toast, setToast] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'error' | 'joined'>('idle');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota failures
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore quota failures
    }
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCollections = (patch: Partial<ProductFilters>) => {
    setFilters({ ...DEFAULT_FILTERS, ...patch });
    navigateTo('collections');
  };

  const addItemToCart = (incoming: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.key === incoming.key);
      if (existing) {
        return prev.map((i) =>
          i.key === incoming.key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...incoming, quantity: 1 }];
    });
  };

  const handleAddDecant = (product: Product, size: DecantSize) => {
    const variant = product.variants.find((v) => v.size === size) ?? product.variants[0];
    addItemToCart({
      key: `decant-${product.id}-${variant.size}`,
      kind: 'decant',
      productId: product.id,
      title: `${product.brand} ${product.name}`,
      subtitle: `${variant.size} ${variant.size === '1.5ml' ? 'Tester Vial' : 'Decant'}`,
      unitPrice: variant.price,
      eligibleForBundleDiscount: true,
      juiceColor: product.juiceColor,
    });
    notify(`Added ${product.name} (${variant.size}) to bag`);
  };

  const handleAddCombo = (combo: ComboBundle) => {
    addItemToCart({
      key: `combo-${combo.id}`,
      kind: 'combo',
      title: combo.title,
      subtitle: `Combo · ${combo.productIds.length} × ${combo.itemSize}`,
      unitPrice: combo.price,
      eligibleForBundleDiscount: false,
      juiceColor: '#B68F40',
      meta: combo.productIds.map((id) => PRODUCTS.find((p) => p.id === id)?.name ?? id),
    });
    notify(`Added ${combo.title} to bag`);
    setCartOpen(true);
  };

  const handleAddGiftBox = (
    slots: Product[],
    slotCount: 3 | 5 | 7,
    unitSize: '5ml' | '8ml',
    totalPrice: number,
    note: string
  ) => {
    const idHash = slots.map((s) => s.id).join('-');
    addItemToCart({
      key: `giftbox-${slotCount}-${unitSize}-${idHash}-${note}`,
      kind: 'gift-box',
      title: `Custom ${slotCount}-Slot Gift Box`,
      subtitle: `${unitSize} sprays · Magnetic Velvet Box`,
      unitPrice: totalPrice,
      eligibleForBundleDiscount: false,
      juiceColor: '#191612',
      meta: [
        ...slots.map((s) => s.name),
        ...(note ? [`Note: "${note}"`] : []),
      ],
    });
    notify(`Custom ${slotCount}-slot gift box added to bag`);
    setCartOpen(true);
  };

  const handleAddRefill = (product: Product, size: '5ml' | '8ml', refillPrice: number) => {
    addItemToCart({
      key: `refill-${product.id}-${size}`,
      kind: 'refill',
      productId: product.id,
      title: `${product.brand} ${product.name}`,
      subtitle: `${size} Tube Refill`,
      unitPrice: refillPrice,
      eligibleForBundleDiscount: true,
      juiceColor: product.juiceColor,
    });
    notify(`Added ${size} refill for ${product.name}`);
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handlePlaceOrder = (form: CheckoutForm): OrderRecord => {
    const totals = calculateCartTotals(cart, form.zone);
    const orderNumber = `PFM-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: OrderRecord = {
      id: orderNumber,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: form.name.trim(),
      phone: form.phone.trim(),
      address: `${form.address.trim()}, ${form.city.trim()}${
        form.postalCode ? ` ${form.postalCode.trim()}` : ''
      }`,
      zone: form.zone,
      paymentMethod: form.paymentMethod,
      items: [...cart],
      totals,
      status: 'Preparing Shipment',
    };
    setOrders((prev) => [record, ...prev]);
    setCart([]);
    return record;
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterState('error');
      return;
    }
    setNewsletterState('joined');
    setNewsletterEmail('');
  };

  const bagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const featuredProducts = useMemo(
    () => PRODUCTS.filter((p) => p.featured).slice(0, 6),
    []
  );

  const filteredProducts = useMemo(
    () => filterProducts(PRODUCTS, filters),
    [filters]
  );

  const uniqueBrands = useMemo(
    () => Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort(),
    []
  );

  const counts = useMemo(
    () => ({
      men: PRODUCTS.filter((p) => p.category === 'men').length,
      women: PRODUCTS.filter((p) => p.category === 'women').length,
      unisex: PRODUCTS.filter((p) => p.category === 'unisex').length,
    }),
    []
  );

  const navItems: { id: AppView; label: string }[] = [
    { id: 'collections', label: 'Collections' },
    { id: 'combos', label: 'Combos' },
    { id: 'gift-box', label: 'Gift Box' },
    { id: 'refill', label: 'Refill' },
    { id: 'finder', label: 'Find Scent' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#191612]">
      {/* Slim dismissible announcement strip */}
      {bannerVisible && (
        <div className="relative flex h-9 items-center justify-center bg-[#0E0D0B] px-9 text-center text-[12px] text-[#E6DEC9]">
          <p className="hidden truncate sm:block">
            Free delivery across Bangladesh on orders over ৳2,000 · Buy 4 decants save 5%, Buy 6 save 10%
          </p>
          <p className="truncate sm:hidden">
            Free delivery over ৳2,000 · Buy 4 save 5%
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2 flex h-7 w-7 items-center justify-center text-[#AFA595] hover:text-white sm:right-3"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E6E0D6] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="whitespace-nowrap shrink-0 font-display text-2xl font-semibold tracking-tight text-[#191612] focus-visible:outline-none focus-visible:underline"
          >
            Profumology BD
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'collections') {
                      openCollections(DEFAULT_FILTERS);
                    } else {
                      navigateTo(item.id);
                    }
                  }}
                  className={`whitespace-nowrap shrink-0 border-b pb-0.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:underline ${
                    active
                      ? 'border-[#191612] text-[#191612]'
                      : 'border-transparent text-[#5C5449] hover:border-[#B68F40] hover:text-[#191612]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search + Bag */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open fragrance search"
              className="flex h-10 w-10 items-center justify-center text-[#191612] transition-colors hover:bg-[#EFEAE1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${bagCount} items`}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap shrink-0 bg-[#191612] px-4 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center text-[#191612] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#E6E0D6] bg-[#FAF8F4] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="py-1.5 text-left text-sm font-medium text-[#191612]"
              >
                Home
              </button>
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'collections') {
                      openCollections(DEFAULT_FILTERS);
                    } else {
                      navigateTo(item.id);
                    }
                  }}
                  className="py-1.5 text-left text-sm font-medium text-[#191612]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* ==================== HOME VIEW ==================== */}
        {view === 'home' && (
          <>
            {/* Dark Luxury Editorial Hero */}
            <section className="relative overflow-hidden bg-[#0E0D0B] text-[#FAF8F4]">
              <img
                src={MEDIA_ASSETS.heroDecants}
                alt="Matte black perfume atomizer decants and amber crystal flacon on dark obsidian stone"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(95deg, rgba(14,13,11,0.92) 0%, rgba(14,13,11,0.72) 52%, rgba(14,13,11,0.52) 100%)',
                }}
              />

              <div className="relative mx-auto max-w-[1200px] px-6 py-20 md:py-28">
                <div className="grid items-stretch gap-10 lg:grid-cols-12">
                  <div className="flex flex-col justify-center lg:col-span-7">
                    <p className="text-xs font-medium tracking-wider text-[#D5B56E]">
                      Designer & Niche Decant House · Dhaka
                    </p>
                    <h1
                      className="mt-4 font-display font-semibold leading-[1.06] text-white"
                      style={{
                        fontSize: 'clamp(2.75rem, 5.2vw, 4.75rem)',
                        textWrap: 'balance',
                      }}
                    >
                      Discover Your{' '}
                      <em className="font-medium italic text-[#D5B56E]">Signature Scent</em>
                    </h1>
                    <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#DAD3C7]">
                      Authentic designer and niche perfumes hand-decanted into airtight glass
                      atomizers—from 1.5ml discovery testers to 30ml travel sprays delivered
                      nationwide across Bangladesh.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => openCollections(DEFAULT_FILTERS)}
                        className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap bg-[#B68F40] px-7 py-3 text-sm font-medium text-[#0E0D0B] transition-colors hover:bg-[#D5B56E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        Explore Collection
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo('finder')}
                        className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap border border-[#6E6557] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:border-[#D5B56E] hover:text-[#D5B56E]"
                      >
                        Find Your Scent
                      </button>
                    </div>
                  </div>

                  {/* Quick-route editorial cards */}
                  <div className="flex flex-col justify-end gap-4 lg:col-span-5">
                    <button
                      type="button"
                      onClick={() => openCollections({ testerOnly: true })}
                      className="group flex items-center gap-4 border border-white/15 bg-[#171512]/85 p-4 text-left backdrop-blur-sm transition-colors hover:border-[#D5B56E]"
                    >
                      <img
                        src={MEDIA_ASSETS.unisex}
                        alt="1.5ml tester collection"
                        referrerPolicy="no-referrer"
                        className="h-16 w-20 shrink-0 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-2xl font-semibold text-white">
                          Tester Collection
                        </div>
                        <div className="text-xs text-[#CFC8BC]">
                          1.5ml – 30ml · Try every scent first
                        </div>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#D5B56E] transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('gift-box')}
                      className="group flex items-center gap-4 border border-white/15 bg-[#171512]/85 p-4 text-left backdrop-blur-sm transition-colors hover:border-[#D5B56E]"
                    >
                      <img
                        src={MEDIA_ASSETS.giftBox}
                        alt="Custom magnetic velvet gift box"
                        referrerPolicy="no-referrer"
                        className="h-16 w-20 shrink-0 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-2xl font-semibold text-white">
                          Custom Gift Box
                        </div>
                        <div className="text-xs text-[#CFC8BC]">
                          3 · 5 · 7 slots · Built to order
                        </div>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-[#D5B56E] transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Full-width 4-stat trust strip */}
              <div className="relative border-t border-white/10 bg-[#0E0D0B]/90">
                <div className="mx-auto grid max-w-[1200px] grid-cols-2 divide-x divide-y divide-white/10 md:grid-cols-4 md:divide-y-0">
                  {[
                    { value: '200+', label: 'Curated Fragrances' },
                    { value: '50+', label: 'Global Houses' },
                    { value: '100%', label: 'Authentic Retail Bottles' },
                    { value: '4.9 / 5', label: 'Verified Customer Rating' },
                  ].map((stat) => (
                    <div key={stat.label} className="px-6 py-5 text-center">
                      <div className="font-display text-3xl font-semibold text-[#D5B56E] tabular-nums">
                        {stat.value}
                      </div>
                      <div className="mt-0.5 text-xs text-[#CFC8BC]">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Quiet brand index strip */}
            <section
              aria-label="Featured fragrance houses"
              className="border-b border-[#E6E0D6] bg-white py-4"
            >
              <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 text-xs text-[#5C5449]">
                {FEATURED_BRANDS.slice(0, 10).map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => openCollections({ brand })}
                    className="whitespace-nowrap transition-colors hover:text-[#191612] hover:underline"
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </section>

            {/* Shop by Category */}
            <section className="mx-auto max-w-[1200px] px-6 py-16 md:py-20">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#96722D]">Browse</p>
                  <h2 className="mt-1 font-display text-4xl font-semibold text-[#191612]">
                    Shop by Category
                  </h2>
                </div>
                <p className="max-w-sm text-sm text-[#5C5449]">
                  Select a fragrance profile or filter specifically for Bangladesh’s seasons.
                </p>
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(
                  [
                    {
                      title: 'For Him',
                      meta: `${counts.men} Decants`,
                      img: MEDIA_ASSETS.forHim,
                      action: () => openCollections({ category: 'men' }),
                    },
                    {
                      title: 'For Her',
                      meta: `${counts.women} Decants`,
                      img: MEDIA_ASSETS.forHer,
                      action: () => openCollections({ category: 'women' }),
                    },
                    {
                      title: 'Unisex',
                      meta: `${counts.unisex} Decants`,
                      img: MEDIA_ASSETS.unisex,
                      action: () => openCollections({ category: 'unisex' }),
                    },
                    {
                      title: 'By Season',
                      meta: 'Summer · Winter · Spring · Autumn',
                      img: MEDIA_ASSETS.comboSet,
                      action: () => setSeasonModalOpen(true),
                    },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.title}
                    type="button"
                    onClick={cat.action}
                    className="group relative aspect-[4/3] overflow-hidden bg-[#171512] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
                  >
                    <img
                      src={cat.img}
                      alt={cat.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <div className="font-display text-3xl font-semibold text-white">
                        {cat.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[#E5DFD3]">{cat.meta}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Featured Collection */}
            <section className="border-t border-[#E6E0D6] bg-[#F4F0E9] py-16 md:py-20">
              <div className="mx-auto max-w-[1200px] px-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#96722D]">Curated Selection</p>
                    <h2 className="mt-1 font-display text-4xl font-semibold text-[#191612]">
                      Featured Fragrances
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCollections(DEFAULT_FILTERS)}
                    className="inline-flex items-center gap-1.5 border-b border-[#191612] pb-0.5 text-xs font-medium text-[#191612] transition-colors hover:border-[#96722D] hover:text-[#96722D]"
                  >
                    View all {PRODUCTS.length} fragrances
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={(p) => {
                        setModalInitialSize('5ml');
                        setSelectedProduct(p);
                      }}
                      onQuickAdd={(p, sz) => handleAddDecant(p, sz)}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Gift Box & Refill Editorial Split */}
            <section className="mx-auto max-w-[1200px] px-6 py-16 md:py-20">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="flex flex-col justify-between overflow-hidden border border-[#E6E0D6] bg-white">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={MEDIA_ASSETS.giftBox}
                      alt="Custom magnetic perfume gift box"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-8">
                    <p className="text-xs font-medium text-[#96722D]">Special Gifting</p>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-[#191612]">
                      Build a Gift Box in Minutes
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5449]">
                      Choose 3, 5, or 7 fragrances in glass travel atomizers. Packaged in our
                      matte obsidian magnetic box with an optional handwritten note card.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo('gift-box')}
                      className="mt-5 inline-flex items-center gap-2 bg-[#191612] px-5 py-3 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
                    >
                      <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                      Build Gift Box
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-between overflow-hidden border border-[#E6E0D6] bg-[#0E0D0B] text-[#FAF8F4]">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={MEDIA_ASSETS.comboSet}
                      alt="Curated perfume combo trio"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-8">
                    <p className="text-xs font-medium text-[#D5B56E]">Value & Sustainability</p>
                    <h3 className="mt-1 font-display text-3xl font-semibold text-white">
                      Combos & Tube Refill Exchange
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#CFC8BC]">
                      Save up to ৳770 with curated seasonal trios, or return any empty 5ml /
                      8ml Profumology BD tube to refill your favorite scent at 15% off.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => navigateTo('combos')}
                        className="inline-flex items-center gap-2 bg-[#B68F40] px-5 py-3 text-xs font-medium text-[#0E0D0B] transition-colors hover:bg-[#D5B56E]"
                      >
                        Explore Combos
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo('refill')}
                        className="inline-flex items-center gap-2 border border-[#6E6557] px-5 py-3 text-xs font-medium text-[#FAF8F4] transition-colors hover:border-[#D5B56E] hover:text-[#D5B56E]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Start Refill
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Testimonials */}
            <section className="border-t border-[#E6E0D6] bg-white py-16 md:py-20">
              <div className="mx-auto max-w-[1200px] px-6">
                <div>
                  <p className="text-xs font-medium text-[#96722D]">Customer Reviews</p>
                  <h2 className="mt-1 font-display text-4xl font-semibold text-[#191612]">
                    Trusted Across Bangladesh
                  </h2>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {TESTIMONIALS.map((t) => (
                    <figure
                      key={t.id}
                      className="flex flex-col justify-between border border-[#E6E0D6] bg-[#FAF8F4] p-6"
                    >
                      <div>
                        <div className="flex items-center gap-0.5 text-[#B68F40]" aria-label={`${t.rating} out of 5 stars`}>
                          {Array.from({ length: t.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          ))}
                        </div>
                        <blockquote className="mt-3 text-sm leading-relaxed text-[#191612]">
                          “{t.quote}”
                        </blockquote>
                      </div>
                      <figcaption className="mt-5 border-t border-[#E6E0D6] pt-3 text-xs">
                        <div className="font-semibold text-[#191612]">{t.name}</div>
                        <div className="text-[#5C5449]">
                          {t.city} · {t.purchased}
                        </div>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ==================== COLLECTIONS VIEW ==================== */}
        {view === 'collections' && (
          <section className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E0D6] pb-6">
              <div>
                <p className="text-xs font-medium text-[#96722D]">
                  {filters.testerOnly ? '1.5ml Discovery Vials' : 'Full Decant Catalog'}
                </p>
                <h1 className="mt-1 font-display text-4xl font-semibold text-[#191612] md:text-5xl">
                  {filters.testerOnly ? 'Tester Collection' : 'All Fragrances'}
                </h1>
              </div>
              <p className="text-sm text-[#5C5449] tabular-nums">
                Showing {filteredProducts.length} of {PRODUCTS.length} scents
              </p>
            </div>

            {/* Filter Toolbar */}
            <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Category segmented buttons */}
              <div className="flex flex-wrap items-center gap-1 bg-[#EFEAE1] p-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'men', label: 'For Him' },
                    { id: 'women', label: 'For Her' },
                    { id: 'unisex', label: 'Unisex' },
                  ] as { id: 'all' | GenderCategory; label: string }[]
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, category: cat.id }))}
                    className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      filters.category === cat.id
                        ? 'bg-white text-[#191612] shadow-sm'
                        : 'text-[#5C5449] hover:text-[#191612]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Filter by season"
                  value={filters.season}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, season: e.target.value as 'all' | Season }))
                  }
                  className="border border-[#D8D1C4] bg-white px-3 py-2 text-xs text-[#191612] focus:border-[#96722D] focus:outline-none"
                >
                  <option value="all">All Seasons</option>
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                  <option value="spring">Spring</option>
                  <option value="autumn">Autumn</option>
                </select>

                <select
                  aria-label="Filter by house"
                  value={filters.brand}
                  onChange={(e) => setFilters((f) => ({ ...f, brand: e.target.value }))}
                  className="border border-[#D8D1C4] bg-white px-3 py-2 text-xs text-[#191612] focus:border-[#96722D] focus:outline-none"
                >
                  <option value="all">All Houses</option>
                  {uniqueBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort fragrances"
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      sortBy: e.target.value as ProductFilters['sortBy'],
                    }))
                  }
                  className="border border-[#D8D1C4] bg-white px-3 py-2 text-xs text-[#191612] focus:border-[#96722D] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>

                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, testerOnly: !f.testerOnly }))}
                  aria-pressed={filters.testerOnly}
                  className={`whitespace-nowrap border px-3 py-2 text-xs font-medium transition-colors ${
                    filters.testerOnly
                      ? 'border-[#191612] bg-[#191612] text-[#FAF8F4]'
                      : 'border-[#D8D1C4] bg-white text-[#191612] hover:border-[#96722D]'
                  }`}
                >
                  1.5ml Testers
                </button>
              </div>
            </div>

            {/* Active search pill indicator */}
            {(filters.search || filters.brand !== 'all' || filters.season !== 'all') && (
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#5C5449]">
                <span>
                  Active filters:{' '}
                  {[
                    filters.search ? `“${filters.search}”` : null,
                    filters.brand !== 'all' ? filters.brand : null,
                    filters.season !== 'all' ? capitalize(filters.season) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="font-medium text-[#96722D] hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Catalog grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-12 border border-[#E6E0D6] bg-white p-12 text-center">
                <p className="font-display text-3xl font-semibold text-[#191612]">
                  No matching fragrances found
                </p>
                <p className="mt-2 text-sm text-[#5C5449]">
                  Try broadening your season, house, or search filters.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="mt-6 bg-[#191612] px-6 py-3 text-xs font-medium text-[#FAF8F4] hover:bg-[#96722D]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    testerMode={filters.testerOnly}
                    onSelect={(p) => {
                      setModalInitialSize(filters.testerOnly ? '1.5ml' : '5ml');
                      setSelectedProduct(p);
                    }}
                    onQuickAdd={(p, sz) => handleAddDecant(p, sz)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== COMBOS VIEW ==================== */}
        {view === 'combos' && (
          <CombosView combos={COMBOS} products={PRODUCTS} onAddCombo={handleAddCombo} />
        )}

        {/* ==================== GIFT BOX VIEW ==================== */}
        {view === 'gift-box' && (
          <GiftBoxBuilder products={PRODUCTS} onAddGiftBox={handleAddGiftBox} />
        )}

        {/* ==================== REFILL VIEW ==================== */}
        {view === 'refill' && (
          <RefillStudio
            products={PRODUCTS}
            preselectedProductId={refillProductId}
            onAddRefill={handleAddRefill}
          />
        )}

        {/* ==================== SCENT FINDER VIEW ==================== */}
        {view === 'finder' && (
          <ScentFinder
            products={PRODUCTS}
            onSelectProduct={(p) => {
              setModalInitialSize('5ml');
              setSelectedProduct(p);
            }}
            onQuickAdd={(p, sz) => handleAddDecant(p, sz)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#0E0D0B] text-[#CFC8BC]">
        <div className="mx-auto max-w-[1200px] px-6 py-16">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="font-display text-3xl font-semibold text-white">
                Profumology BD
              </div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#AEA697]">
                Your destination for authentic designer and niche fragrance decants in
                Bangladesh. Hand-drawn into airtight glass atomizers in Dhaka.
              </p>
              <div className="mt-5 space-y-1 text-xs text-[#CFC8BC]">
                <div>Dhaka, Bangladesh</div>
                <div>Phone: +880 1700-000000</div>
                <div>Email: hello@profumologybd.com</div>
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold tracking-wider text-white">Discover</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => openCollections(DEFAULT_FILTERS)}
                    className="hover:text-[#D5B56E]"
                  >
                    Collections
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openCollections({ testerOnly: true })}
                    className="hover:text-[#D5B56E]"
                  >
                    1.5ml Testers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('combos')} className="hover:text-[#D5B56E]">
                    Combos
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('gift-box')} className="hover:text-[#D5B56E]">
                    Gift Box
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('refill')} className="hover:text-[#D5B56E]">
                    Refill Exchange
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('finder')} className="hover:text-[#D5B56E]">
                    Find Your Scent
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold tracking-wider text-white">
                Join the Profumology Club
              </h3>
              <p className="mt-3 text-sm text-[#AEA697]">
                Early access to new niche arrivals, seasonal drops, and bundle offers.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="mt-4 flex gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterState !== 'idle') setNewsletterState('idle');
                  }}
                  placeholder="Your email address"
                  aria-label="Your email address"
                  className="min-w-0 flex-1 border border-[#3B352D] bg-[#171512] px-3.5 py-2.5 text-sm text-white placeholder-[#8A8174] focus:border-[#D5B56E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="whitespace-nowrap bg-[#B68F40] px-5 py-2.5 text-xs font-semibold text-[#0E0D0B] transition-colors hover:bg-[#D5B56E]"
                >
                  Join
                </button>
              </form>
              {newsletterState === 'error' && (
                <p className="mt-2 text-xs text-[#E48B8B]">Please enter a valid email address.</p>
              )}
              {newsletterState === 'joined' && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#9CD4A8]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Welcome to the Profumology Club.
                </p>
              )}
              <p className="mt-4 text-xs text-[#8A8174]">
                Cash on Delivery · bKash · SSLCommerz
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#2B2620] pt-6 text-xs text-[#9B9284]">
            <p>© 2026 Profumology BD. All rights reserved.</p>
            <div className="flex flex-wrap gap-5">
              {(
                [
                  { key: 'privacy', label: 'Privacy Policy' },
                  { key: 'terms', label: 'Terms & Conditions' },
                  { key: 'return', label: 'Return Policy' },
                  { key: 'shipping', label: 'Shipping Policy' },
                ] as const
              ).map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPolicyKey(p.key)}
                  className="hover:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Season selector modal */}
      {seasonModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0B]/70 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Select a Season"
          onClick={() => setSeasonModalOpen(false)}
        >
          <div
            className="animate-fade-up w-full max-w-md bg-[#FAF8F4] p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-3xl font-semibold text-[#191612]">
                  Select a Season
                </h3>
                <p className="mt-1 text-xs text-[#5C5449]">
                  Filter our catalog for the climate and occasion.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSeasonModalOpen(false)}
                aria-label="Close season selector"
                className="p-1 text-[#5C5449] hover:text-[#191612]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {(['summer', 'winter', 'spring', 'autumn'] as Season[]).map((season) => (
                <button
                  key={season}
                  type="button"
                  onClick={() => {
                    setSeasonModalOpen(false);
                    openCollections({ season });
                  }}
                  className="border border-[#DDD6C9] bg-white px-4 py-4 font-display text-2xl font-semibold text-[#191612] transition-colors hover:border-[#191612] hover:bg-[#191612] hover:text-[#FAF8F4]"
                >
                  {capitalize(season)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Policy Modal */}
      {policyKey && POLICY_COPY[policyKey] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0B]/70 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={POLICY_COPY[policyKey].title}
          onClick={() => setPolicyKey(null)}
        >
          <div
            className="animate-fade-up w-full max-w-lg bg-[#FAF8F4] p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-3xl font-semibold text-[#191612]">
                {POLICY_COPY[policyKey].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyKey(null)}
                aria-label="Close policy dialog"
                className="p-1 text-[#5C5449] hover:text-[#191612]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#5C5449]">
              {POLICY_COPY[policyKey].body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPolicyKey(null)}
              className="mt-6 bg-[#191612] px-5 py-2.5 text-xs font-medium text-[#FAF8F4] hover:bg-[#96722D]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Overlays & Modals */}
      <SearchOverlay
        open={searchOpen}
        products={PRODUCTS}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => {
          setModalInitialSize('5ml');
          setSelectedProduct(p);
        }}
        onViewAllMatches={(q) => openCollections({ search: q })}
      />

      <ProductModal
        product={selectedProduct}
        initialSize={modalInitialSize}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddDecant}
        onStartRefill={(productId) => {
          setRefillProductId(productId);
          navigateTo('refill');
        }}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        orders={orders}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onBrowseCollections={() => openCollections(DEFAULT_FILTERS)}
      />

      {/* Transient toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 bg-[#0E0D0B] px-5 py-3 text-xs font-medium text-[#FAF8F4] shadow-xl border border-[#3B352D]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
