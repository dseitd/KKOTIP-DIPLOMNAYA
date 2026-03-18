import { cn } from '@/lib/utils';

// ─── Custom size chart data type ──────────────────────────────────────────────

export interface CustomSizeChartData {
  headers: string[];          // measurement column names (without "Размер")
  rows: Array<{
    size: string;
    values: string[];         // values matching headers order
  }>;
}

// ─── Default data ─────────────────────────────────────────────────────────────

interface TopRow {
  size: string; ruSize: number; height: number;
  chest: number; waist: number; backLength: number; width: number; sleeve: number;
}
interface TshirtRow {
  size: string; ruSize: number; height: number;
  chest: number; length: number; shoulder: number; sleeve: number;
}
interface PantsRow {
  size: string; ruSize: number; height: number;
  waist: number; hips: number; inseam: number; outseam: number;
}

const TOPS: TopRow[] = [
  { size: 'XS',   ruSize: 44, height: 170, chest: 84,  waist: 74,  backLength: 73,  width: 53, sleeve: 53 },
  { size: 'S',    ruSize: 46, height: 170, chest: 88,  waist: 78,  backLength: 75,  width: 55, sleeve: 55 },
  { size: 'M',    ruSize: 48, height: 176, chest: 92,  waist: 82,  backLength: 77,  width: 57, sleeve: 57 },
  { size: 'L',    ruSize: 50, height: 176, chest: 96,  waist: 86,  backLength: 79,  width: 59, sleeve: 59 },
  { size: 'XL',   ruSize: 52, height: 182, chest: 100, waist: 90,  backLength: 81,  width: 61, sleeve: 61 },
  { size: '2XL',  ruSize: 54, height: 182, chest: 104, waist: 94,  backLength: 83,  width: 63, sleeve: 63 },
  { size: '3XL',  ruSize: 56, height: 188, chest: 108, waist: 98,  backLength: 85,  width: 65, sleeve: 65 },
  { size: '4XL',  ruSize: 58, height: 188, chest: 112, waist: 102, backLength: 87,  width: 67, sleeve: 67 },
  { size: '5XL',  ruSize: 60, height: 188, chest: 116, waist: 106, backLength: 89,  width: 69, sleeve: 69 },
  { size: '6XL',  ruSize: 62, height: 188, chest: 120, waist: 110, backLength: 91,  width: 71, sleeve: 71 },
];
const TSHIRTS: TshirtRow[] = [
  { size: 'XS',  ruSize: 44, height: 170, chest: 84,  length: 64, shoulder: 41, sleeve: 18 },
  { size: 'S',   ruSize: 46, height: 170, chest: 88,  length: 66, shoulder: 43, sleeve: 19 },
  { size: 'M',   ruSize: 48, height: 176, chest: 92,  length: 68, shoulder: 45, sleeve: 20 },
  { size: 'L',   ruSize: 50, height: 176, chest: 96,  length: 70, shoulder: 47, sleeve: 21 },
  { size: 'XL',  ruSize: 52, height: 182, chest: 100, length: 72, shoulder: 49, sleeve: 22 },
  { size: '2XL', ruSize: 54, height: 182, chest: 104, length: 74, shoulder: 51, sleeve: 23 },
  { size: '3XL', ruSize: 56, height: 188, chest: 108, length: 76, shoulder: 53, sleeve: 24 },
  { size: '4XL', ruSize: 58, height: 188, chest: 112, length: 78, shoulder: 55, sleeve: 25 },
  { size: '5XL', ruSize: 60, height: 188, chest: 116, length: 80, shoulder: 57, sleeve: 26 },
  { size: '6XL', ruSize: 62, height: 188, chest: 120, length: 82, shoulder: 59, sleeve: 27 },
];
const PANTS: PantsRow[] = [
  { size: 'XS',  ruSize: 44, height: 170, waist: 68,  hips: 90,  inseam: 72, outseam: 98  },
  { size: 'S',   ruSize: 46, height: 170, waist: 72,  hips: 94,  inseam: 74, outseam: 100 },
  { size: 'M',   ruSize: 48, height: 176, waist: 76,  hips: 98,  inseam: 76, outseam: 103 },
  { size: 'L',   ruSize: 50, height: 176, waist: 80,  hips: 102, inseam: 78, outseam: 105 },
  { size: 'XL',  ruSize: 52, height: 182, waist: 84,  hips: 106, inseam: 80, outseam: 108 },
  { size: '2XL', ruSize: 54, height: 182, waist: 88,  hips: 110, inseam: 80, outseam: 109 },
  { size: '3XL', ruSize: 56, height: 188, waist: 92,  hips: 114, inseam: 82, outseam: 112 },
  { size: '4XL', ruSize: 58, height: 188, waist: 96,  hips: 118, inseam: 82, outseam: 113 },
  { size: '5XL', ruSize: 60, height: 188, waist: 100, hips: 122, inseam: 82, outseam: 114 },
  { size: '6XL', ruSize: 62, height: 188, waist: 104, hips: 126, inseam: 82, outseam: 115 },
];

