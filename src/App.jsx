import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  RotateCw,
  ArrowRight,
  Check,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const SPRING_SPATIAL = { type: 'spring', stiffness: 220, damping: 28, mass: 0.9 };
const SPRING_ACCORDION = { type: 'spring', stiffness: 280, damping: 26, mass: 0.8 };
const SPRING_PAIR = { type: 'spring', stiffness: 180, damping: 22, mass: 1.0 };

function wrapDelta(index, center, total) {
  let d = index - center;
  while (d > total / 2) d -= total;
  while (d < -total / 2) d += total;
  return d;
}

/* ============================================================================
 * CATALOG DATA
 * ========================================================================== */
const EDITORIAL_LOOKS = [
  {
    id: 'studio-day',
    breadcrumbTitle: 'Studio Day',
    subtitle: 'Layered Gabardine & Fleece',
    outfit: {
      outerType: 'trench',
      outerColor: '#B89173',
      outerShade: '#9F7A5E',
      innerColor: '#2A2A2A',
      trouserColor: '#363A42',
      shoeUpper: '#EBE7DE',
      shoeSole: '#C83E2B',
      belt: true,
    },
    items: [
      { id: 'look-trench', name: 'Oversized Belted Trench Coat', price: 340, size: 'M', kind: 'garment', gType: 'trench', color: '#B89173', shade: '#9F7A5E' },
      { id: 'look-hoodie', name: 'Heavyweight Brushed Hoodie', price: 150, size: 'M', kind: 'garment', gType: 'hoodie', color: '#2F3136', shade: '#222428' },
      { id: 'look-orbit', name: 'ORBIT 05 Crimson/Bone', price: 190, size: 'EU 42', kind: 'shoe', upper: '#EBE7DE', panel: '#D8D2C5', sole: '#C83E2B', accent: '#C83E2B' },
    ],
  },
  {
    id: 'gallery-walk',
    breadcrumbTitle: 'Gallery Walk',
    subtitle: 'Architectural Tailoring',
    outfit: {
      outerType: 'blazer',
      outerColor: '#69727D',
      outerShade: '#545C66',
      innerColor: '#EAE6DC',
      trouserColor: '#E5E1D8',
      shoeUpper: '#4F372C',
      shoeSole: '#E8E2D5',
      belt: false,
    },
    items: [
      { id: 'look-blazer', name: 'Architectural Tailored Blazer', price: 320, size: 'M', kind: 'garment', gType: 'blazer', color: '#69727D', shade: '#545C66' },
      { id: 'look-crew', name: 'Dropped-Shoulder Crewneck', price: 135, size: 'M', kind: 'garment', gType: 'crewneck', color: '#EAE6DC', shade: '#D6D1C5' },
      { id: 'look-monolith', name: 'MONOLITH LOW Espresso', price: 240, size: 'EU 41', kind: 'shoe', upper: '#4F372C', panel: '#3D2A21', sole: '#EAE4D7', accent: '#4A3228' },
    ],
  },
  {
    id: 'atelier-core',
    breadcrumbTitle: 'Atelier Core',
    subtitle: 'Raw Canvas Utility',
    outfit: {
      outerType: 'chore',
      outerColor: '#DDD5C5',
      outerShade: '#C7BDA9',
      innerColor: '#F5F4F0',
      trouserColor: '#3B2D26',
      shoeUpper: '#C7B89E',
      shoeSole: '#4A634F',
      belt: false,
    },
    items: [
      { id: 'look-chore', name: 'Relaxed Chore Work Jacket', price: 245, size: 'L', kind: 'garment', gType: 'chore', color: '#DDD5C5', shade: '#C7BDA9' },
      { id: 'look-trouser-e', name: 'Tailored Espresso Wool Trousers', price: 180, size: 'L', kind: 'garment', gType: 'overshirt', color: '#3B2D26', shade: '#2C211B' },
      { id: 'look-stride', name: 'STRIDE X Sage/Sand', price: 185, size: 'EU 43', kind: 'shoe', upper: '#C7B89E', panel: '#526B57', sole: '#EAE4D7', accent: '#3F5E48' },
    ],
  },
  {
    id: 'monolith-noir',
    breadcrumbTitle: 'Monolith Noir',
    subtitle: 'Matte Technical Outerwear',
    outfit: {
      outerType: 'bomber',
      outerColor: '#232426',
      outerShade: '#17181A',
      innerColor: '#EAE6DC',
      trouserColor: '#313338',
      shoeUpper: '#1E1F22',
      shoeSole: '#E8E2D5',
      belt: false,
    },
    items: [
      { id: 'look-bomber', name: 'Cropped Technical Bomber', price: 280, size: 'M', kind: 'garment', gType: 'bomber', color: '#232426', shade: '#17181A' },
      { id: 'look-trouser-c', name: 'Charcoal Pleated Wool Trousers', price: 185, size: 'M', kind: 'garment', gType: 'hoodie', color: '#313338', shade: '#232529' },
      { id: 'look-apex', name: 'APEX 12 RETRO Obsidian', price: 225, size: 'EU 42', kind: 'shoe', upper: '#1E1F22', panel: '#2D2E32', sole: '#EAE4D7', accent: '#9E7B34' },
    ],
  },
  {
    id: 'botanical-knit',
    breadcrumbTitle: 'Botanical Knit',
    subtitle: 'Extra-Fine Merino Rib',
    outfit: {
      outerType: 'polo',
      outerColor: '#5C705E',
      outerShade: '#495B4B',
      innerColor: '#5C705E',
      trouserColor: '#CBBCA6',
      shoeUpper: '#F2F3F5',
      shoeSole: '#1D4ED8',
      belt: false,
    },
    items: [
      { id: 'look-polo', name: 'Ribbed Merino Knit Polo', price: 165, size: 'L', kind: 'garment', gType: 'polo', color: '#5C705E', shade: '#495B4B' },
      { id: 'look-trouser-s', name: 'Pleated Sand Studio Trousers', price: 175, size: 'L', kind: 'garment', gType: 'trench', color: '#CBBCA6', shade: '#B6A58D' },
      { id: 'look-vortex', name: 'VORTEX 05 Cobalt/Chalk', price: 210, size: 'EU 44', kind: 'shoe', upper: '#F2F3F5', panel: '#DCE1EB', sole: '#1D4ED8', accent: '#1D4ED8' },
    ],
  },
  {
    id: 'espresso-draft',
    breadcrumbTitle: 'Espresso Draft',
    subtitle: 'Double-Faced Virgin Wool',
    outfit: {
      outerType: 'overshirt',
      outerColor: '#3C2D26',
      outerShade: '#2C201B',
      innerColor: '#EFECE5',
      trouserColor: '#666E78',
      shoeUpper: '#7B848F',
      shoeSole: '#C84B18',
      belt: false,
    },
    items: [
      { id: 'look-overshirt', name: 'Structured Virgin Wool Overshirt', price: 210, size: 'M', kind: 'garment', gType: 'overshirt', color: '#3C2D26', shade: '#2C201B' },
      { id: 'look-trouser-g', name: 'Wide-Leg Slate Wool Trousers', price: 185, size: 'M', kind: 'garment', gType: 'blazer', color: '#666E78', shade: '#535A63' },
      { id: 'look-pulse', name: 'PULSE 09 Tangerine/Slate', price: 195, size: 'EU 42', kind: 'shoe', upper: '#7B848F', panel: '#E2DFD7', sole: '#C84B18', accent: '#C84B18' },
    ],
  },
];

