import React from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Deterministic hash from string
 */
function hashString(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// Skin palettes
const SKIN_TONES = [
  '#f8d5c2', // fair
  '#f1c27d', // light medium
  '#e0ac69', // golden medium
  '#c68642', // tan
  '#8d5524', // deep bronze
  '#5c3818', // rich dark
];

// Hair colors
const HAIR_COLORS = [
  '#1a1a1a', // black
  '#4a2e18', // brown
  '#c67d32', // chestnut
  '#e6b85c', // blonde
  '#b33927', // auburn
  '#06b6d4', // neon cyan
  '#ec4899', // neon pink
  '#8b5cf6', // purple
];

// Shirt / Hoodie colors
const CLOTHING_COLORS = [
  '#2563eb', // blue
  '#7c3aed', // purple
  '#10b981', // green
  '#f59e0b', // amber
  '#f43f5e', // rose
  '#06b6d4', // cyan
  '#ea580c', // orange
  '#374151', // slate
];

/**
 * Avatar Component
 * Procedurally generates an illustrated SVG avatar based on user's name or custom options.
 * No external images or real photos.
 * 
 * @param {Object} props
 * @param {string} [props.name="Anonymous"] - Seed for deterministic generation
 * @param {string} [props.skin] - Skin color override
 * @param {string} [props.hair] - Hair color override
 * @param {number} [props.hairStyle] - Hair style index (0-5)
 * @param {string} [props.clothingColor] - Shirt color override
 * @param {number|string} [props.size=64] - Avatar pixel dimension
 * @param {boolean} [props.showFrame=true] - Retro pixel frame with border and shadow
 * @param {boolean} [props.sparkles=false] - Sparkle accents around frame
 * @param {string} [props.className=''] - Additional classes
 */
export default function Avatar({
  name = 'Anonymous',
  skin,
  hair,
  hairStyle,
  clothingColor,
  size = 64,
  showFrame = true,
  sparkles = false,
  className = '',
}) {
  const seed = hashString(name);

  // Derive attributes from seed if not provided
  const derivedSkin = skin || SKIN_TONES[seed % SKIN_TONES.length];
  const derivedHair = hair || HAIR_COLORS[(seed >> 3) % HAIR_COLORS.length];
  const derivedHairStyle = hairStyle !== undefined ? hairStyle : (seed >> 5) % 6;
  const derivedClothing = clothingColor || CLOTHING_COLORS[(seed >> 7) % CLOTHING_COLORS.length];
  const hasGlasses = (seed % 4) === 0;
  const hasBlush = (seed % 3) === 0;

  // Render Illustrated Avatar SVG (viewBox 0 0 100 100)
  const renderAvatarContent = () => (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full pixel-rendering"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Avatar of ${name}`}
    >
      {/* Background radial gradient */}
      <rect width="100" height="100" fill="#181a24" />
      <circle cx="50" cy="50" r="46" fill="#232738" />

      {/* Shoulders / Clothing */}
      <path
        d="M20 100 C20 78, 32 72, 50 72 C68 72, 80 78, 80 100 Z"
        fill={derivedClothing}
      />
      {/* Clothing Collar / Zipper detail */}
      <path
        d="M45 74 L50 84 L55 74"
        stroke="#000000"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line x1="50" y1="84" x2="50" y2="100" stroke="#000000" strokeWidth="2" />

      {/* Neck */}
      <rect x="43" y="62" width="14" height="14" fill={derivedSkin} />
      <rect x="43" y="62" width="14" height="14" fill="#000000" opacity="0.1" />

      {/* Head / Face */}
      <rect
        x="30"
        y="28"
        width="40"
        height="42"
        rx="14"
        fill={derivedSkin}
        stroke="#000000"
        strokeWidth="2.5"
      />

      {/* Ears */}
      <circle cx="28" cy="48" r="4" fill={derivedSkin} stroke="#000000" strokeWidth="2" />
      <circle cx="72" cy="48" r="4" fill={derivedSkin} stroke="#000000" strokeWidth="2" />

      {/* Eyes */}
      <rect x="39" y="44" width="4" height="5" rx="1.5" fill="#111827" />
      <rect x="57" y="44" width="4" height="5" rx="1.5" fill="#111827" />
      <circle cx="40" cy="45" r="1" fill="#ffffff" />
      <circle cx="58" cy="45" r="1" fill="#ffffff" />

      {/* Eyebrows */}
      <path d="M37 39 Q41 38 45 40" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
      <path d="M55 40 Q59 38 63 39" stroke="#000000" strokeWidth="2" strokeLinecap="round" />

      {/* Nose */}
      <path d="M49 48 L49 53 L52 53" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" />

      {/* Mouth */}
      <path
        d="M44 59 Q50 64 56 59"
        stroke="#000000"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Optional Blush */}
      {hasBlush && (
        <>
          <circle cx="36" cy="51" r="3" fill="#f43f5e" opacity="0.4" />
          <circle cx="64" cy="51" r="3" fill="#f43f5e" opacity="0.4" />
        </>
      )}

      {/* Optional Glasses */}
      {hasGlasses && (
        <g stroke="#000000" strokeWidth="2" fill="none">
          <rect x="36" y="41" width="11" height="9" rx="2" fill="rgba(6, 182, 212, 0.2)" />
          <rect x="53" y="41" width="11" height="9" rx="2" fill="rgba(6, 182, 212, 0.2)" />
          <line x1="47" y1="45" x2="53" y2="45" />
          <line x1="30" y1="44" x2="36" y2="44" />
          <line x1="64" y1="44" x2="70" y2="44" />
        </g>
      )}

      {/* Hair Styles */}
      {/* 0: Spiky Top */}
      {derivedHairStyle === 0 && (
        <path
          d="M28 32 L34 18 L42 24 L50 16 L58 24 L66 18 L72 32 L72 38 C68 28, 32 28, 28 38 Z"
          fill={derivedHair}
          stroke="#000000"
          strokeWidth="2"
        />
      )}

      {/* 1: Afro / Curly volume */}
      {derivedHairStyle === 1 && (
        <path
          d="M24 40 C20 28, 26 14, 42 14 C48 10, 56 10, 62 14 C78 14, 82 28, 76 42 C72 30, 28 30, 24 40 Z"
          fill={derivedHair}
          stroke="#000000"
          strokeWidth="2"
        />
      )}

      {/* 2: Side swept / Bangs */}
      {derivedHairStyle === 2 && (
        <g>
          <path
            d="M28 36 C28 22, 40 18, 52 18 C66 18, 74 24, 73 38 C70 28, 30 26, 28 36 Z"
            fill={derivedHair}
            stroke="#000000"
            strokeWidth="2"
          />
          <path
            d="M30 30 Q46 36 62 26"
            stroke={derivedHair}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M30 30 Q46 36 62 26"
            stroke="#000000"
            strokeWidth="2"
            fill="none"
          />
        </g>
      )}

      {/* 3: Bob / Shoulder Hair */}
      {derivedHairStyle === 3 && (
        <path
          d="M26 44 L24 64 C24 68, 30 68, 30 62 L32 40 C34 22, 66 22, 68 40 L70 62 C70 68, 76 68, 76 64 L74 44 C80 26, 68 18, 50 18 C32 18, 20 26, 26 44 Z"
          fill={derivedHair}
          stroke="#000000"
          strokeWidth="2"
        />
      )}

      {/* 4: Retro Cap / Beanie */}
      {derivedHairStyle === 4 && (
        <g>
          <path
            d="M26 34 C26 18, 74 18, 74 34 Z"
            fill="var(--page-accent, #f59e0b)"
            stroke="#000000"
            strokeWidth="2.5"
          />
          <rect
            x="24"
            y="32"
            width="52"
            height="6"
            rx="2"
            fill="#111827"
            stroke="#000000"
            strokeWidth="2"
          />
          {/* Beanie pom-pom */}
          <circle cx="50" cy="18" r="5" fill="#f43f5e" stroke="#000000" strokeWidth="2" />
        </g>
      )}

      {/* 5: Buzz / Clean cut */}
      {derivedHairStyle === 5 && (
        <path
          d="M29 34 C29 24, 40 22, 50 22 C60 22, 71 24, 71 34 C67 30, 33 30, 29 34 Z"
          fill={derivedHair}
          stroke="#000000"
          strokeWidth="2"
        />
      )}
    </svg>
  );

  if (!showFrame) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative inline-block select-none ${className}`}
      >
        {renderAvatarContent()}
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-block select-none group ${className}`}
    >
      {/* Retro Frame Box with thick black border and offset shadow */}
      <div className="w-full h-full p-1 bg-surface-card border-2 border-black shadow-[3px_3px_0px_#000000] relative overflow-hidden flex items-center justify-center">
        {/* Corner Pixel Accent Studs */}
        <span className="absolute top-0.5 left-0.5 w-1 h-1 bg-accent z-10" />
        <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-accent z-10" />
        <span className="absolute bottom-0.5 left-0.5 w-1 h-1 bg-accent z-10" />
        <span className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-accent z-10" />

        {/* The Avatar */}
        <div className="w-full h-full border border-black/40 overflow-hidden bg-neutral-900">
          {renderAvatarContent()}
        </div>
      </div>

      {/* Sparkles decorations */}
      {sparkles && (
        <>
          <Sparkles className="absolute -top-2 -right-2 w-4 h-4 text-accent animate-pulse drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]" />
          <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-accent rotate-45 border border-black" />
        </>
      )}
    </div>
  );
}
