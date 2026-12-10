import type { Item } from '../../domain/types';
import { COLORS, type ColorName } from '../../domain/types';

type Shape = 'tee' | 'shirt' | 'hoodie' | 'pants' | 'shorts' | 'jacket' | 'shoes' | 'hat' | 'glasses' | 'watch' | 'belt';

function pickShape(item: Item): Shape {
  const hint = `${item.subcategory ?? ''} ${item.name}`.toLowerCase();
  if (item.slot === 'top') {
    if (/(hoodie|sweat|pullover|fleece)/.test(hint)) return 'hoodie';
    if (/(shirt|oxford|polo|blouse)/.test(hint) && !/t-?shirt/.test(hint)) return 'shirt';
    return 'tee';
  }
  if (item.slot === 'bottom') return /short/.test(hint) ? 'shorts' : 'pants';
  if (item.slot === 'outerwear') return 'jacket';
  if (item.slot === 'shoes') return 'shoes';
  if (/(hat|cap|beanie)/.test(hint)) return 'hat';
  if (/(glass|sunglass|lens|shades)/.test(hint)) return 'glasses';
  if (/belt/.test(hint)) return 'belt';
  return 'watch';
}

function GarmentSvg({ shape, fill, stroke, patternId }: { shape: Shape; fill: string; stroke: string; patternId?: string }) {
  const fillVal = patternId ? `url(#${patternId})` : fill;
  const common = { fill: fillVal, stroke, strokeWidth: 2, strokeLinejoin: 'round' as const };

  switch (shape) {
    case 'tee':
      return <path {...common} d="M22 14 L30 18 L38 14 L52 24 L46 34 L41 31 L41 52 L19 52 L19 31 L14 34 L8 24 Z" />;
    case 'shirt':
      return (
        <g>
          <path {...common} d="M22 12 L30 18 L38 12 L52 22 L47 48 L41 48 L41 30 L41 52 L19 52 L19 30 L19 48 L13 48 L8 22 Z" />
          <line x1="30" y1="18" x2="30" y2="52" stroke={stroke} strokeWidth="1.5" />
        </g>
      );
    case 'hoodie':
      return (
        <g>
          <path {...common} d="M21 15 Q30 6 39 15 L52 24 L48 48 L42 48 L41 30 L41 52 L19 52 L19 30 L18 48 L12 48 L8 24 Z" />
          <rect x="23" y="38" width="14" height="9" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
        </g>
      );
    case 'jacket':
      return (
        <g>
          <path {...common} d="M21 12 L30 16 L39 12 L52 22 L48 49 L42 49 L41 29 L41 52 L19 52 L19 29 L18 49 L12 49 L8 22 Z" />
          <line x1="30" y1="16" x2="30" y2="52" stroke={stroke} strokeWidth="2" />
        </g>
      );
    case 'pants':
      return <path {...common} d="M18 10 L42 10 L44 52 L34 52 L30 28 L26 52 L16 52 Z" />;
    case 'shorts':
      return <path {...common} d="M17 14 L43 14 L45 40 L33 40 L30 28 L27 40 L15 40 Z" />;
    case 'shoes':
      return (
        <g>
          <path {...common} d="M10 38 L16 24 L26 24 L34 32 L50 34 Q53 38 50 42 L10 42 Z" />
          <line x1="10" y1="42" x2="51" y2="42" stroke={stroke} strokeWidth="2.5" />
        </g>
      );
    case 'hat':
      return <path {...common} d="M14 36 Q16 18 30 18 Q44 18 46 36 L54 38 Q48 42 14 40 Z" />;
    case 'glasses':
      return (
        <g fill={fillVal} stroke={stroke} strokeWidth="2">
          <rect x="8" y="24" width="18" height="12" rx="4" />
          <rect x="34" y="24" width="18" height="12" rx="4" />
          <line x1="26" y1="28" x2="34" y2="28" />
        </g>
      );
    case 'belt':
      return (
        <g>
          <rect x="8" y="25" width="44" height="10" rx="2" {...common} />
          <rect x="24" y="23" width="10" height="14" rx="2" fill="none" stroke={stroke} strokeWidth="2.2" />
        </g>
      );
    case 'watch':
      return (
        <g>
          <rect x="25" y="10" width="10" height="40" rx="2" {...common} />
          <circle cx="30" cy="30" r="10" fill={fillVal} stroke={stroke} strokeWidth="2" />
          <path d="M30 24 V30 L34 32" fill="none" stroke={stroke} strokeWidth="1.6" />
        </g>
      );
  }
}

/** Square thumbnail: photo if present, otherwise a color-tinted SVG garment silhouette on white. */
export default function ItemThumb({ item, url, className = '' }: { item: Item; url?: string; className?: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt={item.name}
        loading="lazy"
        className={`aspect-square w-full rounded-lg bg-white object-cover ${className}`}
      />
    );
  }

  const primaryName = (item.colors[0] ?? 'grey') as ColorName;
  const fill = COLORS[primaryName] ?? '#71717a';
  const accent = item.colors[1] ? (COLORS[item.colors[1] as ColorName] ?? '#ffffff') : '#ffffff';
  const isLight = primaryName === 'white' || primaryName === 'cream' || primaryName === 'beige' || primaryName === 'yellow';
  const stroke = isLight ? '#52525b' : '#18181b';
  const patId = item.pattern === 'stripes' || item.pattern === 'checks' ? `pat-${item.id}` : undefined;

  return (
    <div className={`flex aspect-square w-full items-center justify-center rounded-lg bg-white p-1.5 ${className}`}>
      <svg viewBox="0 0 60 60" className="h-full w-full" aria-label={item.name}>
        {patId && (
          <defs>
            <pattern id={patId} width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill={fill} />
              <line x1="0" y1="0" x2="0" y2="6" stroke={accent} strokeWidth="1.5" strokeOpacity="0.65" />
              {item.pattern === 'checks' && (
                <line x1="0" y1="0" x2="6" y2="0" stroke={accent} strokeWidth="1.5" strokeOpacity="0.65" />
              )}
            </pattern>
          </defs>
        )}
        <GarmentSvg shape={pickShape(item)} fill={fill} stroke={stroke} patternId={patId} />
      </svg>
    </div>
  );
}