// ─── Professional SVG Illustrations ──────────────────────────────────────────

const C = 'hsl(var(--foreground))';      // primary stroke
const M = 'hsl(var(--muted))';           // fill
const B = 'hsl(var(--border))';          // secondary stroke
const P = 'hsl(var(--primary))';         // accent (arrows/labels)
const G = 'hsl(var(--muted-foreground))';// dim text

/** Technical flat-lay illustration of a hoodie/sweatshirt */
function HoodieDiagram() {
  return (
    <svg viewBox="0 0 280 360" className="w-full max-w-[220px] mx-auto" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* ── Body ── */}
      <path
        d="M95 70 L68 80 L42 90 L30 110 L24 148 L24 268 Q24 278 34 278 L246 278 Q256 278 256 268 L256 148 L250 110 L238 90 L212 80 L185 70"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Ribbed hem band */}
      <path d="M24 258 L256 258" stroke={C} strokeWidth="0.8" strokeDasharray="2 2" />
      <path d="M24 263 L256 263" stroke={C} strokeWidth="0.8" strokeDasharray="2 2" />
      <path d="M24 268 L256 268" stroke={C} strokeWidth="0.8" strokeDasharray="2 2" />

      {/* ── Left Sleeve ── */}
      <path
        d="M42 90 L12 96 L8 140 L8 168 Q8 174 14 174 L30 170 L30 148 L42 110"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Sleeve ribbed cuff */}
      <path d="M8 158 L30 155" stroke={C} strokeWidth="0.7" strokeDasharray="2 2" />
      <path d="M8 163 L30 160" stroke={C} strokeWidth="0.7" strokeDasharray="2 2" />
      <path d="M8 168 L30 165" stroke={C} strokeWidth="0.7" strokeDasharray="2 2" />

      {/* ── Right Sleeve ── */}
      <path
        d="M238 90 L268 96 L272 140 L272 168 Q272 174 266 174 L250 170 L250 148 L238 110"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Sleeve ribbed cuff */}
      <path d="M272 158 L250 155" stroke={C} strokeWidth="0.7" strokeDasharray="2 2" />
      <path d="M272 163 L250 160" stroke={C} strokeWidth="0.7" strokeDasharray="2 2" />
      <path d="M272 168 L250 165" stroke={C} strokeWidth="0.7" strokeDasharray="2 2" />

      {/* ── Hood ── */}
      <path
        d="M95 70 Q100 20 140 14 Q180 20 185 70"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Hood inner outline */}
      <path
        d="M100 70 Q104 30 140 24 Q176 30 180 70"
        fill="none" stroke={B} strokeWidth="1"
      />
      {/* Hood drawstring channel */}
      <path d="M110 66 Q140 40 170 66" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />
      {/* Drawstring ends */}
      <circle cx="108" cy="67" r="2" fill={B} />
      <circle cx="172" cy="67" r="2" fill={B} />

      {/* ── Shoulder seams ── */}
      <path d="M95 70 L68 80" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />
      <path d="M185 70 L212 80" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />

      {/* ── Front center seam ── */}
      <line x1="140" y1="70" x2="140" y2="258" stroke={B} strokeWidth="0.7" strokeDasharray="4 3" />

      {/* ── Kangaroo pocket ── */}
      <path
        d="M105 178 Q105 172 110 172 L170 172 Q175 172 175 178 L175 220 Q175 225 170 225 L110 225 Q105 225 105 220 Z"
        fill="none" stroke={C} strokeWidth="1.2"
      />
      {/* Pocket seam detail */}
      <path d="M108 176 L108 223" stroke={B} strokeWidth="0.6" />
      <path d="M172 176 L172 223" stroke={B} strokeWidth="0.6" />
      {/* Pocket opening slash */}
      <path d="M108 176 L172 176" stroke={B} strokeWidth="0.8" />

      {/* ── Armhole seams ── */}
      <path d="M42 90 Q36 100 30 110" stroke={B} strokeWidth="0.8" strokeDasharray="2 2" />
      <path d="M238 90 Q244 100 250 110" stroke={B} strokeWidth="0.8" strokeDasharray="2 2" />

      {/* ══ Measurement annotations ══ */}

      {/* A — Back length (center back, from hood seam to hem) */}
      <line x1="266" y1="70" x2="266" y2="258" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="259" y1="70" x2="273" y2="70" stroke={P} strokeWidth="1.2" />
      <line x1="259" y1="258" x2="273" y2="258" stroke={P} strokeWidth="1.2" />
      <path d="M266 70 L266 82" stroke={P} strokeWidth="1.2" markerEnd="url(#arr)" />
      <path d="M266 258 L266 246" stroke={P} strokeWidth="1.2" />
      <text x="274" y="167" fontSize="11" fill={P} fontWeight="700" dominantBaseline="middle">A</text>

      {/* B — Chest width (pit to pit) */}
      <line x1="34" y1="340" x2="246" y2="340" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="34" y1="333" x2="34" y2="347" stroke={P} strokeWidth="1.2" />
      <line x1="246" y1="333" x2="246" y2="347" stroke={P} strokeWidth="1.2" />
      <text x="140" y="356" fontSize="11" fill={P} fontWeight="700" textAnchor="middle">B</text>

      {/* Connector lines B to body */}
      <line x1="34" y1="278" x2="34" y2="340" stroke={P} strokeWidth="0.6" strokeDasharray="2 3" opacity="0.5" />
      <line x1="246" y1="278" x2="246" y2="340" stroke={P} strokeWidth="0.6" strokeDasharray="2 3" opacity="0.5" />

      {/* C — Sleeve length (shoulder point to cuff) */}
      <line x1="6" y1="90" x2="6" y2="168" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="-1" y1="90" x2="13" y2="90" stroke={P} strokeWidth="1.2" />
      <line x1="-1" y1="168" x2="13" y2="168" stroke={P} strokeWidth="1.2" />
      <text x="14" y="130" fontSize="11" fill={P} fontWeight="700" dominantBaseline="middle">C</text>
    </svg>
  );
}

