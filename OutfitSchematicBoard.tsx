import { OutfitSuggestion } from '../types/stylist';

interface OutfitSchematicBoardProps {
  outfit: OutfitSuggestion;
  aspectClass?: string;
}

export function OutfitSchematicBoard({
  outfit,
  aspectClass = 'aspect-[3/4]',
}: OutfitSchematicBoardProps) {
  const outerwear = outfit.items.find((i) => i.category === 'outerwear');
  const top = outfit.items.find((i) => i.category === 'top');
  const bottom = outfit.items.find((i) => i.category === 'bottom');
  const footwear = outfit.items.find((i) => i.category === 'footwear');
  const accessory = outfit.items.find((i) => i.category === 'accessory');

  const topColor = outerwear?.colorHex ?? top?.colorHex ?? outfit.palette.swatches[0];
  const innerColor = top?.colorHex ?? outfit.palette.swatches[1];
  const bottomColor = bottom?.colorHex ?? outfit.palette.swatches[2];
  const shoeColor = footwear?.colorHex ?? '#F4F2EC';
  const bagColor = accessory?.colorHex ?? '#DDD6C7';

  return (
    <div
      className={`relative ${aspectClass} bg-[#F3F2EE] overflow-hidden flex flex-col justify-between p-5 select-none border-b border-[#E5E4DF]`}
      aria-label={`${outfit.title} color-coded outfit composition`}
    >
      <div className="flex items-center justify-between text-[11px] font-medium text-[#5C5B57]">
        <span>{outfit.palette.label}</span>
        <span className="font-mono-tabular">{outfit.items.length} Pieces</span>
      </div>

      <svg
        viewBox="0 0 280 280"
        className="w-full h-full max-h-[250px] mx-auto my-auto"
        role="img"
        aria-label={`Garment silhouettes for ${outfit.title}`}
      >
        <defs>
          <pattern
            id={`grid-${outfit.id}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#E4E2DC"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>

        <rect
          x="6"
          y="6"
          width="268"
          height="268"
          rx="10"
          fill={`url(#grid-${outfit.id})`}
          stroke="#DFDDD6"
          strokeWidth="1"
        />

        {/* Top / Outerwear Silhouette */}
        <g transform="translate(26, 24)">
          <path
            d="M36 10 L58 4 L74 16 L90 4 L112 10 L132 42 L116 54 L106 38 L106 112 L42 112 L42 38 L32 54 L16 42 Z"
            fill={topColor}
            stroke="#141413"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {outerwear && top && (
            <path
              d="M58 14 L74 28 L90 14 L90 106 L58 106 Z"
              fill={innerColor}
              stroke="#141413"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
          )}
          <path
            d="M60 8 Q74 20 88 8"
            fill="none"
            stroke="#141413"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
        </g>

        {/* Trousers / Skirt Silhouette */}
        <g transform="translate(36, 146)">
          <path
            d="M24 0 L104 0 L110 104 L74 104 L64 38 L54 104 L18 104 Z"
            fill={bottomColor}
            stroke="#141413"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line
            x1="24"
            y1="10"
            x2="104"
            y2="10"
            stroke="#141413"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
        </g>

        {/* Bag / Accessory */}
        <g transform="translate(178, 42)">
          <path
            d="M24 24 C24 6 52 6 52 24"
            fill="none"
            stroke="#141413"
            strokeOpacity="0.32"
            strokeWidth="2"
          />
          <rect
            x="10"
            y="24"
            width="56"
            height="62"
            rx="6"
            fill={bagColor}
            stroke="#141413"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <line
            x1="10"
            y1="38"
            x2="66"
            y2="38"
            stroke="#141413"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
        </g>

        {/* Footwear Pair */}
        <g transform="translate(172, 168)">
          <rect
            x="10"
            y="14"
            width="28"
            height="58"
            rx="13"
            fill={shoeColor}
            stroke="#141413"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <rect
            x="46"
            y="22"
            width="28"
            height="58"
            rx="13"
            fill={shoeColor}
            stroke="#141413"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
          <line
            x1="14"
            y1="32"
            x2="34"
            y2="32"
            stroke="#141413"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />
          <line
            x1="50"
            y1="40"
            x2="70"
            y2="40"
            stroke="#141413"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />
        </g>
      </svg>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E0D9] text-[11px] text-[#5C5B57]">
        <span className="truncate">
          {outfit.items.map((i) => i.colorName).slice(0, 3).join(' · ')}
        </span>
      </div>
    </div>
  );
}
