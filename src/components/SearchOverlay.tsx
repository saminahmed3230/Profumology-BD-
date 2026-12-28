import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Product } from '../types';
import { formatBDT, getPriceRange } from '../utils/commerce';

interface SearchOverlayProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onViewAllMatches: (query: string) => void;
}

const POPULAR_TERMS = ['Oud Wood', 'Layton', 'Baccarat', 'Aventus', 'Dior', 'Hawas'];

export function SearchOverlay({
  open,
  products,
  onClose,
  onSelectProduct,
  onViewAllMatches,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products
        .filter((p) =>
          [p.name, p.brand, p.shortNote, p.family, ...p.topNotes, ...p.heartNotes, ...p.baseNotes]
            .join(' ')
            .toLowerCase()
            .includes(trimmed)
        )
        .slice(0, 6)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0E0D0B]/70 px-4 pt-16 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search fragrances"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-2xl bg-[#FAF8F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E6E0D6] px-5 py-4">
          <Search className="h-4 w-4 shrink-0 text-[#5C5449]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && trimmed) {
                onViewAllMatches(query.trim());
                onClose();
              }
            }}
            placeholder="Search fragrances, houses, or notes (e.g. vanilla, oud, Dior)..."
            aria-label="Search fragrances, houses, or notes"
            className="w-full bg-transparent text-sm text-[#191612] placeholder-[#7A7165] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 shrink-0 items-center justify-center text-[#5C5449] hover:text-[#191612]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          {!trimmed ? (
            <div>
              <p className="text-xs font-medium text-[#5C5449]">Popular Searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="border border-[#DDD6C9] bg-white px-3.5 py-1.5 text-xs text-[#191612] transition-colors hover:border-[#191612]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : matches.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#5C5449]">
              No fragrances found matching “{query}”. Try searching for Dior, Layton, or vanilla.
            </p>
          ) : (
            <div>
              <ul className="divide-y divide-[#E6E0D6]">
                {matches.map((p) => {
                  const range = getPriceRange(p);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProduct(p);
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#F3EFE8] px-2"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="h-9 w-5 shrink-0 rounded-[2px]"
                            style={{ backgroundColor: p.juiceColor }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-[#191612]">
                              {p.brand} {p.name}
                            </div>
                            <div className="truncate text-xs text-[#5C5449]">
                              {p.shortNote}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-[#191612] tabular-nums">
                          From {formatBDT(range.min)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => {
                  onViewAllMatches(query.trim());
                  onClose();
                }}
                className="mt-4 w-full border border-[#191612] py-2.5 text-xs font-medium text-[#191612] transition-colors hover:bg-[#191612] hover:text-[#FAF8F4]"
              >
                View all matching scents in Collections
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
