import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Product } from '../types';
import { calculateRefillPrice, formatBDT } from '../utils/commerce';
import { FlaconVisual } from './FlaconVisual';

interface RefillStudioProps {
  products: Product[];
  preselectedProductId?: string | null;
  onAddRefill: (product: Product, size: '5ml' | '8ml', refillPrice: number) => void;
}

export function RefillStudio({
  products,
  preselectedProductId,
  onAddRefill,
}: RefillStudioProps) {
  const [selectedId, setSelectedId] = useState<string>(preselectedProductId || products[0].id);
  const [size, setSize] = useState<'5ml' | '8ml'>('5ml');

  useEffect(() => {
    if (preselectedProductId) setSelectedId(preselectedProductId);
  }, [preselectedProductId]);

  const product = products.find((p) => p.id === selectedId) ?? products[0];
  const baseVariant = product.variants.find((v) => v.size === size) ?? product.variants[0];
  const refillPrice = calculateRefillPrice(baseVariant.price);
  const savings = baseVariant.price - refillPrice;

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between border border-[#E6E0D6] bg-[#0E0D0B] p-8 text-[#FAF8F4] lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-[#D5B56E]">Refill & Exchange Program</p>
            <h2 className="mt-2 font-display text-4xl font-semibold leading-tight text-white">
              Bring Back Your Empty Tube
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#CFC8BC]">
              Save 15% when you return your empty 5ml or 8ml Profumology BD glass atomizer.
              Every tube is ultrasonically cleaned before being refilled with the identical
              fragrance from our authenticated stock.
            </p>
          </div>

          <ol className="mt-8 space-y-4 border-t border-[#2B2620] pt-6 text-sm text-[#E5DFD3]">
            <li>
              <span className="font-semibold text-[#D5B56E]">01.</span> Select the matching
              perfume and tube size (5ml or 8ml).
            </li>
            <li>
              <span className="font-semibold text-[#D5B56E]">02.</span> Place your refill order
              at dedicated exchange pricing.
            </li>
            <li>
              <span className="font-semibold text-[#D5B56E]">03.</span> Hand your empty tube to
              our Dhaka rider or drop off via courier.
            </li>
          </ol>
        </div>

        <div className="grid gap-6 border border-[#E6E0D6] bg-white p-6 md:grid-cols-[200px_1fr] md:p-8 lg:col-span-7">
          <div className="aspect-[3/4] w-full overflow-hidden">
            <FlaconVisual product={product} />
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <label htmlFor="refill-scent" className="block text-xs font-semibold text-[#191612]">
                Select Fragrance to Refill
              </label>
              <select
                id="refill-scent"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1.5 w-full border border-[#D8D1C4] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#191612] focus:border-[#96722D] focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.brand} — {p.name}
                  </option>
                ))}
              </select>

              <div className="mt-5">
                <span className="block text-xs font-semibold text-[#191612]">Tube Capacity</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(['5ml', '8ml'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={`border py-2.5 text-xs font-medium transition-colors ${
                        size === sz
                          ? 'border-[#191612] bg-[#191612] text-[#FAF8F4]'
                          : 'border-[#D8D1C4] bg-white text-[#191612] hover:border-[#96722D]'
                      }`}
                    >
                      {sz} Empty Tube
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-[#F0EBE2] pt-4 text-sm tabular-nums">
                <div className="flex justify-between text-[#5C5449]">
                  <span>New {size} bottle price</span>
                  <span className="line-through">{formatBDT(baseVariant.price)}</span>
                </div>
                <div className="flex justify-between text-[#2E6A41]">
                  <span>Refill exchange savings (15%)</span>
                  <span>−{formatBDT(savings)}</span>
                </div>
                <div className="flex justify-between pt-1 text-lg font-semibold text-[#191612]">
                  <span>Refill Price</span>
                  <span>{formatBDT(refillPrice)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onAddRefill(product, size, refillPrice)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#191612] px-6 py-3.5 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Add {size} Refill to Bag
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
