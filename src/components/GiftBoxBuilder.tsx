import { useState } from 'react';
import { Gift, Plus, Trash2 } from 'lucide-react';
import { Product } from '../types';
import { MEDIA_ASSETS } from '../data/catalog';
import { calculateGiftBoxPrice, formatBDT } from '../utils/commerce';

interface GiftBoxBuilderProps {
  products: Product[];
  onAddGiftBox: (
    slots: Product[],
    slotCount: 3 | 5 | 7,
    unitSize: '5ml' | '8ml',
    totalPrice: number,
    note: string
  ) => void;
}

export function GiftBoxBuilder({ products, onAddGiftBox }: GiftBoxBuilderProps) {
  const [slotCount, setSlotCount] = useState<3 | 5 | 7>(3);
  const [unitSize, setUnitSize] = useState<'5ml' | '8ml'>('5ml');
  const [slots, setSlots] = useState<(Product | null)[]>([null, null, null]);
  const [giftNote, setGiftNote] = useState('');
  const [search, setSearch] = useState('');

  const handleChangeSlotCount = (count: 3 | 5 | 7) => {
    setSlotCount(count);
    setSlots((prev) => {
      const next = prev.slice(0, count);
      while (next.length < count) next.push(null);
      return next;
    });
  };

  const handleFillSlot = (product: Product) => {
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    setSlots((prev) => prev.map((s, idx) => (idx === emptyIdx ? product : s)));
  };

  const handleClearSlot = (index: number) => {
    setSlots((prev) => prev.map((s, idx) => (idx === index ? null : s)));
  };

  const pricing = calculateGiftBoxPrice(slots, slotCount, unitSize);
  const filtered = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
  });

  const handleAddBox = () => {
    if (!pricing.isComplete) return;
    onAddGiftBox(
      slots.filter((s): s is Product => s !== null),
      slotCount,
      unitSize,
      pricing.total,
      giftNote.trim()
    );
    setSlots(Array(slotCount).fill(null));
    setGiftNote('');
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden border border-[#E6E0D6] bg-white">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <img
                src={MEDIA_ASSETS.giftBox}
                alt="Custom matte black Profumology BD magnetic velvet gift box with five glass atomizers"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6">
              <div className="text-xs font-medium text-[#96722D]">Custom Presentation</div>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#191612]">
                Build a Gift Box
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5C5449]">
                Pick 3, 5, or 7 signature scents in glass spray atomizers. Packed in our
                velvet-lined magnetic box—complimentary box upgrade on 5 and 7 slot sets.
              </p>

              {/* Slot count selector */}
              <div className="mt-5">
                <span className="block text-xs font-semibold text-[#191612]">Box Capacity</span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {([3, 5, 7] as const).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => handleChangeSlotCount(count)}
                      className={`border py-2.5 text-xs font-medium transition-colors ${
                        slotCount === count
                          ? 'border-[#191612] bg-[#191612] text-[#FAF8F4]'
                          : 'border-[#DDD6C9] bg-[#FAF8F4] text-[#191612] hover:border-[#96722D]'
                      }`}
                    >
                      {count} Slots
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottle size selector */}
              <div className="mt-4">
                <span className="block text-xs font-semibold text-[#191612]">
                  Atomizer Size per Slot
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(['5ml', '8ml'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setUnitSize(sz)}
                      className={`border py-2 text-xs font-medium transition-colors ${
                        unitSize === sz
                          ? 'border-[#191612] bg-[#191612] text-[#FAF8F4]'
                          : 'border-[#DDD6C9] bg-[#FAF8F4] text-[#191612] hover:border-[#96722D]'
                      }`}
                    >
                      {sz} Spray
                    </button>
                  ))}
                </div>
              </div>

              {/* Active slots */}
              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#191612]">Selected Slots</span>
                  <span className="text-[#5C5449] tabular-nums">
                    {pricing.selectedCount} / {slotCount} filled
                  </span>
                </div>

                {slots.map((slot, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between border px-3 py-2 text-xs ${
                      slot
                        ? 'border-[#D8D1C4] bg-white text-[#191612]'
                        : 'border-dashed border-[#D8D1C4] bg-[#FAF8F4] text-[#7A7165]'
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {slot ? `${slot.brand} ${slot.name}` : 'Empty slot — pick on the right'}
                    </span>
                    {slot && (
                      <button
                        type="button"
                        onClick={() => handleClearSlot(idx)}
                        aria-label={`Remove ${slot.name} from slot ${idx + 1}`}
                        className="ml-2 text-[#7A7165] hover:text-[#8E2A2A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <label htmlFor="gift-note" className="block text-xs font-semibold text-[#191612]">
                  Handwritten Card Note (Optional)
                </label>
                <input
                  id="gift-note"
                  type="text"
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Happy Anniversary!"
                  className="mt-1.5 w-full border border-[#D8D1C4] bg-[#FAF8F4] px-3 py-2 text-xs text-[#191612] focus:border-[#96722D] focus:outline-none"
                />
              </div>

              {/* Price summary */}
              <div className="mt-5 space-y-1.5 border-t border-[#E6E0D6] pt-4 text-xs tabular-nums">
                <div className="flex justify-between text-[#5C5449]">
                  <span>Fragrances ({unitSize})</span>
                  <span>{formatBDT(pricing.itemsTotal)}</span>
                </div>
                <div className="flex justify-between text-[#5C5449]">
                  <span>Magnetic velvet box</span>
                  <span>{pricing.boxFee === 0 ? 'Complimentary' : formatBDT(pricing.boxFee)}</span>
                </div>
                {pricing.bundleDiscount > 0 && (
                  <div className="flex justify-between text-[#2E6A41]">
                    <span>Box savings</span>
                    <span>−{formatBDT(pricing.bundleDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#F0EBE2] pt-2 text-sm font-semibold text-[#191612]">
                  <span>Gift Box Total</span>
                  <span>{formatBDT(pricing.total)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={!pricing.isComplete}
                onClick={handleAddBox}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-[#191612] px-5 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D] disabled:cursor-not-allowed disabled:bg-[#C6BFB3]"
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                {pricing.isComplete
                  ? `Add Gift Box (${formatBDT(pricing.total)})`
                  : `Select ${slotCount - pricing.selectedCount} more scent${
                      slotCount - pricing.selectedCount === 1 ? '' : 's'
                    }`}
              </button>
            </div>
          </div>
        </div>

        {/* Picker list */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D6] pb-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#191612]">
                Choose Fragrances
              </h3>
              <p className="text-xs text-[#5C5449]">
                Tap any scent to fill the next open velvet slot.
              </p>
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter perfumes..."
              aria-label="Filter perfumes for gift box"
              className="w-full max-w-[220px] border border-[#D8D1C4] bg-white px-3.5 py-2 text-xs text-[#191612] focus:border-[#96722D] focus:outline-none"
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {filtered.map((product) => {
              const v = product.variants.find((x) => x.size === unitSize) ?? product.variants[0];
              const isFull = pricing.isComplete;
              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={isFull}
                  onClick={() => handleFillSlot(product)}
                  className="flex items-center justify-between gap-3 border border-[#E6E0D6] bg-white p-3.5 text-left transition-colors hover:border-[#96722D] disabled:opacity-55"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="h-10 w-6 shrink-0 rounded-[2px]"
                      style={{ backgroundColor: product.juiceColor }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[11px] text-[#5C5449]">{product.brand}</div>
                      <div className="truncate text-sm font-semibold text-[#191612]">
                        {product.name}
                      </div>
                      <div className="text-xs text-[#5C5449] tabular-nums">
                        {unitSize} · {formatBDT(v.price)}
                      </div>
                    </div>
                  </div>
                  <Plus className="h-4 w-4 shrink-0 text-[#96722D]" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
