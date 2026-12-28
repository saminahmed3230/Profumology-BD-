import { Plus } from 'lucide-react';
import { ComboBundle, Product } from '../types';
import { MEDIA_ASSETS } from '../data/catalog';
import { formatBDT } from '../utils/commerce';

interface CombosViewProps {
  combos: ComboBundle[];
  products: Product[];
  onAddCombo: (combo: ComboBundle) => void;
}

export function CombosView({ combos, products, onAddCombo }: CombosViewProps) {
  const getProductName = (id: string) => {
    const p = products.find((item) => item.id === id);
    return p ? `${p.brand} ${p.name}` : id;
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12 md:py-16">
      <div className="grid items-stretch gap-8 border border-[#E6E0D6] bg-white md:grid-cols-12">
        <div className="md:col-span-5">
          <img
            src={MEDIA_ASSETS.comboSet}
            alt="Three curated glass perfume bottles arranged on travertine plinth"
            referrerPolicy="no-referrer"
            className="h-full min-h-[260px] w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center p-8 md:col-span-7 md:p-10">
          <p className="text-xs font-medium text-[#96722D]">Curated Bundles</p>
          <h2 className="mt-2 font-display text-4xl font-semibold leading-tight text-[#191612] md:text-5xl">
            Perfume Combo Sets
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C5449]">
            Thoughtfully paired seasonal and occasion trios in refillable glass spray
            atomizers. Every combo ships with built-in bundle savings and qualifies quickly
            toward free nationwide delivery.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {combos.map((combo) => {
          const savings = combo.originalPrice - combo.price;
          return (
            <article
              key={combo.id}
              className="flex flex-col justify-between border border-[#E6E0D6] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(25,22,18,0.06)]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] text-[#5C5449]">
                  <span className="font-medium text-[#96722D]">{combo.label}</span>
                  <span className="tabular-nums">
                    {combo.productIds.length} × {combo.itemSize} · Save {formatBDT(savings)}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#191612]">
                  {combo.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-[#5C5449]">
                  {combo.description}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[#F0EBE2] pt-4 text-xs text-[#191612]">
                  {combo.productIds.map((id) => (
                    <li key={id} className="truncate">
                      · {getProductName(id)} ({combo.itemSize})
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-end justify-between gap-3 border-t border-[#F0EBE2] pt-4">
                <div className="tabular-nums">
                  <div className="text-xs text-[#7A7165] line-through">
                    {formatBDT(combo.originalPrice)}
                  </div>
                  <div className="text-xl font-semibold text-[#191612]">
                    {formatBDT(combo.price)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onAddCombo(combo)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap bg-[#191612] px-4 py-2 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Combo
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