/** Technical flat-lay illustration of a crew-neck t-shirt */
function TshirtDiagram() {
  return (
    <svg viewBox="0 0 280 330" className="w-full max-w-[210px] mx-auto" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* ── Body ── */}
      <path
        d="M95 55 L70 65 L46 76 L36 100 L30 130 L30 265 Q30 272 38 272 L242 272 Q250 272 250 265 L250 130 L244 100 L234 76 L210 65 L185 55"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Bottom hem stitching */}
      <path d="M30 265 L250 265" stroke={B} strokeWidth="0.8" />
      <path d="M32 269 L248 269" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />

      {/* ── Left short sleeve ── */}
      <path
        d="M70 65 L36 76 L24 114 L24 138 Q24 144 30 144 L50 140 L50 130 L62 90"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Sleeve hem */}
      <path d="M24 134 L50 130" stroke={B} strokeWidth="0.8" />
      <path d="M24 138 L50 134" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />

      {/* ── Right short sleeve ── */}
      <path
        d="M210 65 L244 76 L256 114 L256 138 Q256 144 250 144 L230 140 L230 130 L218 90"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Sleeve hem */}
      <path d="M256 134 L230 130" stroke={B} strokeWidth="0.8" />
      <path d="M256 138 L230 134" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />

      {/* ── Collar (crew neck) ── */}
      <path
        d="M95 55 Q100 32 140 28 Q180 32 185 55"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Inner collar */}
      <path
        d="M98 55 Q103 38 140 34 Q177 38 182 55"
        fill="none" stroke={B} strokeWidth="1"
      />
      {/* Collar rib */}
      <path d="M100 52 Q140 36 180 52" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />

      {/* ── Shoulder seams ── */}
      <path d="M95 55 Q82 60 70 65" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />
      <path d="M185 55 Q198 60 210 65" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />

      {/* ── Center line ── */}
      <line x1="140" y1="55" x2="140" y2="265" stroke={B} strokeWidth="0.7" strokeDasharray="4 3" />

      {/* ── Armhole seams ── */}
      <path d="M46 76 Q40 88 36 100" stroke={B} strokeWidth="0.8" strokeDasharray="2 2" />
      <path d="M234 76 Q240 88 244 100" stroke={B} strokeWidth="0.8" strokeDasharray="2 2" />

      {/* ── Side seams ── */}
      <line x1="50" y1="140" x2="38" y2="265" stroke={B} strokeWidth="0.7" strokeDasharray="3 2" />
      <line x1="230" y1="140" x2="242" y2="265" stroke={B} strokeWidth="0.7" strokeDasharray="3 2" />

      {/* ══ Measurements ══ */}

      {/* 1 — Shoulder width (seam to seam) */}
      <line x1="95" y1="44" x2="185" y2="44" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="95" y1="37" x2="95" y2="51" stroke={P} strokeWidth="1.2" />
      <line x1="185" y1="37" x2="185" y2="51" stroke={P} strokeWidth="1.2" />
      <text x="140" y="38" fontSize="9" fill={P} fontWeight="700" textAnchor="middle">Ш. плеч</text>

      {/* 2 — Chest width (pit to pit) */}
      <line x1="30" y1="130" x2="250" y2="130" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="30" y1="123" x2="30" y2="137" stroke={P} strokeWidth="1.2" />
      <line x1="250" y1="123" x2="250" y2="137" stroke={P} strokeWidth="1.2" />
      <text x="140" y="122" fontSize="9" fill={P} fontWeight="700" textAnchor="middle">Обхв. груди</text>

      {/* 3 — Length (center back from seam to hem) */}
      <line x1="265" y1="55" x2="265" y2="265" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="258" y1="55" x2="272" y2="55" stroke={P} strokeWidth="1.2" />
      <line x1="258" y1="265" x2="272" y2="265" stroke={P} strokeWidth="1.2" />
      <text x="274" y="162" fontSize="9" fill={P} fontWeight="700" dominantBaseline="middle">Длина</text>

      {/* 4 — Sleeve length */}
      <line x1="14" y1="76" x2="14" y2="138" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="7" y1="76" x2="21" y2="76" stroke={P} strokeWidth="1.2" />
      <line x1="7" y1="138" x2="21" y2="138" stroke={P} strokeWidth="1.2" />
      <text x="6" y="108" fontSize="9" fill={P} fontWeight="700" textAnchor="end" dominantBaseline="middle">Дл. рук.</text>
    </svg>
  );
}

