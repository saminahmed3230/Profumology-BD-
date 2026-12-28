import { useEffect, useState } from 'react';
import { Check, RefreshCw, ShoppingBag, Star, X } from 'lucide-react';
import { DecantSize, Product } from '../types';
import { calculateRefillPrice, capitalize, formatBDT } from '../utils/commerce';
import { FlaconVisual } from './FlaconVisual';

interface ProductModalProps {
  product: Product | null;
  initialSize?: DecantSize;
  onClose: () => void;
  onAddToCart: (product: Product, size: DecantSize) => void;
  onStartRefill: (productId: string) => void;
}

export function ProductModal({
  product,
  initialSize = '5ml',
  onClose,
  onAddToCart,
  onStartRefill,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<DecantSize>(initialSize);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedSize(initialSize);
    setJustAdded(false);
  }, [product, initialSize]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const variant =
    product.variants.find((v) => v.size === selectedSize) ?? product.variants[0];
  const isRefillable = selectedSize === '5ml' || selectedSize === '8ml';

  const handleAdd = () => {
    onAddToCart(product, variant.size);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0D0B]/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-up relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-[#FAF8F4] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center bg-white/90 text-[#191612] border border-[#E6E0D6] transition-colors hover:bg-[#191612] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left visual */}
        <div className="min-h-[280px] md:min-h-[520px]">
          <FlaconVisual product={product} size="lg" />
        </div>

        {/* Right purchase module */}
        <div className="flex flex-col p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5449]">
            <span className="font-medium text-[#191612]">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.concentration}</span>
            <span aria-hidden="true">·</span>
            <span>{capitalize(product.category)}</span>
          </div>

          <h2
            id="pdp-title"
            className="mt-2 font-display text-4xl font-semibold leading-tight text-[#191612]"
          >
            {product.name}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-xs text-[#5C5449] tabular-nums">
            <span className="inline-flex items-center gap-1 font-medium text-[#191612]">
              <Star className="h-3.5 w-3.5 fill-[#B68F40] text-[#B68F40]" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{product.reviews} verified orders</span>
            <span aria-hidden="true">·</span>
            <span>{product.longevity}</span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#5C5449]">
            {product.description}
          </p>

          {/* Size selector */}
          <div className="mt-6">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-[#191612]">Select atomizer size</span>
              <span className="text-xs text-[#5C5449] tabular-nums">
                {variant.size === '1.5ml' ? 'Sample vial' : 'Refillable glass spray'}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {product.variants.map((v) => {
                const active = v.size === variant.size;
                return (
                  <button
                    key={v.size}
                    type="button"
                    onClick={() => setSelectedSize(v.size)}
                    className={`flex flex-col items-start border px-3 py-2.5 text-left transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40] ${
                      active
                        ? 'border-[#191612] bg-[#191612] text-[#FAF8F4]'
                        : 'border-[#DDD6C9] bg-white text-[#191612] hover:border-[#96722D]'
                    }`}
                  >
                    <span className="text-xs font-semibold">{v.size}</span>
                    <span
                      className={`text-[11px] ${
                        active ? 'text-[#E3D9C3]' : 'text-[#5C5449]'
                      }`}
                    >
                      {formatBDT(v.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary purchase action */}
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E6E0D6] pt-5">
            <div className="tabular-nums">
              <div className="text-xs text-[#5C5449]">Price ({variant.size})</div>
              <div className="text-2xl font-semibold text-[#191612]">
                {formatBDT(variant.price)}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap bg-[#191612] px-6 py-3 text-sm font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Add to Bag
                </>
              )}
            </button>
          </div>

          {isRefillable && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartRefill(product.id);
              }}
              className="mt-3 inline-flex items-center gap-1.5 text-left text-xs font-medium text-[#96722D] hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Already own an empty {variant.size} tube? Refill for{' '}
              {formatBDT(calculateRefillPrice(variant.price))}
            </button>
          )}

          {/* Scent pyramid */}
          <div className="mt-6 space-y-2.5 border-t border-[#E6E0D6] pt-5 text-xs">
            <div className="grid grid-cols-[72px_1fr] gap-2">
              <span className="font-semibold text-[#191612]">Top</span>
              <span className="text-[#5C5449]">{product.topNotes.join(' · ')}</span>
            </div>
            <div className="grid grid-cols-[72px_1fr] gap-2">
              <span className="font-semibold text-[#191612]">Heart</span>
              <span className="text-[#5C5449]">{product.heartNotes.join(' · ')}</span>
            </div>
            <div className="grid grid-cols-[72px_1fr] gap-2">
              <span className="font-semibold text-[#191612]">Base</span>
              <span className="text-[#5C5449]">{product.baseNotes.join(' · ')}</span>
            </div>
            <div className="grid grid-cols-[72px_1fr] gap-2">
              <span className="font-semibold text-[#191612]">Best for</span>
              <span className="text-[#5C5449]">
                {product.seasons.map(capitalize).join(', ')} ·{' '}
                {product.occasions.map(capitalize).join(', ')}
              </span>
            </div>
            <div className="grid grid-cols-[72px_1fr] gap-2">
              <span className="font-semibold text-[#191612]">Projection</span>
              <span className="text-[#5C5449]">{product.projection}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
