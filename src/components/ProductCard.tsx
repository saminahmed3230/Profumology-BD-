import { Plus } from 'lucide-react';
import { Product } from '../types';
import { capitalize, formatBDT, getPriceRange } from '../utils/commerce';
import { FlaconVisual } from './FlaconVisual';

interface ProductCardProps {
  product: Product;
  testerMode?: boolean;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product, size: '1.5ml' | '5ml') => void;
}

export function ProductCard({
  product,
  testerMode = false,
  onSelect,
  onQuickAdd,
}: ProductCardProps) {
  const { min, max } = getPriceRange(product);
  const testerVariant = product.variants.find((v) => v.size === '1.5ml');
  const fiveMlVariant = product.variants.find((v) => v.size === '5ml');

  return (
    <article className="group flex flex-col overflow-hidden border border-[#E6E0D6] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(25,22,18,0.06)]">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
        aria-label={`View details for ${product.brand} ${product.name}`}
      >
        <FlaconVisual product={product} />
        {product.tag && (
          <span className="absolute left-4 top-4 text-[11px] font-medium tracking-wider text-[#5C5449]">
            {product.tag}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#5C5449]">
          <span className="truncate">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{capitalize(product.category)}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-display text-2xl font-semibold leading-tight text-[#191612] group-hover:text-[#96722D] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#5C5449]">
          {product.shortNote}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-[#F0EBE2] pt-4">
            <div className="tabular-nums">
              <div className="text-[11px] text-[#5C5449]">
                {testerMode ? '1.5ml tester' : '1.5ml – 30ml'}
              </div>
              <div className="text-[15px] font-semibold text-[#191612]">
                {testerMode && testerVariant
                  ? formatBDT(testerVariant.price)
                  : `${formatBDT(min)} – ${formatBDT(max)}`}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onQuickAdd(product, testerMode ? '1.5ml' : fiveMlVariant ? '5ml' : '1.5ml')
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap shrink-0 border border-[#191612] bg-[#191612] px-3.5 py-2 text-xs font-medium text-[#FAF8F4] transition-colors hover:border-[#96722D] hover:bg-[#96722D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40] focus-visible:ring-offset-1"
              aria-label={`Quick add ${testerMode ? '1.5ml' : '5ml'} of ${product.brand} ${product.name} to bag`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {testerMode ? 'Add 1.5ml' : 'Add 5ml'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