/** Technical flat-lay illustration of straight-leg trousers */
function PantsDiagram() {
  return (
    <svg viewBox="0 0 280 400" className="w-full max-w-[200px] mx-auto" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* ── Waistband ── */}
      <rect x="52" y="18" width="176" height="22" rx="3" fill={M} stroke={C} strokeWidth="1.6" />
      {/* Waistband stitching */}
      <line x1="54" y1="24" x2="226" y2="24" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />
      <line x1="54" y1="28" x2="226" y2="28" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />
      {/* Belt loops */}
      {[72, 100, 140, 180, 208].map((x) => (
        <rect key={x} x={x - 4} y="14" width="8" height="12" rx="1.5" fill="none" stroke={C} strokeWidth="1.2" />
      ))}

      {/* ── Main body (crotch area) ── */}
      <path
        d="M52 40 L52 160 Q52 176 60 188 Q100 200 140 200 Q180 200 220 188 Q228 176 228 160 L228 40"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Fly */}
      <path d="M132 40 Q136 80 140 100 Q144 80 148 40" fill="none" stroke={B} strokeWidth="1" />
      {/* Fly button */}
      <circle cx="140" cy="50" r="3" fill="none" stroke={B} strokeWidth="1" />
      <circle cx="140" cy="62" r="3" fill="none" stroke={B} strokeWidth="1" />

      {/* ── Left pocket ── */}
      <path d="M68 42 Q64 68 68 88 L96 84 L94 42" fill="none" stroke={C} strokeWidth="1" />
      {/* Right pocket */}
      <path d="M212 42 Q216 68 212 88 L184 84 L186 42" fill="none" stroke={C} strokeWidth="1" />

      {/* ── Left leg ── */}
      <path
        d="M60 188 Q56 220 54 264 L54 368 Q54 378 64 378 L116 378 Q126 378 128 368 L136 200"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Left leg hem */}
      <path d="M54 370 L128 368" stroke={B} strokeWidth="0.8" />
      <path d="M54 374 L128 372" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />

      {/* ── Right leg ── */}
      <path
        d="M220 188 Q224 220 226 264 L226 368 Q226 378 216 378 L164 378 Q154 378 152 368 L144 200"
        fill={M} stroke={C} strokeWidth="1.6"
      />
      {/* Right leg hem */}
      <path d="M226 370 L152 368" stroke={B} strokeWidth="0.8" />
      <path d="M226 374 L152 372" stroke={B} strokeWidth="0.6" strokeDasharray="2 2" />

      {/* ── Inseam ── */}
      <path d="M136 200 L91 378" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />
      <path d="M144 200 L189 378" stroke={B} strokeWidth="0.8" strokeDasharray="3 2" />

      {/* ── Crease lines ── */}
      <line x1="91" y1="200" x2="91" y2="370" stroke={B} strokeWidth="0.5" strokeDasharray="4 3" opacity="0.5" />
      <line x1="189" y1="200" x2="189" y2="370" stroke={B} strokeWidth="0.5" strokeDasharray="4 3" opacity="0.5" />

      {/* ══ Measurements ══ */}

      {/* Waist */}
      <line x1="52" y1="8" x2="228" y2="8" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="52" y1="2" x2="52" y2="14" stroke={P} strokeWidth="1.2" />
      <line x1="228" y1="2" x2="228" y2="14" stroke={P} strokeWidth="1.2" />
      <text x="140" y="5" fontSize="8" fill={P} fontWeight="700" textAnchor="middle">Талия</text>

      {/* Hips */}
      <line x1="240" y1="40" x2="240" y2="188" stroke={P} strokeWidth="1" strokeDasharray="3 2" opacity="0.4" />
      <line x1="52" y1="160" x2="228" y2="160" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="52" y1="153" x2="52" y2="167" stroke={P} strokeWidth="1.2" />
      <line x1="228" y1="153" x2="228" y2="167" stroke={P} strokeWidth="1.2" />
      <text x="140" y="152" fontSize="8" fill={P} fontWeight="700" textAnchor="middle">Бёдра</text>

      {/* Outseam — left side */}
      <line x1="36" y1="40" x2="36" y2="370" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="29" y1="40" x2="43" y2="40" stroke={P} strokeWidth="1.2" />
      <line x1="29" y1="370" x2="43" y2="370" stroke={P} strokeWidth="1.2" />
      <text x="34" y="208" fontSize="8" fill={P} fontWeight="700" textAnchor="middle" transform="rotate(-90 34 208)">По боку</text>

      {/* Inseam — right side */}
      <line x1="244" y1="200" x2="244" y2="370" stroke={P} strokeWidth="1" strokeDasharray="3 2" />
      <line x1="237" y1="200" x2="251" y2="200" stroke={P} strokeWidth="1.2" />
      <line x1="237" y1="370" x2="251" y2="370" stroke={P} strokeWidth="1.2" />
      <text x="246" y="288" fontSize="8" fill={P} fontWeight="700" textAnchor="start" dominantBaseline="middle">По шагу</text>
    </svg>
  );
}