const RACK_GARMENTS = [
  {
    id: 'heavyweight-hoodie',
    name: 'Heavyweight Brushed Hoodie',
    colorway: 'Washed Charcoal',
    price: 150,
    currency: '€',
    materialNote: 'Crafted in heavyweight 480gsm brushed organic fleece.',
    gType: 'hoodie',
    color: '#2F3136',
    shade: '#212327',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'oversized-trench',
    name: 'Oversized Belted Trench Coat',
    colorway: 'Warm Camel',
    price: 340,
    currency: '€',
    materialNote: 'Water-repellent Italian cotton gabardine with horn buttons.',
    gType: 'trench',
    color: '#B89173',
    shade: '#9B765B',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'virgin-wool-overshirt',
    name: 'Structured Virgin Wool Overshirt',
    colorway: 'Espresso Brown',
    price: 210,
    currency: '€',
    materialNote: 'Double-faced brushed virgin wool in a relaxed boxy cut.',
    gType: 'overshirt',
    color: '#3C2D26',
    shade: '#2B201A',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'dropped-crewneck',
    name: 'Dropped-Shoulder Crewneck',
    colorway: 'Warm Bone',
    price: 135,
    currency: '€',
    materialNote: 'Heavyweight 460gsm loop-back jersey with structured ribbing.',
    gType: 'crewneck',
    color: '#E6E1D6',
    shade: '#CFC8BA',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'cropped-bomber',
    name: 'Cropped Technical Bomber',
    colorway: 'Matte Obsidian',
    price: 280,
    currency: '€',
    materialNote: 'Matte Japanese technical nylon with lightweight recycled fill.',
    gType: 'bomber',
    color: '#222427',
    shade: '#16171A',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'merino-knit-polo',
    name: 'Ribbed Merino Knit Polo',
    colorway: 'Muted Sage',
    price: 165,
    currency: '€',
    materialNote: 'Extra-fine 100% Australian merino wool in a fine rib knit.',
    gType: 'polo',
    color: '#5C705E',
    shade: '#495B4B',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'tailored-blazer',
    name: 'Architectural Tailored Blazer',
    colorway: 'Cool Slate Grey',
    price: 320,
    currency: '€',
    materialNote: 'Unstructured superfine worsted wool with clean shoulder drape.',
    gType: 'blazer',
    color: '#69727D',
    shade: '#535B66',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'chore-work-jacket',
    name: 'Relaxed Chore Work Jacket',
    colorway: 'Stone Ecru',
    price: 245,
    currency: '€',
    materialNote: 'Unbleached 14oz organic cotton canvas with tonal patch pockets.',
    gType: 'chore',
    color: '#DDD5C5',
    shade: '#C6BCA8',
    sizes: ['S', 'M', 'L', 'XL'],
  },
];

const SNEAKER_DROPS = [
  {
    id: 'orbit-05',
    name: 'ORBIT 05',
    edition: 'CRIMSON / BONE',
    price: 190,
    accentColor: '#C83E2B',
    accentInk: '#FFFFFF',
    upper: '#EDE9E0',
    panel: '#DBD4C6',
    sole: '#C83E2B',
    midsole: '#F5F2EB',
    highTop: false,
    sizes: [40, 41, 42, 43, 44, 45],
    specs: [
      'Sculpted off-white grain leather & engineered mesh',
      'Varsity crimson multi-directional rubber traction',
      'Dual-density responsive studio foam midsole',
    ],
  },
  {
    id: 'vortex-05',
    name: 'VORTEX 05',
    edition: 'COBALT / CHALK',
    price: 210,
    accentColor: '#1D4ED8',
    accentInk: '#FFFFFF',
    upper: '#F2F4F7',
    panel: '#DCE2ED',
    sole: '#1D4ED8',
    midsole: '#FFFFFF',
    highTop: false,
    sizes: [40, 41, 42, 43, 44, 45],
    specs: [
      'Chalk white technical ripstop & matte TPU cage',
      'Translucent cobalt blue high-grip court outsole',
      'Internal carbon midfoot shank for lateral lock',
    ],
  },
  {
    id: 'apex-12-retro',
    name: 'APEX 12 RETRO',
    edition: 'OBSIDIAN / GOLD',
    price: 225,
    accentColor: '#7A5B21',
    accentInk: '#FFFFFF',
    upper: '#1E1F22',
    panel: '#2D2F34',
    sole: '#E6DFD1',
    midsole: '#EFE9DC',
    accentTrim: '#C49A45',
    highTop: true,
    sizes: [40, 41, 42, 43, 44, 45],
    specs: [
      'Matte obsidian tumbled full-grain leather upper',
      'Radiating stitched mudguard & brushed gold eyelets',
      'Full-length encapsulated cushioning unit',
    ],
  },
  {
    id: 'stride-x',
    name: 'STRIDE X',
    edition: 'SAGE / SAND',
    price: 185,
    accentColor: '#3F5E48',
    accentInk: '#FFFFFF',
    upper: '#CCBFA7',
    panel: '#546C59',
    sole: '#DCD4C3',
    midsole: '#EAE3D5',
    highTop: false,
    sizes: [40, 41, 42, 43, 44, 45],
    specs: [
      'Warm desert sand suede & open-cell stone mesh',
      'Muted sage nubuck wrap & sculpted cream sole',
      'Anatomical podular outsole geometry',
    ],
  },
  {
    id: 'pulse-09',
    name: 'PULSE 09',
    edition: 'TANGERINE / SLATE',
    price: 195,
    accentColor: '#C24614',
    accentInk: '#FFFFFF',
    upper: '#7C8692',
    panel: '#E5E1D8',
    sole: '#C84B18',
    midsole: '#F2EFE9',
    highTop: false,
    sizes: [40, 41, 42, 43, 44, 45],
    specs: [
      'Layered slate grey nubuck & chalk textile panels',
      'Molded burnt tangerine external heel stabilizer',
      'Split decoupled heel-to-toe energy midsole',
    ],
  },
  {
    id: 'monolith-low',
    name: 'MONOLITH LOW',
    edition: 'ESPRESSO / CREAM',
    price: 240,
    accentColor: '#4A3228',
    accentInk: '#FFFFFF',
    upper: '#4E362B',
    panel: '#3D2920',
    sole: '#E5DEC9',
    midsole: '#EFE9D9',
    highTop: false,
    sizes: [40, 41, 42, 43, 44, 45],
    specs: [
      'Italian espresso calfskin suede with waxed laces',
      'Architectural alabaster stitched cupsole',
      'Supple vegetable-tanned leather lining',
    ],
  },
];

/* ============================================================================
 * PURE EDITORIAL SVG ARTWORK COMPONENTS (ZERO <canvas> ELEMENTS)
 * ========================================================================== */

function EditorialLookSVG({ outfit, className = '' }) {
  const { outerType, outerColor, outerShade, innerColor, trouserColor, shoeUpper, shoeSole, belt } = outfit;
  const isLongCoat = outerType === 'trench';
  const isCropped = outerType === 'bomber';
  const hemY = isLongCoat ? 318 : isCropped ? 212 : 246;

  return (
    <svg viewBox="0 0 220 430" className={className} fill="none" aria-hidden="true">
      {/* Minimalist Sculpted Editorial Head & Neck */}
      <ellipse cx="110" cy="40" rx="16" ry="20" fill="#D5D2C9" />
      <rect x="103" y="56" width="14" height="17" rx="6" fill="#C9C5BB" />

      {/* Trousers (Two Tapered Editorial Legs) */}
      <path d="M84 226 L108 226 L105 386 L82 386 Z" fill={trouserColor} />
      <path d="M112 226 L136 226 L138 386 L115 386 Z" fill={trouserColor} />
      {/* Subtle Inner Leg Seam Shadow */}
      <path d="M104 240 L103 386" stroke="rgba(0,0,0,0.12)" strokeWidth="1.5" />
      <path d="M116 240 L117 386" stroke="rgba(0,0,0,0.12)" strokeWidth="1.5" />

      {/* Shoes */}
      <g>
        <path d="M77 385 Q80 378 96 378 L106 385 L106 394 Q90 397 76 394 Z" fill={shoeUpper} />
        <path d="M75 393 L107 393 L106 399 Q91 401 75 398 Z" fill={shoeSole} />
        <path d="M114 385 L124 378 Q140 378 143 385 L144 394 Q130 397 114 394 Z" fill={shoeUpper} />
        <path d="M113 393 L145 393 L145 398 Q129 401 114 399 Z" fill={shoeSole} />
      </g>

      {/* Hands */}
      <ellipse cx="52" cy="240" rx="6.5" ry="9" fill="#D2CFC6" />
      <ellipse cx="168" cy="240" rx="6.5" ry="9" fill="#D2CFC6" />

      {/* Outer Garment Sleeves */}
      <path
        d="M78 76 L56 90 L44 234 L63 236 L77 124 Z"
        fill={outerShade}
      />
      <path
        d="M142 76 L164 90 L176 234 L157 236 L143 124 Z"
        fill={outerShade}
      />

      {/* Inner Layer Peek (Crewneck / Hoodie / Tee) */}
      <path d="M90 74 L130 74 L128 228 L92 228 Z" fill={innerColor} />

      {/* Main Garment Torso Panels */}
      {isLongCoat ? (
        <>
          <path d="M76 74 L106 74 L104 318 L66 312 Z" fill={outerColor} />
          <path d="M144 74 L114 74 L116 318 L154 312 Z" fill={outerColor} />
          {/* Trench Lapels */}
          <path d="M93 74 L107 128 L86 116 Z" fill={outerShade} />
          <path d="M127 74 L113 128 L134 116 Z" fill={outerShade} />
        </>
      ) : outerType === 'polo' ? (
        <>
          <path d="M76 74 L144 74 L140 232 L80 232 Z" fill={outerColor} />
          {/* Ribbing Lines */}
          {[88, 98, 108, 118, 128].map((x) => (
            <line key={x} x1={x} y1="86" x2={x} y2="230" stroke="rgba(0,0,0,0.08)" strokeWidth="1.2" />
          ))}
          <path d="M95 72 L110 92 L125 72" fill={outerShade} />
          <line x1="110" y1="90" x2="110" y2="122" stroke="rgba(0,0,0,0.22)" strokeWidth="2" />
        </>
      ) : (
        <>
          <path d={`M76 74 L105 74 L105 ${hemY} L72 ${hemY} Z`} fill={outerColor} />
          <path d={`M144 74 L115 74 L115 ${hemY} L148 ${hemY} Z`} fill={outerColor} />
          {/* Collar / Lapel Detail */}
          <path d="M92 74 L105 112 L86 100 Z" fill={outerShade} />
          <path d="M128 74 L115 112 L134 100 Z" fill={outerShade} />
          {outerType === 'chore' && (
            <>
              <rect x="79" y="182" width="20" height="24" rx="2" fill={outerShade} opacity="0.6" />
              <rect x="121" y="182" width="20" height="24" rx="2" fill={outerShade} opacity="0.6" />
              <rect x="121" y="114" width="18" height="20" rx="2" fill={outerShade} opacity="0.55" />
            </>
          )}
          {isCropped && (
            <rect x="72" y={hemY - 10} width="76" height="10" rx="2" fill={outerShade} />
          )}
        </>
      )}

      {/* Belted Waist Accent for Trench */}
      {belt && (
        <g>
          <rect x="70" y="178" width="80" height="10" rx="3" fill={outerShade} />
          <path d="M106 184 L96 244 L104 246 L113 186 Z" fill={outerShade} />
          <rect x="103" y="176" width="14" height="14" rx="3" fill="#8C674E" />
        </g>
      )}
    </svg>
  );
}

