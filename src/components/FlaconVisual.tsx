import { useEffect, useId, useState } from 'react';
import { Product } from '../types';

interface FlaconVisualProps {
  product: Pick<
    Product,
    'name' | 'brand' | 'concentration' | 'bottleStyle' | 'juiceColor' | 'capColor' | 'accentBg' | 'imageUrl'
  >;
  size?: 'sm' | 'md' | 'lg';
}

function getLabelBrand(brand: string): string {
  const overrides: Record<string, string> = {
    'Parfums de Marly': 'PDM',
    'Maison Francis Kurkdjian': 'MFK',
    'Yves Saint Laurent': 'YSL',
    'Jean Paul Gaultier': 'JPG',
    'Frederic Malle': 'F. MALLE',
    'Paco Rabanne': 'RABANNE',
    'Al Haramain': 'AL HARAMAIN',
  };
  if (overrides[brand]) return overrides[brand];
  return brand.toUpperCase();
}

function splitNameLines(name: string): [string, string | null] {
  if (name.length <= 13) return [name, null];
  const words = name.split(' ');
  if (words.length <= 1) return [name, null];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export function FlaconVisual({ product, size = 'md' }: FlaconVisualProps) {
  const rawId = useId();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product.imageUrl]);

  const safeGradId = `flacon-glass-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const labelBrand = getLabelBrand(product.brand);
  const [nameLine1, nameLine2] = splitNameLines(product.name);

  if (product.imageUrl && !imgError) {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{ backgroundColor: product.accentBg }}
      >
        <img
          src={product.imageUrl}
          alt={`${product.brand} ${product.name} bottle`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  const svgHeight = size === 'sm' ? 'h-16 w-14' : size === 'lg' ? 'h-80 w-64' : 'h-48 w-40';

  const labelCenterY = product.bottleStyle === 'tall' ? 127 : 134;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden select-none"
      style={{ backgroundColor: product.accentBg }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 opacity-50"
        style={{
          background:
            'linear-gradient(to top, rgba(25, 22, 18, 0.08), rgba(25, 22, 18, 0))',
        }}
      />

      <svg
        viewBox="0 0 180 220"
        className={`${svgHeight} relative z-10 drop-shadow-[0_14px_20px_rgba(25,22,18,0.16)] transition-transform duration-300 ease-out group-hover:-translate-y-1`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={safeGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0.52)" />
            <stop offset="22%" stopColor="rgba(255,255,255,0.10)" />
            <stop offset="76%" stopColor="rgba(255,255,255,0.04)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.34)" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="90" cy="204" rx="50" ry="5.5" fill="rgba(25,22,18,0.14)" />

        {product.bottleStyle === 'tall' && (
          <>
            <rect x="66" y="18" width="48" height="36" rx="2" fill={product.capColor} />
            <rect x="78" y="54" width="24" height="10" fill={product.capColor} opacity="0.88" />
            <rect x="46" y="64" width="88" height="136" rx="6" fill={product.juiceColor} />
            <rect x="52" y="70" width="76" height="118" rx="3" fill={`url(#${safeGradId})`} />
            <rect x="55" y="96" width="70" height="66" rx="1" fill="#F9F6F0" />
          </>
        )}

        {product.bottleStyle === 'square' && (
          <>
            <rect x="64" y="26" width="52" height="36" rx="2" fill={product.capColor} />
            <rect x="76" y="62" width="28" height="9" fill="#9E824B" opacity="0.85" />
            <rect x="36" y="71" width="108" height="128" rx="7" fill={product.juiceColor} />
            <rect x="42" y="77" width="96" height="108" rx="4" fill={`url(#${safeGradId})`} />
            <rect x="49" y="103" width="82" height="66" rx="1" fill="#F9F6F0" />
          </>
        )}

        {product.bottleStyle === 'apothecary' && (
          <>
            <rect x="68" y="22" width="44" height="32" rx="4" fill={product.capColor} />
            <path
              d="M74 54 H106 V68 L138 88 V192 Q138 200 130 200 H50 Q42 200 42 192 V88 L74 68 Z"
              fill={product.juiceColor}
            />
            <path
              d="M76 58 H104 V70 L132 88 V184 Q132 190 126 190 H54 Q48 190 48 184 V88 L76 70 Z"
              fill={`url(#${safeGradId})`}
            />
            <rect x="50" y="103" width="80" height="66" rx="1" fill="#F9F6F0" />
          </>
        )}

        {product.bottleStyle === 'rounded' && (
          <>
            <rect x="70" y="22" width="40" height="34" rx="5" fill={product.capColor} />
            <rect x="78" y="56" width="24" height="10" fill="#A68850" opacity="0.85" />
            <rect x="38" y="66" width="104" height="134" rx="28" fill={product.juiceColor} />
            <rect x="44" y="72" width="92" height="112" rx="24" fill={`url(#${safeGradId})`} />
            <rect x="50" y="103" width="80" height="66" rx="2" fill="#F9F6F0" />
          </>
        )}

        {product.bottleStyle === 'faceted' && (
          <>
            <polygon points="72,20 108,20 112,56 68,56" fill={product.capColor} />
            <rect x="78" y="56" width="24" height="9" fill="#B5924C" />
            <polygon
              points="56,66 124,66 142,108 134,194 46,194 38,108"
              fill={product.juiceColor}
            />
            <polygon
              points="60,72 120,72 135,109 128,184 52,184 45,109"
              fill={`url(#${safeGradId})`}
            />
            <rect x="52" y="104" width="76" height="64" rx="1" fill="#F9F6F0" />
          </>
        )}

        {/* Inner label typography */}
        {size !== 'sm' && (
          <>
            <text
              x="90"
              y={labelCenterY - 14}
              textAnchor="middle"
              fill="#6C6356"
              fontSize="6.4"
              letterSpacing="1.2"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {labelBrand}
            </text>
            <line
              x1="66"
              y1={labelCenterY - 8}
              x2="114"
              y2={labelCenterY - 8}
              stroke="#C9BFA9"
              strokeWidth="0.7"
            />
            {nameLine2 ? (
              <>
                <text
                  x="90"
                  y={labelCenterY + 3}
                  textAnchor="middle"
                  fill="#191612"
                  fontSize="8.8"
                  fontWeight="600"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                >
                  {nameLine1}
                </text>
                <text
                  x="90"
                  y={labelCenterY + 13}
                  textAnchor="middle"
                  fill="#191612"
                  fontSize="8.8"
                  fontWeight="600"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                >
                  {nameLine2}
                </text>
                <text
                  x="90"
                  y={labelCenterY + 24}
                  textAnchor="middle"
                  fill="#8B7244"
                  fontSize="5.8"
                  letterSpacing="1"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {product.concentration}
                </text>
              </>
            ) : (
              <>
                <text
                  x="90"
                  y={labelCenterY + 7}
                  textAnchor="middle"
                  fill="#191612"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                >
                  {nameLine1}
                </text>
                <text
                  x="90"
                  y={labelCenterY + 21}
                  textAnchor="middle"
                  fill="#8B7244"
                  fontSize="6"
                  letterSpacing="1"
                  fontWeight="600"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {product.concentration}
                </text>
              </>
            )}
          </>
        )}

        {/* Specular vertical highlight */}
        <line
          x1={product.bottleStyle === 'tall' ? '53' : '46'}
          y1="84"
          x2={product.bottleStyle === 'tall' ? '53' : '46'}
          y2="178"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