// ─── Measure tips ─────────────────────────────────────────────────────────────

const MEASURE_TIPS_OUTER = [
  { num: 'A', title: 'Длина спинки', desc: 'От основания воротника по центру спины до линии низа изделия.' },
  { num: 'B', title: 'Ширина изделия', desc: 'Расстояние между крайними точками изделия под проймами. Значение — по одной стороне.' },
  { num: 'C', title: 'Длина рукава', desc: 'От плечевого шва по внешней стороне рукава до линии низа.' },
];
const MEASURE_TIPS_TSHIRT = [
  { num: '1', title: 'Ширина плеч', desc: 'Расстояние от плечевого шва до плечевого шва по горизонтали.' },
  { num: '2', title: 'Обхват груди', desc: 'Горизонтально по наиболее широкой части груди.' },
  { num: '3', title: 'Длина изделия', desc: 'От основания воротника по центру спины до линии низа.' },
  { num: '4', title: 'Длина рукава', desc: 'От плечевого шва по внешней стороне рукава до манжеты.' },
];
const MEASURE_TIPS_PANTS = [
  { num: '↔', title: 'Обхват талии', desc: 'В самой узкой части талии горизонтально. Лента плотно, без натяжения.' },
  { num: '↔', title: 'Обхват бёдер', desc: 'По наиболее выступающим точкам ягодиц строго горизонтально.' },
  { num: '↕', title: 'Длина по боковому шву', desc: 'От верхней точки пояса по боковому шву до низа штанины.' },
  { num: '↕', title: 'Длина по шаговому шву', desc: 'От паховой точки по внутренней стороне ноги до низа штанины.' },
];

