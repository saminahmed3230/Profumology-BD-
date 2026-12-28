import { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { GenderCategory, Occasion, Product, QuizAnswers, ScentFamily, Season } from '../types';
import { capitalize, formatBDT, getQuizRecommendations } from '../utils/commerce';
import { FlaconVisual } from './FlaconVisual';

interface ScentFinderProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: '5ml') => void;
}

const INITIAL_ANSWERS: QuizAnswers = {
  gender: 'any',
  season: null,
  occasion: null,
  family: null,
};

export function ScentFinder({ products, onSelectProduct, onQuickAdd }: ScentFinderProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS);

  const steps = [
    {
      title: 'Who is this fragrance for?',
      subtitle: 'Step 1 of 4 · Preference profile',
      options: [
        { value: 'men' as const, label: 'For Him', note: 'Structured woods, aromatic freshness & spice' },
        { value: 'women' as const, label: 'For Her', note: 'Radiant florals, sunlit fruits & silky amber' },
        { value: 'unisex' as const, label: 'Unisex', note: 'Niche compositions designed beyond gender' },
        { value: 'any' as const, label: 'Open to Anything', note: 'Match purely by mood, season & notes' },
      ],
      selected: answers.gender,
      onPick: (val: GenderCategory | 'any') => {
        setAnswers((a) => ({ ...a, gender: val }));
        setStep(1);
      },
    },
    {
      title: 'Which season will you wear it most?',
      subtitle: 'Step 2 of 4 · Climate tuning for Bangladesh',
      options: [
        { value: 'summer' as const, label: 'Summer', note: 'High heat & humidity — crisp citrus and marine' },
        { value: 'winter' as const, label: 'Winter', note: 'Cool evenings — rich vanilla, oud and spice' },
        { value: 'spring' as const, label: 'Spring', note: 'Airy florals, green tea & bright bergamot' },
        { value: 'autumn' as const, label: 'Autumn', note: 'Transitional woods, ambergris & iris' },
      ],
      selected: answers.season,
      onPick: (val: Season) => {
        setAnswers((a) => ({ ...a, season: val }));
        setStep(2);
      },
    },
    {
      title: 'Where will you wear it most often?',
      subtitle: 'Step 3 of 4 · Occasion & projection',
      options: [
        { value: 'office' as const, label: 'Office & Daytime', note: 'Polished, clean & effortless trail' },
        { value: 'date' as const, label: 'Date Night', note: 'Warm, inviting & close-quarters' },
        { value: 'wedding' as const, label: 'Wedding & Formal', note: 'Commanding longevity & presence' },
        { value: 'daily' as const, label: 'Everyday Signature', note: 'Versatile reach-for-it daily driver' },
      ],
      selected: answers.occasion,
      onPick: (val: Occasion) => {
        setAnswers((a) => ({ ...a, occasion: val }));
        setStep(3);
      },
    },
    {
      title: 'Which scent family draws you in?',
      subtitle: 'Step 4 of 4 · Olfactory direction',
      options: [
        { value: 'fresh' as const, label: 'Fresh & Citrus', note: 'Bergamot, pineapple, apple & marine breeze' },
        { value: 'woody' as const, label: 'Woody & Iris', note: 'Sandalwood, cedar, oud & earthy vetiver' },
        { value: 'sweet' as const, label: 'Sweet & Gourmand', note: 'Vanilla, honey, tobacco & tonka bean' },
        { value: 'floral' as const, label: 'Floral & Rose', note: 'Turkish rose, peony, orange blossom' },
        { value: 'amber' as const, label: 'Amber & Resinous', note: 'Saffron, golden ambergris & warm honey' },
        { value: 'spicy' as const, label: 'Warm & Spicy', note: 'Cardamom, pink pepper & aromatic lavender' },
      ],
      selected: answers.family,
      onPick: (val: ScentFamily) => {
        setAnswers((a) => ({ ...a, family: val }));
        setStep(4);
      },
    },
  ];

  const isDone = step === 4;
  const recommendations = isDone ? getQuizRecommendations(products, answers) : [];

  const reset = () => {
    setAnswers(INITIAL_ANSWERS);
    setStep(0);
  };

  return (
    <section className="mx-auto max-w-[1000px] px-6 py-12 md:py-16">
      <div className="text-center">
        <p className="text-xs font-medium text-[#96722D]">Find Your Scent</p>
        <h2 className="mt-2 font-display text-4xl font-semibold text-[#191612] md:text-5xl">
          {isDone ? 'Your Curated Matches' : 'Smart Scent Match'}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-[#5C5449]">
          {isDone
            ? `Based on ${capitalize(answers.gender)} · ${
                answers.season ? capitalize(answers.season) : 'Any season'
              } · ${answers.occasion ? capitalize(answers.occasion) : 'Any occasion'} · ${
                answers.family ? capitalize(answers.family) : 'Any family'
              }`
            : 'Answer four quick preferences and we will pair you with three authentic decants from our collection.'}
        </p>
      </div>

      {/* Progress hairline */}
      {!isDone && (
        <div className="mx-auto mt-8 h-1 max-w-md overflow-hidden bg-[#E6E0D6]">
          <div
            className="h-full bg-[#B68F40] transition-all duration-300"
            style={{ width: `${((step + 1) / 4) * 100}%` }}
          />
        </div>
      )}

      {!isDone ? (
        <div className="animate-fade-up mx-auto mt-8 max-w-2xl border border-[#E6E0D6] bg-white p-6 md:p-10">
          <div className="text-xs text-[#5C5449]">{steps[step].subtitle}</div>
          <h3 className="mt-1 font-display text-3xl font-semibold text-[#191612]">
            {steps[step].title}
          </h3>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {steps[step].options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => (steps[step].onPick as (v: string) => void)(opt.value)}
                className="flex flex-col items-start border border-[#DDD6C9] bg-[#FAF8F4] p-5 text-left transition-all hover:border-[#191612] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B68F40]"
              >
                <span className="font-display text-2xl font-semibold text-[#191612]">
                  {opt.label}
                </span>
                <span className="mt-1 text-xs leading-relaxed text-[#5C5449]">{opt.note}</span>
              </button>
            ))}
          </div>

          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5449] hover:text-[#191612]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous question
            </button>
          )}
        </div>
      ) : (
        <div className="animate-fade-up mt-10">
          <div className="grid gap-6 md:grid-cols-3">
            {recommendations.map((match, idx) => {
              const fiveMl =
                match.product.variants.find((v) => v.size === '5ml') ??
                match.product.variants[0];
              return (
                <article
                  key={match.product.id}
                  className="flex flex-col overflow-hidden border border-[#E6E0D6] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(match.product)}
                    className="relative aspect-[4/3] w-full overflow-hidden"
                    aria-label={`View ${match.product.name}`}
                  >
                    <FlaconVisual product={match.product} />
                    <span className="absolute left-3.5 top-3.5 text-[11px] font-semibold text-[#191612]">
                      0{idx + 1}. Top Match
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="text-[11px] text-[#5C5449]">{match.product.brand}</div>
                    <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#191612]">
                      {match.product.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C5449]">
                      {match.reasons.join(' · ')}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F0EBE2] pt-4 mt-4">
                      <span className="text-sm font-semibold text-[#191612] tabular-nums">
                        5ml · {formatBDT(fiveMl.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(match.product, '5ml')}
                        className="bg-[#191612] px-3.5 py-2 text-xs font-medium text-[#FAF8F4] transition-colors hover:bg-[#96722D]"
                      >
                        Add 5ml
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 border border-[#191612] px-5 py-2.5 text-xs font-medium text-[#191612] transition-colors hover:bg-[#191612] hover:text-[#FAF8F4]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retake Scent Match
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