function HangingGarmentSVG({ gType, color, shade, view = 'front', className = '' }) {
  const isLong = gType === 'trench';
  const isShort = gType === 'bomber';
  const bodyBottom = isLong ? 276 : isShort ? 204 : 230;

  if (view === 'side') {
    return (
      <svg viewBox="0 0 90 310" className={className} fill="none" aria-hidden="true">
        {/* Metal Hook Aligned to Rail Top */}
        <path d="M45 6 L45 36" stroke="#1E1E1C" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="42" y="34" width="6" height="14" rx="2" fill="#C9A882" />
        {/* Compressed Side Garment Profile */}
        <path
          d={`M43 46 Q56 54 58 84 L62 ${bodyBottom} L34 ${bodyBottom} L36 74 Q37 52 43 46 Z`}
          fill={color}
        />
        <path
          d={`M46 56 L51 ${bodyBottom - 4} L41 ${bodyBottom - 4} L41 64 Z`}
          fill={shade}
          opacity="0.7"
        />
        {gType === 'hoodie' && (
          <path d="M48 48 Q68 50 66 78 Q56 84 48 76 Z" fill={shade} />
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 310" className={className} fill="none" aria-hidden="true">
      {/* Matte Black Metal Hook */}
      <path
        d="M113 16 C113 8 127 8 127 16 C127 21 120 22 120 29 L120 38"
        stroke="#1E1E1C"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Natural Wooden Hanger */}
      <path
        d="M120 37 L74 58 Q68 61 72 66 L168 66 Q172 61 166 58 Z"
        fill="#D2B38D"
        stroke="#B8976F"
        strokeWidth="1.2"
      />

      {/* Sleeves */}
      <path d={`M70 58 L46 78 L34 ${isLong ? 220 : 210} L57 ${isLong ? 222 : 212} L74 112 Z`} fill={shade} />
      <path d={`M170 58 L194 78 L206 ${isLong ? 220 : 210} L183 ${isLong ? 222 : 212} L166 112 Z`} fill={shade} />

      {/* Main Garment Body */}
      <path
        d={`M70 58 Q120 52 170 58 L174 ${bodyBottom} L66 ${bodyBottom} Z`}
        fill={color}
      />

      {view === 'front' ? (
        <>
          {/* Front Details */}
          {gType === 'hoodie' && (
            <>
              <path d="M92 56 Q120 76 148 56 Q142 42 120 42 Q98 42 92 56 Z" fill={shade} />
              <line x1="112" y1="68" x2="112" y2="118" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeLinecap="round" />
              <line x1="128" y1="68" x2="128" y2="118" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeLinecap="round" />
              <path d="M90 166 L150 166 L158 214 L82 214 Z" fill={shade} opacity="0.6" />
            </>
          )}
          {gType === 'trench' && (
            <>
              <line x1="120" y1="60" x2="120" y2={bodyBottom} stroke={shade} strokeWidth="2" />
              <path d="M96 56 L120 112 L84 96 Z" fill={shade} />
              <path d="M144 56 L120 112 L156 96 Z" fill={shade} />
              <rect x="67" y="160" width="106" height="12" rx="3" fill={shade} />
              <path d="M112 166 L100 228 L110 230 L121 168 Z" fill={shade} />
            </>
          )}
          {(gType === 'overshirt' || gType === 'chore') && (
            <>
              <line x1="120" y1="60" x2="120" y2={bodyBottom} stroke={shade} strokeWidth="1.8" />
              <path d="M98 56 L120 74 L142 56" fill={shade} />
              <rect x="80" y="106" width="28" height="30" rx="2" fill={shade} opacity="0.5" />
              <rect x="132" y="106" width="28" height="30" rx="2" fill={shade} opacity="0.5" />
              {gType === 'chore' && (
                <>
                  <rect x="78" y="168" width="32" height="36" rx="2" fill={shade} opacity="0.45" />
                  <rect x="130" y="168" width="32" height="36" rx="2" fill={shade} opacity="0.45" />
                </>
              )}
            </>
          )}
          {gType === 'blazer' && (
            <>
              <path d="M96 56 L120 132 L86 106 Z" fill={shade} />
              <path d="M144 56 L120 132 L154 106 Z" fill={shade} />
              <line x1="120" y1="132" x2="120" y2={bodyBottom} stroke={shade} strokeWidth="1.6" />
              <circle cx="120" cy="152" r="3" fill={shade} />
              <rect x="78" y="176" width="28" height="6" rx="1" fill={shade} />
              <rect x="134" y="176" width="28" height="6" rx="1" fill={shade} />
            </>
          )}
          {gType === 'bomber' && (
            <>
              <path d="M98 56 Q120 68 142 56" stroke={shade} strokeWidth="8" strokeLinecap="round" />
              <line x1="120" y1="62" x2="120" y2={bodyBottom} stroke="rgba(255,255,255,0.22)" strokeWidth="1.8" />
              <rect x="66" y={bodyBottom - 14} width="108" height="14" rx="2" fill={shade} />
            </>
          )}
          {gType === 'crewneck' && (
            <>
              <path d="M96 58 Q120 74 144 58" stroke={shade} strokeWidth="7" strokeLinecap="round" />
              <rect x="66" y={bodyBottom - 14} width="108" height="14" rx="2" fill={shade} />
            </>
          )}
          {gType === 'polo' && (
            <>
              {[84, 96, 108, 120, 132, 144, 156].map((x) => (
                <line key={x} x1={x} y1="64" x2={x} y2={bodyBottom - 4} stroke="rgba(0,0,0,0.1)" strokeWidth="1.4" />
              ))}
              <path d="M98 56 L120 78 L142 56" fill={shade} />
              <line x1="120" y1="76" x2="120" y2="112" stroke={shade} strokeWidth="2.4" />
            </>
          )}
        </>
      ) : (
        <>
          {/* Back Inspection Details (180-Degree Flip View) */}
          <path d="M72 96 Q120 90 168 96" stroke={shade} strokeWidth="1.6" opacity="0.65" />
          <line x1="120" y1="94" x2="120" y2={bodyBottom - 8} stroke={shade} strokeWidth="1.2" opacity="0.45" />
          {gType === 'hoodie' && (
            <path d="M90 56 Q120 112 150 56 Q136 42 120 42 Q104 42 90 56 Z" fill={shade} />
          )}
          {gType === 'trench' && (
            <>
              <path d="M70 62 L170 62 L162 128 Q120 134 78 128 Z" fill={shade} opacity="0.55" />
              <rect x="67" y="160" width="106" height="11" rx="2" fill={shade} />
              <line x1="120" y1="210" x2="120" y2={bodyBottom} stroke="rgba(0,0,0,0.28)" strokeWidth="2" />
            </>
          )}
          {gType === 'blazer' && (
            <line x1="120" y1="184" x2="120" y2={bodyBottom} stroke="rgba(0,0,0,0.25)" strokeWidth="2" />
          )}
          {gType === 'polo' &&
            [84, 96, 108, 120, 132, 144, 156].map((x) => (
              <line key={x} x1={x} y1="64" x2={x} y2={bodyBottom - 4} stroke="rgba(0,0,0,0.1)" strokeWidth="1.4" />
            ))}
          {/* Subtle Studio Neck Label Mark */}
          <rect x="110" y="64" width="20" height="5" rx="1" fill="rgba(255,255,255,0.25)" />
        </>
      )}
    </svg>
  );
}

function EditorialSneakerSVG({ upper, panel, sole, midsole = '#F3EFE6', accentTrim, highTop = false, className = '' }) {
  return (
    <svg viewBox="0 0 360 200" className={className} fill="none" aria-hidden="true">
      {/* Main Sculpted Upper */}
      <path
        d={
          highTop
            ? 'M36 144 C34 126 56 116 96 108 L178 64 L224 38 C236 32 252 40 264 56 L296 76 C312 86 318 112 316 144 Z'
            : 'M30 144 C28 126 56 114 102 106 L176 74 L216 58 C230 56 244 76 268 78 C288 80 302 68 312 76 C322 92 324 120 320 144 Z'
        }
        fill={upper}
      />

      {/* Architectural Side Overlay Panel */}
      <path
        d={
          highTop
            ? 'M82 142 C110 116 184 96 298 114 L314 142 Z'
            : 'M74 142 C104 114 166 94 236 104 C266 108 292 98 314 112 L318 142 Z'
        }
        fill={panel}
      />

      {/* Dynamic Accent Wave / Heel Stabilizer */}
      <path
        d="M242 126 Q284 108 318 118 L320 142 L248 142 Z"
        fill={accentTrim || sole}
        opacity="0.88"
      />

      {/* Laces & Eyelets */}
      {[0, 1, 2, 3].map((i) => (
        <line
          key={i}
          x1={116 + i * 18}
          y1={104 - i * 8}
          x2={132 + i * 18}
          y2={114 - i * 8}
          stroke={accentTrim || 'rgba(20,20,19,0.42)'}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}

      {/* Sculpted Midsole */}
      <path
        d="M26 144 L322 140 C328 152 324 164 312 168 L44 168 C28 166 22 156 26 144 Z"
        fill={midsole}
        stroke="rgba(20,20,19,0.08)"
        strokeWidth="1.5"
      />

      {/* Traction Outsole */}
      <path
        d="M32 164 Q112 174 190 166 Q260 174 316 164 L312 174 Q256 184 190 176 Q112 184 38 174 Z"
        fill={sole}
      />
    </svg>
  );
}

function CartThumbnail({ item }) {
  if (item.kind === 'shoe') {
    return (
      <EditorialSneakerSVG
        upper={item.upper || '#EDE9E0'}
        panel={item.panel || '#D8D2C5'}
        sole={item.sole || '#141413'}
        midsole={item.midsole || '#F3EFE6'}
        accentTrim={item.accentTrim}
        highTop={item.highTop}
        className="w-14 h-10"
      />
    );
  }
  return (
    <HangingGarmentSVG
      gType={item.gType || 'hoodie'}
      color={item.color || '#2F3136'}
      shade={item.shade || '#1E2024'}
      view="front"
      className="h-14 w-12"
    />
  );
}

/* ============================================================================
 * ROOT APPLICATION
 * ========================================================================== */
export default function App() {
  const [activeTab, setActiveTab] = useState('looks');
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('obsessed-studio-svg-cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 820,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('obsessed-studio-svg-cart', JSON.stringify(cart));
    } catch {
      // ignore storage restrictions
    }
  }, [cart]);

  const addToCart = (newItems) => {
    const list = Array.isArray(newItems) ? newItems : [newItems];
    setCart((prev) => {
      const next = [...prev];
      list.forEach((item) => {
        const key = `${item.id}::${item.size || 'OS'}`;
        const idx = next.findIndex((x) => `${x.id}::${x.size || 'OS'}` === key);
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + (item.qty || 1) };
        } else {
          next.push({ ...item, qty: item.qty || 1 });
        }
      });
      return next;
    });
    setCheckedOut(false);
  };

  const updateQty = (id, size, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (id, size) => {
    setCart((prev) => prev.filter((item) => !(item.id === id && item.size === size)));
  };

  const totalCount = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.qty, 0), [cart]);

  return (
    <LayoutGroup>
      <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#F5F4F0] text-[#141413] select-none">
        {/* Whisper-Quiet Top Navigation Chrome (Clean: Brand + Nav Pill + Cart Only) */}
        <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 sm:px-8 h-16 bg-[#F5F4F0]/85 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setActiveTab('looks')}
            className="font-display text-xs sm:text-sm font-bold tracking-[0.22em] text-[#141413] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] rounded"
          >
            OBSESSED
          </button>

          <nav
            aria-label="Primary experiences"
            className="flex items-center gap-0.5 sm:gap-1 rounded-full border border-black/10 bg-white/80 p-1 shadow-[0_2px_12px_rgba(20,20,19,0.04)]"
          >
            {[
              { id: 'looks', label: 'Try the Look' },
              { id: 'rack', label: 'Collection' },
              { id: 'footwear', label: 'Footwear' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141413] ${
                    active ? 'text-[#F5F4F0]' : 'text-[#686660] hover:text-[#141413]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={SPRING_SPATIAL}
                      className="absolute inset-0 rounded-full bg-[#141413]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag, ${totalCount} items`}
            className="flex items-center gap-1.5 rounded-full border border-black/12 bg-white/85 px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#141413]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums">({totalCount})</span>
          </button>
        </header>

        {/* Active Spatial Experience */}
        <main className="h-full w-full pt-16">
          <AnimatePresence mode="wait">
            {activeTab === 'looks' && (
              <motion.div
                key="looks"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="h-full w-full"
              >
                <LookbookOrbitStage viewport={viewport} onAddToCart={addToCart} />
              </motion.div>
            )}
            {activeTab === 'rack' && (
              <motion.div
                key="rack"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="h-full w-full"
              >
                <HangingRailStage
                  viewport={viewport}
                  onAddToCart={(item) => {
                    addToCart(item);
                    setCartOpen(true);
                  }}
                />
              </motion.div>
            )}
            {activeTab === 'footwear' && (
              <motion.div
                key="footwear"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="h-full w-full"
              >
                <FootwearArcStage viewport={viewport} onAddToCart={addToCart} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Persistent Slide-Over Cart Drawer */}
        <AnimatePresence>
          {cartOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setCartOpen(false)}
                className="fixed inset-0 z-50 bg-[#141413]/25 backdrop-blur-[2px]"
              />
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Shopping Bag"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={SPRING_SPATIAL}
                className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-[400px] flex-col bg-white shadow-2xl border-l border-black/10"
              >
                <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
                  <div>
                    <h2 className="font-display text-base font-semibold tracking-tight">Your Bag</h2>
                    <p className="text-xs text-[#686660] tabular-nums">
                      {totalCount} item{totalCount === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    aria-label="Close bag"
                    className="rounded-full p-2 text-[#686660] hover:bg-[#F5F4F0] hover:text-[#141413] transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                  {cart.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center py-12">
                      <ShoppingBag className="h-8 w-8 text-[#9E9B93] mb-3" />
                      <p className="text-sm font-medium text-[#141413]">Your bag is empty</p>
                      <p className="mt-1 text-xs text-[#686660] max-w-[220px]">
                        Explore the 360° lookbook orbit, hanging rail, or rainbow footwear arch.
                      </p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={`${item.id}-${item.size}`}
                        className="flex gap-4 border-b border-black/8 pb-4"
                      >
                        <div className="h-20 w-16 shrink-0 rounded-lg bg-[#F5F4F0] p-1.5 flex items-center justify-center">
                          <CartThumbnail item={item} />
                        </div>
                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#141413] truncate">{item.name}</p>
                              <p className="text-[11px] text-[#686660] mt-0.5">Size: {item.size}</p>
                            </div>
                            <p className="text-xs font-semibold tabular-nums shrink-0">
                              {item.currency || '$'}{(item.price * item.qty).toFixed(0)}
                            </p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <div className="inline-flex items-center rounded-full border border-black/12">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => updateQty(item.id, item.size, -1)}
                                className="px-2.5 py-1 text-[#686660] hover:text-[#141413]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-1.5 text-xs font-medium tabular-nums">{item.qty}</span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => updateQty(item.id, item.size, 1)}
                                className="px-2.5 py-1 text-[#686660] hover:text-[#141413]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => removeItem(item.id, item.size)}
                              className="text-[#9E9B93] hover:text-[#C83E2B] transition-colors p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="border-t border-black/10 px-6 py-5 bg-[#FAF9F6]">
                    <div className="flex items-center justify-between text-sm mb-4">
                      <span className="text-[#686660]">Subtotal</span>
                      <span className="font-display font-bold text-base tabular-nums">${subtotal.toFixed(2)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckedOut(true)}
                      className="w-full rounded-full bg-[#141413] py-3.5 text-xs font-semibold tracking-wide text-white hover:bg-[#2a2a28] transition-colors flex items-center justify-center gap-2"
                    >
                      {checkedOut ? (
                        <>
                          <Check className="h-4 w-4" />
                          Order Reserved — Studio Dispatch
                        </>
                      ) : (
                        'Checkout'
                      )}
                    </button>
                  </div>
                )}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}

/* ============================================================================
 * EXPERIENCE 1 — TRY THE LOOK (3D CIRCULAR 360° DRAG-TO-ORBIT WHEEL)
 * ========================================================================== */
function LookbookOrbitStage({ viewport, onAddToCart }) {
  const count = EDITORIAL_LOOKS.length;
  const [orbit, setOrbit] = useState(0);
  const [velocityBlur, setVelocityBlur] = useState(0);
  const [focusedId, setFocusedId] = useState(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [ctaState, setCtaState] = useState('idle');

  const dragRef = useRef({ active: false, startX: 0, startOrbit: 0, lastX: 0, lastT: 0, moved: false });
  const isMobile = viewport.w < 768;

  const activeIdx = ((Math.round(orbit) % count) + count) % count;
  const activeLook = EDITORIAL_LOOKS[activeIdx];
  const outfitTotal = activeLook.items.reduce((s, i) => s + i.price, 0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && focusedId) setFocusedId(null);
      if (focusedId) return;
      if (e.key === 'ArrowRight') setOrbit((o) => Math.round(o) + 1);
      if (e.key === 'ArrowLeft') setOrbit((o) => Math.round(o) - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedId]);

  const handleWheel = (e) => {
    if (focusedId) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    setOrbit((o) => o + delta * 0.0024);
    const blur = Math.min(2.6, Math.max(0, (Math.abs(delta) - 18) * 0.035));
    setVelocityBlur(blur);
    clearTimeout(dragRef.current.blurTimer);
    dragRef.current.blurTimer = setTimeout(() => setVelocityBlur(0), 120);
  };

  const onPointerDown = (e) => {
    if (focusedId) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startOrbit: orbit,
      lastX: e.clientX,
      lastT: performance.now(),
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || focusedId) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    const sensitivity = isMobile ? 160 : 230;
    setOrbit(dragRef.current.startOrbit - dx / sensitivity);

    const now = performance.now();
    const dt = Math.max(8, now - dragRef.current.lastT);
    const speed = Math.abs(e.clientX - dragRef.current.lastX) / (dt / 1000);
    setVelocityBlur(speed > 420 ? Math.min(2.8, ((speed - 420) / 1800) * 2.8) : 0);
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastT = now;
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setVelocityBlur(0);
    setOrbit((o) => Math.round(o));
  };

  const handleAddOutfit = () => {
    if (ctaState !== 'idle') return;
    setCtaState('loading');
    setTimeout(() => {
      onAddToCart(activeLook.items.map((it) => ({ ...it, currency: '$' })));
      setCtaState('confirmed');
      setTimeout(() => setCtaState('idle'), 1400);
    }, 360);
  };

  const radiusX = isMobile ? Math.min(viewport.w * 0.42, 180) : Math.min(viewport.w * 0.28, 340);

  return (
    <div
      className="relative h-full w-full overflow-hidden flex flex-col md:flex-row"
      onWheel={handleWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      style={{ touchAction: 'pan-y' }}
    >
      {/* Editorial Headline / Breadcrumb */}
      <div className="pointer-events-none absolute left-5 sm:left-10 top-5 sm:top-8 z-30">
        <AnimatePresence mode="wait">
          {!focusedId ? (
            <motion.div
              key="headline"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#141413]">
                Try the Look.
              </h1>
              <p className="mt-1 text-xs text-[#686660]">
                Drag 360° to orbit · Tap front look to isolate
              </p>
            </motion.div>
          ) : (
            <motion.button
              key="breadcrumb"
              type="button"
              onClick={() => setFocusedId(null)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="pointer-events-auto flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#686660] hover:text-[#141413] transition-colors"
            >
              <span>← Try the Look</span>
              <span>/</span>
              <span className="text-[#141413] font-semibold">{activeLook.breadcrumbTitle}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Focus Close Button */}
      {focusedId && (
        <button
          type="button"
          onClick={() => setFocusedId(null)}
          aria-label="Exit focus mode"
          className="absolute right-5 md:right-[340px] top-6 z-30 rounded-full border border-black/12 bg-white/85 p-2 text-[#141413] hover:bg-[#141413] hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* 3D Circular Orbit Stage */}
      <div
        className="relative flex-1 h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
        onClick={(e) => {
          if (focusedId && e.target === e.currentTarget) setFocusedId(null);
        }}
      >
        {/* Subtle Orbital Floor Ellipse */}
        <motion.div
          animate={{ opacity: focusedId ? 0.12 : 0.45, scale: focusedId ? 0.85 : 1 }}
          transition={SPRING_SPATIAL}
          className="pointer-events-none absolute bottom-[14%] md:bottom-[10%] rounded-full border border-black/10"
          style={{
            width: radiusX * 2.15,
            height: isMobile ? 54 : 84,
            background: 'radial-gradient(ellipse at center, rgba(20,20,19,0.04) 0%, transparent 72%)',
          }}
        />

        {/* Orbiting Editorial Figures */}
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{
            filter: velocityBlur > 0.15 ? `blur(${velocityBlur.toFixed(2)}px)` : 'none',
            transition: 'filter 120ms ease-out',
          }}
        >
          {EDITORIAL_LOOKS.map((look, idx) => {
            const delta = wrapDelta(idx, orbit, count);
            const theta = (delta / count) * Math.PI * 2;
            const depth = Math.cos(theta);
            const sinX = Math.sin(theta);

            const isCenter = idx === activeIdx;
            const isFocused = focusedId === look.id;
            const isHiddenPeer = Boolean(focusedId) && !isFocused;

            const x = isFocused ? 0 : sinX * radiusX;
            const y = isFocused
              ? isMobile ? -22 : 8
              : (1 - depth) * (isMobile ? -22 : -32) + (isMobile ? -14 : 18);
            const scale = isFocused
              ? 1.08
              : 0.62 + ((depth + 1) / 2) * 0.4;
            const opacity = isHiddenPeer
              ? 0
              : isFocused
              ? 1
              : Math.max(0.24, 0.3 + ((depth + 1) / 2) * 0.7);
            const zIndex = isFocused ? 35 : Math.round(20 + depth * 12);

            return (
              <motion.div
                key={look.id}
                animate={{
                  x: isHiddenPeer ? x + (sinX >= 0 ? 32 : -32) : x,
                  y,
                  scale,
                  opacity,
                }}
                transition={SPRING_SPATIAL}
                style={{ zIndex }}
                onClick={() => {
                  if (dragRef.current.moved) return;
                  if (isCenter) {
                    setFocusedId((curr) => (curr === look.id ? null : look.id));
                  } else {
                    setOrbit((o) => Math.round(o + delta));
                  }
                }}
                className={`absolute flex flex-col items-center ${
                  isHiddenPeer ? 'pointer-events-none' : 'cursor-pointer'
                }`}
              >
                <EditorialLookSVG
                  outfit={look.outfit}
                  className="h-[48vh] sm:h-[60vh] md:h-[68vh] w-auto"
                />
                <div className="studio-shadow -mt-2 h-4 w-28 sm:w-36 rounded-full pointer-events-none" />
                {isCenter && !focusedId && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#686660]">
                    <span className="font-medium text-[#141413]">{look.breadcrumbTitle}</span>
                    <span>·</span>
                    <span className="underline underline-offset-4">Inspect</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Orbital Dots */}
        {!focusedId && (
          <div className="absolute bottom-[98px] md:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
            {EDITORIAL_LOOKS.map((look, i) => (
              <button
                key={look.id}
                type="button"
                aria-label={`Jump to ${look.breadcrumbTitle}`}
                onClick={() => {
                  const d = wrapDelta(i, orbit, count);
                  setOrbit((o) => Math.round(o + d));
                }}
                className={`h-1.5 rounded-full transition-all ${
                  i === activeIdx ? 'w-6 bg-[#141413]' : 'w-1.5 bg-black/20 hover:bg-black/40'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Synchronized "In the Look" Floating Side Panel (Desktop) */}
      <aside className="hidden md:flex w-[320px] shrink-0 flex-col justify-between border-l border-black/8 bg-[#F5F4F0]/90 px-6 py-8 z-30">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#686660]">
            In the Look
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight">
            {activeLook.breadcrumbTitle}
          </h2>
          <p className="text-xs text-[#686660]">{activeLook.subtitle}</p>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLook.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="mt-6 space-y-3"
            >
              {activeLook.items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  className="flex items-center gap-3 rounded-xl bg-white/75 p-2.5 border border-black/6"
                >
                  <div className="h-14 w-12 shrink-0 rounded-lg bg-[#F5F4F0] p-1 flex items-center justify-center">
                    <CartThumbnail item={item} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#141413] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#686660] mt-0.5 tabular-nums">
                      ${item.price}.00 · Size {item.size}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleAddOutfit}
            className="w-full rounded-full bg-[#141413] py-3.5 text-xs font-semibold tracking-wide text-white hover:bg-[#2a2a28] transition-colors flex items-center justify-center gap-2 tabular-nums"
          >
            {ctaState === 'loading' && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {ctaState === 'confirmed' && (
              <>
                <Check className="h-4 w-4" />
                Added Outfit to Bag
              </>
            )}
            {ctaState === 'idle' && `Add Outfit to Bag — $${outfitTotal}`}
          </button>

          <div className="flex items-center justify-between text-[11px] text-[#686660] px-1">
            <button
              type="button"
              onClick={() => setOrbit((o) => Math.round(o) - 1)}
              className="inline-flex items-center gap-1 hover:text-[#141413] transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Orbit Left
            </button>
            <button
              type="button"
              onClick={() => setOrbit((o) => Math.round(o) + 1)}
              className="inline-flex items-center gap-1 hover:text-[#141413] transition-colors"
            >
              Orbit Right <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Collapsible Bottom Sheet */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-black/10 px-4 pt-2.5 pb-4">
        <button
          type="button"
          onClick={() => setMobileSheetOpen((v) => !v)}
          className="w-full flex items-center justify-between text-xs pb-2.5"
        >
          <span className="flex items-center gap-2">
            <span className="uppercase tracking-[0.14em] text-[10px] text-[#686660]">In the Look</span>
            <span className="font-semibold text-[#141413]">{activeLook.breadcrumbTitle}</span>
          </span>
          {mobileSheetOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>

        <AnimatePresence>
          {mobileSheetOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden space-y-2 pb-3"
            >
              {activeLook.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-lg bg-white p-2 border border-black/6">
                  <div className="h-10 w-10 flex items-center justify-center bg-[#F5F4F0] rounded p-0.5">
                    <CartThumbnail item={item} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{item.name}</p>
                    <p className="text-[11px] text-[#686660] tabular-nums">${item.price}.00</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={handleAddOutfit}
          className="w-full rounded-full bg-[#141413] py-3 text-xs font-semibold text-white flex items-center justify-center gap-2 tabular-nums"
        >
          {ctaState === 'loading' && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          )}
          {ctaState === 'confirmed' && (
            <>
              <Check className="h-4 w-4" />
              Added Outfit to Bag
            </>
          )}
          {ctaState === 'idle' && `Add Outfit to Bag — $${outfitTotal}`}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * EXPERIENCE 2 — COLLECTION (PHYSICAL HANGING RAIL + 180° FLIP)
 * ========================================================================== */
function HangingRailStage({ viewport, onAddToCart }) {
  const [activeIdx, setActiveIdx] = useState(2);
  const [inspectedId, setInspectedId] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [selectedSize, setSelectedSize] = useState('M');
  const [sizeError, setSizeError] = useState(false);
  const [ctaState, setCtaState] = useState('idle');

  const isMobile = viewport.w < 768;
  const activeGarment = RACK_GARMENTS[activeIdx];
  const inspectedGarment = RACK_GARMENTS.find((g) => g.id === inspectedId) || null;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && inspectedId) {
        setInspectedId(null);
        setFlipped(false);
      }
      if (inspectedId) return;
      if (e.key === 'ArrowRight') setActiveIdx((i) => Math.min(RACK_GARMENTS.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setActiveIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectedId]);

  const handleRailScrub = (clientX, rect) => {
    if (inspectedId) return;
    const ratio = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    const idx = Math.floor(ratio * RACK_GARMENTS.length);
    setActiveIdx(idx);
  };

  const handleAddGarment = () => {
    if (!inspectedGarment || ctaState !== 'idle') return;
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    setCtaState('loading');
    setTimeout(() => {
      setCtaState('confirmed');
      setTimeout(() => {
        const added = {
          id: inspectedGarment.id,
          name: inspectedGarment.name,
          price: inspectedGarment.price,
          currency: inspectedGarment.currency,
          size: selectedSize,
          kind: 'garment',
          gType: inspectedGarment.gType,
          color: inspectedGarment.color,
          shade: inspectedGarment.shade,
        };
        setInspectedId(null);
        setFlipped(false);
        setCtaState('idle');
        onAddToCart(added);
      }, 400);
    }, 320);
  };

  const compressedStep = isMobile ? 36 : Math.min(62, (viewport.w * 0.56) / RACK_GARMENTS.length);
  const openGap = isMobile ? 76 : 138;

  return (
    <div className="relative h-full w-full overflow-hidden flex flex-col">
      {/* Faint Breadcrumb */}
      <div className="pt-4 sm:pt-6 text-center z-20">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#686660]">
          {inspectedGarment
            ? `NEW COLLECTION / ${inspectedGarment.name.toUpperCase()}`
            : 'NEW COLLECTION / AUTUMN-WINTER'}
        </p>
      </div>

      {/* Hanging Rail Stage */}
      <div
        className="relative flex-1 w-full flex items-center justify-center"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' || e.buttons === 1) {
            handleRailScrub(e.clientX, e.currentTarget.getBoundingClientRect());
          }
        }}
      >
        {/* Horizontal Metallic Hanging Rod with Wall Mounts */}
        <motion.div
          animate={{ opacity: inspectedGarment ? 0 : 1, y: inspectedGarment ? -18 : 0 }}
          transition={SPRING_SPATIAL}
          className="pointer-events-none absolute inset-x-4 sm:inset-x-10 top-[14%] sm:top-[15%] z-10 flex items-center"
        >
          <span className="h-4 w-2.5 rounded-sm bg-[#232321] shadow-sm" />
          <div
            className="h-[3.5px] flex-1 rounded-full"
            style={{
              background:
                'linear-gradient(180deg, rgba(65,65,62,0.88) 0%, rgba(175,172,165,0.96) 45%, rgba(20,20,19,0.78) 100%)',
              boxShadow: '0 2px 6px rgba(20,20,19,0.16)',
            }}
          />
          <span className="h-4 w-2.5 rounded-sm bg-[#232321] shadow-sm" />
        </motion.div>

        {/* Garments Hooked onto the Rod */}
        {!inspectedGarment && (
          <div className="relative w-full h-full">
            {RACK_GARMENTS.map((garment, idx) => {
              const d = idx - activeIdx;
              const isActive = d === 0;
              const sign = d === 0 ? 0 : d > 0 ? 1 : -1;
              const tx = isActive ? 0 : sign * (openGap + (Math.abs(d) - 1) * compressedStep);

              return (
                <motion.button
                  key={garment.id}
                  type="button"
                  layoutId={`garment-${garment.id}`}
                  aria-label={`${garment.name}, ${garment.currency}${garment.price}`}
                  animate={{
                    x: tx,
                    scale: isActive ? 1.08 : 0.92,
                    opacity: Math.abs(d) > 4 && isMobile ? 0.25 : isActive ? 1 : 0.9,
                  }}
                  transition={SPRING_ACCORDION}
                  style={{
                    left: '50%',
                    top: isMobile ? '12.9%' : '13.9%',
                    marginLeft: isActive ? (isMobile ? -105 : -140) : (isMobile ? -34 : -42),
                    width: isActive ? (isMobile ? 210 : 280) : (isMobile ? 68 : 84),
                    zIndex: isActive ? 30 : 20 - Math.abs(d),
                    transformOrigin: 'top center',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isActive) {
                      setInspectedId(garment.id);
                      setFlipped(false);
                      setSizeError(false);
                    } else {
                      setActiveIdx(idx);
                    }
                  }}
                  className="absolute flex flex-col items-center focus:outline-none cursor-pointer"
                >
                  <HangingGarmentSVG
                    gType={garment.gType}
                    color={garment.color}
                    shade={garment.shade}
                    view={isActive ? 'front' : 'side'}
                    className="h-[46vh] sm:h-[56vh] w-auto drop-shadow-[0_14px_18px_rgba(20,20,19,0.08)]"
                  />
                </motion.button>
              );
            })}
          </div>
        )}

        {/* Shared-Element Detail Inspection + 180-Degree Flip */}
        <AnimatePresence>
          {inspectedGarment && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-30 mx-auto flex h-full w-full max-w-5xl flex-col md:flex-row items-center justify-center gap-6 md:gap-12 px-6 pb-8"
            >
              <button
                type="button"
                onClick={() => {
                  setInspectedId(null);
                  setFlipped(false);
                }}
                aria-label="Back to hanging rail"
                className="absolute left-5 top-2 flex items-center gap-1.5 rounded-full border border-black/12 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors"
              >
                ← Rack
              </button>

              <div className="flex flex-col items-center">
                <motion.div
                  layoutId={`garment-${inspectedGarment.id}`}
                  transition={SPRING_SPATIAL}
                  onClick={() => setFlipped((f) => !f)}
                  className="flip-scene cursor-pointer"
                >
                  <div
                    className={`flip-card relative h-[38vh] sm:h-[54vh] w-[250px] sm:w-[320px] ${
                      flipped ? 'is-flipped' : ''
                    }`}
                  >
                    <div className="flip-face absolute inset-0 flex items-center justify-center">
                      <HangingGarmentSVG
                        gType={inspectedGarment.gType}
                        color={inspectedGarment.color}
                        shade={inspectedGarment.shade}
                        view="front"
                        className="h-full w-auto drop-shadow-[0_22px_28px_rgba(20,20,19,0.12)]"
                      />
                    </div>
                    <div className="flip-face flip-face-back absolute inset-0 flex items-center justify-center">
                      <HangingGarmentSVG
                        gType={inspectedGarment.gType}
                        color={inspectedGarment.color}
                        shade={inspectedGarment.shade}
                        view="back"
                        className="h-full w-auto drop-shadow-[0_22px_28px_rgba(20,20,19,0.12)]"
                      />
                    </div>
                  </div>
                </motion.div>

                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-black/12 bg-white/80 px-4 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {flipped ? 'Showing Back — Flip to Front' : 'Flip 180° (Front / Back)'}
                </button>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.28 }}
                className="w-full max-w-sm space-y-5"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#686660]">
                    {inspectedGarment.colorway}
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                    {inspectedGarment.name}
                  </h2>
                  <p className="mt-1.5 text-base font-medium tabular-nums">
                    {inspectedGarment.currency}{inspectedGarment.price}.00
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#686660]">
                    {inspectedGarment.materialNote}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#686660]">
                      Select Size
                    </span>
                    {sizeError && <span className="text-[11px] text-[#C83E2B]">Select a size</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    {inspectedGarment.sizes.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            setSelectedSize(sz);
                            setSizeError(false);
                          }}
                          className={`h-10 w-12 rounded-full border text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#141413] bg-[#141413] text-white'
                              : 'border-black/15 bg-white/70 text-[#141413] hover:border-[#141413]'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddGarment}
                  className="w-full rounded-full bg-[#141413] py-3.5 text-xs font-semibold tracking-wide text-white hover:bg-[#2a2a28] transition-colors flex items-center justify-center gap-2"
                >
                  {ctaState === 'loading' && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  )}
                  {ctaState === 'confirmed' && (
                    <>
                      <Check className="h-4 w-4" />
                      Added to cart
                    </>
                  )}
                  {ctaState === 'idle' && 'Add to cart'}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Metadata Bar */}
      {!inspectedGarment && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-6 sm:px-10 pb-6 z-20">
          <div>
            <p className="font-display text-lg font-semibold tracking-tight">{activeGarment.name}</p>
            <p className="text-xs text-[#686660] tabular-nums">
              {activeGarment.currency}{activeGarment.price}.00 · Tap active garment to inspect & flip 180°
            </p>
          </div>
          <p className="max-w-xs text-xs text-[#686660] sm:text-right">
            {activeGarment.materialNote}
          </p>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * EXPERIENCE 3 — FOOTWEAR (RAINBOW ARCH CONVEYOR + ADAPTIVE PAIR REVEAL)
 * ========================================================================== */
function FootwearArcStage({ viewport, onAddToCart }) {
  const count = SNEAKER_DROPS.length;
  const [progress, setProgress] = useState(0);
  const [detailId, setDetailId] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [angleMode, setAngleMode] = useState('profile');
  const [ctaState, setCtaState] = useState('idle');
  const [showSpecs, setShowSpecs] = useState(false);

  const dragRef = useRef({ active: false, startX: 0, startP: 0, moved: false });
  const isMobile = viewport.w < 768;

  const activeIdx = Math.max(0, Math.min(count - 1, Math.round(progress)));
  const activeShoe = SNEAKER_DROPS[activeIdx];
  const detailShoe = SNEAKER_DROPS.find((s) => s.id === detailId) || null;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && detailId) closeDetail();
      if (detailId) return;
      if (e.key === 'ArrowRight') setProgress((p) => Math.min(count - 1, Math.round(p) + 1));
      if (e.key === 'ArrowLeft') setProgress((p) => Math.max(0, Math.round(p) - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailId, count]);

  const closeDetail = () => {
    setDetailId(null);
    setSelectedSize(null);
    setCtaState('idle');
    setAngleMode('profile');
    setShowSpecs(false);
  };

  const handleWheel = (e) => {
    if (detailId) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    setProgress((p) => Math.max(0, Math.min(count - 1, p + delta * 0.0022)));
  };

  const onPointerDown = (e) => {
    if (detailId) return;
    dragRef.current = { active: true, startX: e.clientX, startP: progress, moved: false };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || detailId) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    const div = isMobile ? 165 : 260;
    setProgress(Math.max(0, Math.min(count - 1, dragRef.current.startP - dx / div)));
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setProgress((p) => Math.round(p));
  };

  const handleAddShoe = () => {
    if (!detailShoe || !selectedSize || ctaState !== 'idle') return;
    setCtaState('loading');
    setTimeout(() => {
      onAddToCart({
        id: detailShoe.id,
        name: detailShoe.name,
        price: detailShoe.price,
        currency: '$',
        size: `EU ${selectedSize}`,
        kind: 'shoe',
        upper: detailShoe.upper,
        panel: detailShoe.panel,
        sole: detailShoe.sole,
        midsole: detailShoe.midsole,
        accentTrim: detailShoe.accentTrim,
        highTop: detailShoe.highTop,
      });
      setCtaState('confirmed');
    }, 420);
  };

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#F6F5F2]"
      onWheel={handleWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      style={{ touchAction: 'pan-y' }}
    >
      {/* Oversized Clipped Studio Watermark Along Bottom Edge */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-4 sm:-bottom-8 z-0 flex justify-center overflow-hidden">
        <span className="font-display text-[21vw] sm:text-[15vw] font-extrabold leading-none tracking-[-0.04em] text-[#141413]/[0.045]">
          OBSESSED
        </span>
      </div>

      {/* Top-Left Oversized Architectural Title */}
      {!detailShoe && (
        <div className="absolute left-5 sm:left-10 top-5 sm:top-8 z-30">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeShoe.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#686660]">
                {activeShoe.edition}
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#141413]">
                {activeShoe.name}
              </h1>
              <p className="mt-1 text-base sm:text-lg font-medium text-[#686660] tabular-nums">
                ${activeShoe.price}.00
              </p>
              <button
                type="button"
                onClick={() => setDetailId(activeShoe.id)}
                className="mt-3 inline-flex items-center gap-1.5 border-b border-[#141413] pb-0.5 text-xs font-semibold text-[#141413] hover:opacity-70 transition-opacity"
              >
                View details <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Rainbow Arch Conveyor (🌈) */}
      {!detailShoe && (
        <div className="relative h-full w-full flex items-center justify-center cursor-grab active:cursor-grabbing">
          {SNEAKER_DROPS.map((shoe, idx) => {
            const offset = idx - progress;
            const stepX = isMobile ? viewport.w * 0.68 : Math.min(viewport.w * 0.34, 420);
            const archDrop = isMobile ? 92 : 128;

            const x = offset * stepX;
            const y = Math.pow(offset, 2) * archDrop + (isMobile ? 28 : 16);
            const scale = Math.max(0.56, 1.04 - Math.abs(offset) * 0.22);
            const rotate = offset * 11;
            const opacity = Math.max(0, 1 - Math.abs(offset) * 0.38);
            const zIndex = Math.round(50 - Math.abs(offset) * 10);

            return (
              <motion.div
                key={shoe.id}
                layoutId={`shoe-${shoe.id}`}
                animate={{ x, y, scale, rotate, opacity }}
                transition={SPRING_SPATIAL}
                style={{ zIndex }}
                onClick={() => {
                  if (dragRef.current.moved) return;
                  if (idx === activeIdx) setDetailId(shoe.id);
                  else setProgress(idx);
                }}
                className="absolute flex flex-col items-center cursor-pointer"
              >
                <EditorialSneakerSVG
                  upper={shoe.upper}
                  panel={shoe.panel}
                  sole={shoe.sole}
                  midsole={shoe.midsole}
                  accentTrim={shoe.accentTrim}
                  highTop={shoe.highTop}
                  className="w-[68vw] max-w-[440px] h-auto drop-shadow-[0_24px_26px_rgba(20,20,19,0.12)]"
                />
                <div className="studio-shadow mt-1 h-5 w-48 sm:w-64 rounded-full" />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Split Detail Stage + Adaptive Accent CTA + Stacked Pair Reveal */}
      <AnimatePresence>
        {detailShoe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-30 mx-auto flex h-full w-full max-w-6xl flex-col md:flex-row items-center justify-center gap-6 md:gap-14 px-6 pb-8 overflow-y-auto"
          >
            <button
              type="button"
              onClick={closeDetail}
              aria-label="Back to footwear conveyor"
              className="absolute left-5 top-3 flex items-center gap-1.5 rounded-full border border-black/12 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors"
            >
              ← Footwear
            </button>

            {/* Left Hero Shoe + Stacked Second Shoe Reveal */}
            <div className="relative flex flex-col items-center justify-center w-full md:w-1/2 pt-10 md:pt-0">
              <div className="relative flex items-center justify-center h-[230px] sm:h-[340px] w-full max-w-[460px]">
                <motion.div
                  initial={false}
                  animate={
                    ctaState === 'confirmed'
                      ? { opacity: 1, y: -58, x: 24, rotate: 9, scale: 0.9 }
                      : { opacity: 0, y: 12, x: 0, rotate: 0, scale: 0.85 }
                  }
                  transition={SPRING_PAIR}
                  style={{ scaleX: -1 }}
                  className="pointer-events-none absolute w-[76%] max-w-[380px]"
                >
                  <EditorialSneakerSVG
                    upper={detailShoe.upper}
                    panel={detailShoe.panel}
                    sole={detailShoe.sole}
                    midsole={detailShoe.midsole}
                    accentTrim={detailShoe.accentTrim}
                    highTop={detailShoe.highTop}
                    className="w-full h-auto drop-shadow-[0_20px_24px_rgba(20,20,19,0.14)]"
                  />
                </motion.div>

                <motion.div
                  layoutId={`shoe-${detailShoe.id}`}
                  animate={{
                    y: ctaState === 'confirmed' ? 24 : 0,
                    rotate: angleMode === 'tilted' ? -10 : 0,
                    scaleX: angleMode === 'reverse' ? -1 : 1,
                  }}
                  transition={SPRING_SPATIAL}
                  className="relative z-10 flex flex-col items-center w-[82%] max-w-[420px]"
                >
                  <EditorialSneakerSVG
                    upper={detailShoe.upper}
                    panel={detailShoe.panel}
                    sole={detailShoe.sole}
                    midsole={detailShoe.midsole}
                    accentTrim={detailShoe.accentTrim}
                    highTop={detailShoe.highTop}
                    className="w-full h-auto drop-shadow-[0_24px_26px_rgba(20,20,19,0.14)]"
                  />
                  <div className="studio-shadow mt-1 h-5 w-52 sm:w-64 rounded-full" />
                </motion.div>
              </div>

              {/* Angle Switcher Thumbnails */}
              <div className="mt-4 flex items-center gap-2.5">
                {[
                  { id: 'profile', label: 'Side', style: {} },
                  { id: 'reverse', label: 'Medial', style: { transform: 'scaleX(-1)' } },
                  { id: 'tilted', label: 'Dynamic', style: { transform: 'rotate(-10deg)' } },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={opt.label}
                    onClick={() => setAngleMode(opt.id)}
                    className={`flex flex-col items-center rounded-xl border p-1.5 transition-colors ${
                      angleMode === opt.id
                        ? 'border-[#141413] bg-white'
                        : 'border-black/10 bg-white/50 hover:border-black/30'
                    }`}
                  >
                    <div style={opt.style}>
                      <EditorialSneakerSVG
                        upper={detailShoe.upper}
                        panel={detailShoe.panel}
                        sole={detailShoe.sole}
                        midsole={detailShoe.midsole}
                        accentTrim={detailShoe.accentTrim}
                        highTop={detailShoe.highTop}
                        className="h-7 w-12"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Detail Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-sm space-y-5"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#686660]">
                  {detailShoe.edition}
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em]">
                  {detailShoe.name}
                </h2>
                <p className="mt-1 text-lg font-medium tabular-nums">${detailShoe.price}.00</p>
              </div>

              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#686660] mb-2">
                  Select EU Size
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {detailShoe.sizes.map((eu) => {
                    const active = selectedSize === eu;
                    return (
                      <button
                        key={eu}
                        type="button"
                        onClick={() => {
                          setSelectedSize(eu);
                          if (ctaState === 'confirmed') setCtaState('idle');
                        }}
                        className={`rounded-lg border py-2.5 text-xs font-semibold tabular-nums transition-colors ${
                          active
                            ? 'border-[#141413] bg-[#141413] text-white'
                            : 'border-black/15 bg-white/70 text-[#141413] hover:border-[#141413]'
                        }`}
                      >
                        EU {eu}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3-Stage Adaptive Accent CTA */}
              <motion.button
                type="button"
                disabled={!selectedSize || ctaState === 'loading'}
                onClick={handleAddShoe}
                animate={{
                  backgroundColor:
                    ctaState === 'confirmed'
                      ? detailShoe.accentColor
                      : selectedSize
                      ? '#141413'
                      : '#D8D6D0',
                  color:
                    ctaState === 'confirmed'
                      ? detailShoe.accentInk
                      : selectedSize
                      ? '#FFFFFF'
                      : '#686660',
                }}
                transition={{ duration: 0.3 }}
                className="w-full rounded-full py-3.5 text-xs font-semibold tracking-wide flex items-center justify-center gap-2 disabled:cursor-not-allowed"
              >
                {ctaState === 'loading' && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}
                {ctaState === 'confirmed' && (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                )}
                {ctaState === 'idle' && (selectedSize ? 'Add to Bag' : 'Select Size to Add')}
              </motion.button>

              <div className="border-t border-black/10 pt-3">
                <button
                  type="button"
                  onClick={() => setShowSpecs((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-medium text-[#141413]"
                >
                  <span>Technical details</span>
                  <ArrowRight
                    className={`h-3.5 w-3.5 transition-transform ${showSpecs ? 'rotate-90' : ''}`}
                  />
                </button>
                <AnimatePresence>
                  {showSpecs && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden mt-2.5 space-y-1.5 text-xs text-[#686660]"
                    >
                      {detailShoe.specs.map((sp) => (
                        <li key={sp}>• {sp}</li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Scrubber & Pagination Dots */}
      {!detailShoe && (
        <div className="absolute inset-x-5 sm:inset-x-10 bottom-6 z-30 flex items-center justify-between gap-4">
          <div className="hidden sm:block w-24 text-[11px] font-medium tabular-nums text-[#686660]">
            0{activeIdx + 1} / 0{count}
          </div>

          <div className="relative flex-1 max-w-xs mx-auto flex items-center">
            <input
              type="range"
              aria-label="Scrub footwear conveyor"
              min={0}
              max={count - 1}
              step={0.01}
              value={progress}
              onChange={(e) => setProgress(parseFloat(e.target.value))}
              onPointerUp={() => setProgress((p) => Math.round(p))}
              className="w-full accent-[#141413] h-1 bg-black/15 rounded-full cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {SNEAKER_DROPS.map((shoe, i) => (
              <button
                key={shoe.id}
                type="button"
                aria-label={`Select ${shoe.name}`}
                onClick={() => setProgress(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === activeIdx ? 'w-5 bg-[#141413]' : 'w-1.5 bg-black/25 hover:bg-black/45'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