// ─── Tables ───────────────────────────────────────────────────────────────────

function TopsTable({ rows, highlight }: { rows: TopRow[]; highlight?: string }) {
  return (
    <div className="overflow-x-auto -mx-4 px-4">
      <table className="w-full text-xs sm:text-sm border-collapse min-w-[540px]">
        <thead>
          <tr className="bg-muted">
            {['Размер','Рос. р-р','Рост','Обхват груди','Обхват талии','Дл. спинки (A)','Ширина (B)','Дл. рукава (C)'].map(h => (
              <th key={h} className="px-2.5 py-2 text-left font-semibold text-foreground border border-border/60 whitespace-nowrap first:text-left text-center first:[&]:text-left">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.size} className={cn('transition-colors', r.size === highlight ? 'bg-primary/15 font-semibold' : i % 2 === 0 ? 'bg-background' : 'bg-muted/30', 'hover:bg-primary/10')}>
              <td className="px-2.5 py-2 border border-border/60 font-bold text-foreground">{r.size}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center text-muted-foreground">{r.ruSize}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.height}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.chest}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.waist}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.backLength}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.width}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.sleeve}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TshirtsTable({ rows, highlight }: { rows: TshirtRow[]; highlight?: string }) {
  return (
    <div className="overflow-x-auto -mx-4 px-4">
      <table className="w-full text-xs sm:text-sm border-collapse min-w-[460px]">
        <thead>
          <tr className="bg-muted">
            {['Размер','Рос. р-р','Рост','Обхват груди','Длина изделия','Ширина плеч','Длина рукава'].map(h => (
              <th key={h} className="px-2.5 py-2 text-center font-semibold text-foreground border border-border/60 whitespace-nowrap first:text-left">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.size} className={cn('transition-colors', r.size === highlight ? 'bg-primary/15 font-semibold' : i % 2 === 0 ? 'bg-background' : 'bg-muted/30', 'hover:bg-primary/10')}>
              <td className="px-2.5 py-2 border border-border/60 font-bold text-foreground">{r.size}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center text-muted-foreground">{r.ruSize}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.height}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.chest}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.length}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.shoulder}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.sleeve}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PantsTable({ rows, highlight }: { rows: PantsRow[]; highlight?: string }) {
  return (
    <div className="overflow-x-auto -mx-4 px-4">
      <table className="w-full text-xs sm:text-sm border-collapse min-w-[460px]">
        <thead>
          <tr className="bg-muted">
            {['Размер','Рос. р-р','Рост','Обхват талии','Обхват бёдер','По шагу','По боку'].map(h => (
              <th key={h} className="px-2.5 py-2 text-center font-semibold text-foreground border border-border/60 whitespace-nowrap first:text-left">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.size} className={cn('transition-colors', r.size === highlight ? 'bg-primary/15 font-semibold' : i % 2 === 0 ? 'bg-background' : 'bg-muted/30', 'hover:bg-primary/10')}>
              <td className="px-2.5 py-2 border border-border/60 font-bold text-foreground">{r.size}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center text-muted-foreground">{r.ruSize}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.height}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.waist}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.hips}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.inseam}</td>
              <td className="px-2.5 py-2 border border-border/60 text-center">{r.outseam}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Custom table rendered from brand-provided data */
function CustomTable({ data, highlight }: { data: CustomSizeChartData; highlight?: string }) {
  return (
    <div className="overflow-x-auto -mx-4 px-4">
      <table className="w-full text-xs sm:text-sm border-collapse">
        <thead>
          <tr className="bg-muted">
            <th className="px-2.5 py-2 text-left font-semibold text-foreground border border-border/60 whitespace-nowrap">Размер</th>
            {data.headers.map(h => (
              <th key={h} className="px-2.5 py-2 text-center font-semibold text-foreground border border-border/60 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((r, i) => (
            <tr key={r.size} className={cn('transition-colors', r.size === highlight ? 'bg-primary/15 font-semibold' : i % 2 === 0 ? 'bg-background' : 'bg-muted/30', 'hover:bg-primary/10')}>
              <td className="px-2.5 py-2 border border-border/60 font-bold text-foreground">{r.size}</td>
              {r.values.map((v, j) => (
                <td key={j} className="px-2.5 py-2 border border-border/60 text-center">{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface SizeChartProps {
  category?: string;
  selectedSize?: string | null;
  /** Brand-provided custom size chart — overrides default table when set */
  customData?: CustomSizeChartData | null;
}

export function SizeChart({ category, selectedSize, customData }: SizeChartProps) {
  const cat = category?.toLowerCase() ?? '';
  const isPants  = cat === 'pants';
  const isTshirt = cat === 'tshirts';

  const highlight = selectedSize?.replace(/\s*\(.*\)/, '').trim();

  const tips = isPants ? MEASURE_TIPS_PANTS : isTshirt ? MEASURE_TIPS_TSHIRT : MEASURE_TIPS_OUTER;

  return (
    <div className="space-y-6 text-foreground">
      {/* Title */}
      <h2 className="text-base sm:text-lg font-bold tracking-tight text-center uppercase">
        Таблица размеров
      </h2>
      <p className="text-xs text-center text-muted-foreground -mt-4">
        {customData ? 'Замеры изделия в сантиметрах' : 'Замеры тела в сантиметрах'}
      </p>

      {/* Table */}
      {customData ? (
        <CustomTable data={customData} highlight={highlight} />
      ) : isPants ? (
        <PantsTable rows={PANTS} highlight={highlight} />
      ) : isTshirt ? (
        <TshirtsTable rows={TSHIRTS} highlight={highlight} />
      ) : (
        <TopsTable rows={TOPS} highlight={highlight} />
      )}

      {/* Diagram + tips */}
      <div className="border-t border-border/50 pt-5 mt-2">
        <h3 className="text-sm font-semibold mb-4">
          {customData ? 'Как снять мерки с изделия' : 'Как снять мерки'}
        </h3>
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Diagram */}
          <div className="shrink-0 flex items-start justify-center sm:justify-start sm:w-[200px]">
            {isPants ? <PantsDiagram /> : isTshirt ? <TshirtDiagram /> : <HoodieDiagram />}
          </div>

          {/* Tips */}
          {!customData && (
            <div className="flex-1 space-y-4">
              {tips.map((tip) => (
                <div key={tip.title} className="flex gap-3">
                  <div className="shrink-0 w-6 h-6 rounded-full border border-border flex items-center justify-center text-xs font-bold text-primary">
                    {tip.num}
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-0.5">{tip.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {customData && (
            <div className="flex-1 space-y-2">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Все значения в таблице — замеры готового изделия. Для точного выбора размера сравните с вещью, которая вам хорошо подходит.
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Обхват груди — горизонтально по наиболее выступающим точкам груди. Длина — от основания воротника по центру спины до низа.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// suppress unused colour vars warning
void C; void M; void B; void P; void G;
