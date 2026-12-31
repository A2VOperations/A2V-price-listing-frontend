import React, { useState, useMemo, useEffect } from "react";
import {
  FiPlus,
  FiMinus,
  FiCheck,
  FiCheckCircle,
  FiDownload,
  FiAlertTriangle,
  FiRotateCcw,
  FiRepeat,
  FiChevronDown,
  FiEye,
  FiLayers,
  FiTag,
  FiCreditCard,
  FiCoffee,
  FiDroplet,
  FiShoppingBag,
  FiAward,
  FiHeart,
  FiGift,
  FiPackage,
  FiBookOpen,
  FiBriefcase,
  FiCpu,
  FiGrid,
  FiZap,
  FiShield,
  FiLock,
  FiSliders,
  FiArrowRight,
  FiArrowLeft,
  FiSearch,
  FiX,
  FiCopy,
  FiTrendingDown,
  FiMessageSquare,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import { fetchStickerRatesApi } from "@/services/api";
import StickerSheetPreview from "./StickerSheetPreview";
import {
  CuttingShapeVisual,
  LaminationVisual,
  BleedVisual,
} from "./FinishOptionVisuals";
import { generateStickerQuotationPdf } from "@/lib/generateQuotationPdf";
import {
  INDUSTRIES,
  BOTTLE_SUBTYPES,
  DIGITAL_PRODUCTS,
  STICKER_ENV_OPTIONS,
  STICKER_FINISH_OPTIONS,
  METALLIC_OPTIONS,
  PRINT_SIDE_OPTIONS,
  CARD_FEEL_OPTIONS,
  resolveRequirementRecommendation,
  matchRateDocForRecommendation,
  getSafeMaterialLabel,
} from "@/constants/digitalRequirementRules";

/* -------------------------------------------------------------------------- */
/*  Constants & Icon Map                                                      */
/* -------------------------------------------------------------------------- */

const INDUSTRY_ICONS = {
  FiCoffee,
  FiDroplet,
  FiShoppingBag,
  FiAward,
  FiHeart,
  FiGift,
  FiPackage,
  FiBookOpen,
  FiBriefcase,
  FiCpu,
  FiGrid,
};

const CATEGORIES = [
  {
    id: "sticker",
    label: "Sticker",
    sub: "Vinyl, Gumming & Foil",
    icon: FiTag,
    image: "/images/digital/products/logo-sticker.jpg",
  },
  {
    id: "label",
    label: "Label",
    sub: "Product & Packaging",
    icon: FiLayers,
    image: "/images/digital/products/jar-label.jpg",
  },
  {
    id: "card",
    label: "Card Sheet",
    sub: "270–400 GSM Sheets",
    icon: FiCreditCard,
    image: "/images/digital/products/invitation-card.jpg",
  },
];

const SHEET_SIZES = [
  {
    id: "13x19",
    name: '13" × 19" Sheet',
    width: 19,
    height: 13,
    shortName: '13"×19"',
  },
  {
    id: "12x18",
    name: '12" × 18" Sheet',
    width: 18,
    height: 12,
    shortName: '12"×18"',
  },
];

const FALLBACK_PRESET_SIZES = [
  { label: 'Half A4 / A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
  { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
  { label: '2" × 2"', w: 2, h: 2 },
  { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
  { label: '3" × 4"', w: 4, h: 3 },
  { label: '4" × 6"', w: 6, h: 4 },
  { label: 'Visiting Card (3.5" × 2")', w: 3.5, h: 2 },
];

const PLOTTERS = [
  { id: "none", label: "Straight Cut", shopLabel: "None", price: 0 },
  { id: "rectangle", label: "Rectangle", shopLabel: "Rectangle", price: 10 },
  { id: "rounded", label: "Rounded", shopLabel: "Rounded", price: 10 },
  { id: "round", label: "Circle", shopLabel: "Round", price: 10 },
  { id: "oval", label: "Oval", shopLabel: "Oval", price: 10 },
];

const LAMINATIONS = [
  { id: "none", name: "None", fullName: "No Lamination", sub: "Standard surface", price: 0 },
  { id: "gloss", name: "Glossy", fullName: "Gloss Lamination", sub: "Shiny & bright", price: 5 },
  { id: "matte", name: "Matte", fullName: "Matte Lamination", sub: "Smooth & anti-glare", price: 5 },
  { id: "velvet", name: "Velvet", fullName: "Velvet Soft-Touch", sub: "Luxury soft feel", price: 10 },
];

const STICKER_QTY_PRESETS = [100, 250, 500, 1000, 2500, 5000];
const SHEET_QTY_PRESETS = [5, 10, 25, 50, 100];

const DEFAULTS = {
  industryId: "food_beverage",
  productId: "bottle_label",
  bottleSubtypeId: "water_bottle",
  category: "label",
  env: "water_fridge",
  finish: "standard",
  metallic: "silver",
  printSide: "both",
  cardFeel: "premium_thick",
  sheetId: "13x19",
  width: 4,
  height: 2,
  plotter: "rectangle",
  bleedRequired: false,
  margin: 0.25,
  gap: 0,
  stickerCount: 1000,
  sheetCount: 25,
  laminationId: "gloss",
};

const rupee = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

/** Find matching quantity slab for a given sheet count. */
function matchSlab(slabs = [], sheetCount = 1) {
  if (!Array.isArray(slabs) || slabs.length === 0) return null;
  const qty = Math.max(1, Number(sheetCount) || 1);
  const matched = slabs.find(
    (s) =>
      qty >= s.minQty &&
      (s.maxQty === null || s.maxQty === undefined || qty <= s.maxQty),
  );
  return matched || slabs[slabs.length - 1];
}

/** Grid fit of identical pieces on a sheet. */
function computeYield(sheetW, sheetH, stickerW, stickerH, margin, gap) {
  const sW = Number(sheetW) || 19;
  const sH = Number(sheetH) || 13;
  const stW = Math.max(0.1, Number(stickerW) || 2);
  const stH = Math.max(0.1, Number(stickerH) || 2);
  const m = Math.max(0, Number(margin) || 0);
  const g = Math.max(0, Number(gap) || 0);

  const printableW = Math.max(0, sW - 2 * m);
  const printableH = Math.max(0, sH - 2 * m);

  const cols = Math.max(0, Math.floor((printableW + g) / (stW + g)));
  const rows = Math.max(0, Math.floor((printableH + g) / (stH + g)));
  const usedW = cols > 0 ? cols * stW + (cols - 1) * g : 0;
  const usedH = rows > 0 ? rows * stH + (rows - 1) * g : 0;

  return {
    cols,
    rows,
    total: cols * rows,
    printableW,
    printableH,
    usedW,
    usedH,
  };
}

/* -------------------------------------------------------------------------- */
/*  Small UI building blocks                                                  */
/* -------------------------------------------------------------------------- */

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/25";

function Section({ step, title, subtitle, id, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`calc-step-${step}`}
      className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
          {step}
        </span>
        <div className="min-w-0 flex-1">
          <h3
            id={`calc-step-${step}`}
            className="text-2xl font-bold text-slate-900"
          >
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function FieldLabel({ children, htmlFor, aside }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-800">
        {children}
      </label>
      {aside && <span className="text-xs text-slate-400">{aside}</span>}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all cursor-pointer ${ring} ${
        active
          ? "border-orange-600 bg-orange-50 text-orange-900 shadow-sm"
          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
      }`}
    >
      {children}
    </button>
  );
}

function Segmented({ label, options, value, onChange, className = "" }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`grid gap-1 rounded-xl bg-slate-100 p-1 ${className}`}
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
      }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`rounded-lg px-2.5 py-2 text-center text-sm font-medium transition-all cursor-pointer ${ring} ${
              active
                ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className="block">{o.label}</span>
            {o.sub && (
              <span
                className={`block text-[11px] font-normal ${active ? "text-slate-500" : "text-slate-400"}`}
              >
                {o.sub}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function RadioCard({ active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      onClick={onClick}
      className={`w-full rounded-xl border p-3.5 text-left transition-all ${ring} ${
        disabled
          ? "border-slate-200 bg-slate-50 opacity-55 cursor-not-allowed"
          : active
            ? "border-orange-600 bg-orange-50/70 ring-1 ring-orange-600 shadow-sm cursor-pointer"
            : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm cursor-pointer"
      }`}
    >
      {children}
    </button>
  );
}

function VisualOptionCard({
  active,
  onClick,
  image,
  alt,
  fallbackIcon: FallbackIcon,
  heightClass = "aspect-[4/3]",
  children,
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`group relative flex w-full flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors cursor-pointer ${ring} ${
        active
          ? "border-orange-600 ring-1 ring-orange-600"
          : "border-slate-200 hover:border-slate-400"
      }`}
    >
      <div className={`relative w-full overflow-hidden bg-slate-100 ${heightClass}`}>
        {image && !imgError ? (
          <img
            src={image}
            alt={alt}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            {FallbackIcon ? <FallbackIcon className="h-7 w-7" /> : <FiGrid className="h-7 w-7" />}
          </div>
        )}
        {active && (
          <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
            <FiCheck className="h-3 w-3" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="flex-1 p-3">{children}</div>
    </button>
  );
}

/**
 * Displays Client Price by default.
 * Reveals internal A2V vendor cost on hover ONLY for Admins.
 */
function HoverA2VPrice({ clientDisplay, a2vDisplay, isAdmin, className = "" }) {
  if (!isAdmin) {
    return <span className={className}>{clientDisplay}</span>;
  }
  return (
    <span
      className={`group relative inline-flex items-center gap-1.5 cursor-help ${className}`}
    >
      <span>{clientDisplay}</span>
      <span
        className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 z-40 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-amber-300 shadow-lg border border-slate-700"
        role="tooltip"
      >
        <span className="inline-flex items-center gap-1">
          <FiEye className="h-3 w-3" />
          {a2vDisplay}
        </span>
      </span>
    </span>
  );
}

/** Number input with big − / + buttons. */
function Stepper({
  id,
  label,
  unit,
  value,
  onChange,
  step,
  min,
  max = Infinity,
  integer = false,
  suffix,
}) {
  const parse = integer ? (v) => parseInt(v, 10) : (v) => parseFloat(v);
  const current = parse(value);
  const clamp = (n) => Math.max(min, Math.min(max, Number(n.toFixed(3))));
  const nudge = (d) =>
    onChange(clamp((Number.isNaN(current) ? min : current) + d));

  const btn =
    "flex h-11 w-11 shrink-0 items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-30 cursor-pointer";

  return (
    <div>
      <FieldLabel htmlFor={id} aside={unit}>
        {label}
      </FieldLabel>
      <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-600/25">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => nudge(-step)}
          disabled={!Number.isNaN(current) && current <= min}
          className={btn}
        >
          <FiMinus className="h-4 w-4" />
        </button>
        <input
          id={id}
          type="number"
          inputMode={integer ? "numeric" : "decimal"}
          step="any"
          min={min}
          max={max === Infinity ? undefined : max}
          value={value}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : parse(e.target.value))
          }
          onBlur={() => onChange(Number.isNaN(current) ? min : clamp(current))}
          className="w-full min-w-0 bg-transparent text-center text-base font-semibold tabular-nums text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {suffix && (
          <span className="pointer-events-none flex items-center pr-2 text-sm text-slate-400">
            {suffix}
          </span>
        )}
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => nudge(step)}
          disabled={!Number.isNaN(current) && current >= max}
          className={btn}
        >
          <FiPlus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ShapeIcon({ shape }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.75 };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      {shape === "none" && <path d="M5 12h14" {...common} />}
      {shape === "rectangle" && (
        <rect x="3.5" y="6" width="17" height="12" {...common} />
      )}
      {shape === "rounded" && (
        <rect x="3.5" y="6" width="17" height="12" rx="4" {...common} />
      )}
      {shape === "round" && <circle cx="12" cy="12" r="8" {...common} />}
      {shape === "oval" && (
        <ellipse cx="12" cy="12" rx="9" ry="6" {...common} />
      )}
    </svg>
  );
}

function getAssistantQuestions(product, category, step) {
  if (!product) return [];
  const label = product.label || "this product";
  const labelLower = label.toLowerCase();

  if (step === 3) {
    if (category === "card") {
      return [
        product.step3Prompt
          ? `${product.step3Prompt}`
          : `${label} kis type ka chahiye?`,
        "Print sirf front (single side) par chahiye ya dono side (both sides)?",
        "Normal thickness chalegi ya extra thick premium feel chahiye?",
        "Kya yeh fold hoga (brochure/sleeve/menu) ya flat rahega?",
        "Daily haath/paani lagne wala item hai? (Toh waterproof non-tearable suggest karein)",
      ];
    }
    const isBottleOrJar = /bottle|jar|candle|oil|syrup|beverage|lab|sample/i.test(labelLower);
    const isSealOrSecurity = /seal|security|tamper|holo|void/i.test(labelLower);
    const list = [];
    if (product.step3Prompt) list.push(product.step3Prompt);
    list.push(
      isBottleOrJar
        ? "Kya product fridge, paani, ice, ya oil ke contact mein aayega?"
        : "Yeh sticker/label dry indoor use ke liye hai ya paani/oil lag sakta hai?",
    );
    list.push(
      isSealOrSecurity
        ? "Tamper-proof/holographic security look chahiye ya normal branding seal?"
        : "Transparent (see-through) look chahiye ya solid white / colored base?",
    );
    list.push("Budget economy option chahiye ya premium metallic (gold/silver/rainbow) finish?");
    return list;
  }

  if (step === 4) {
    return [
      `Client ke paas ${labelLower} ka exact size (inches mein) hai ya bottle/box measure karna hai?`,
      "Total kitne pieces / sheets chahiye? (Zyada quantity par per-piece rate sasta padta hai)",
      "Kya artwork / design ready hai ya print-ready bleed margin chahiye?",
    ];
  }

  if (step === 5) {
    return [
      "Straight square/rectangle cut chalega ya round / oval / die-cut shape chahiye?",
      "Surface shine (Glossy), smooth anti-glare (Matte), ya soft-touch luxury (Velvet) pasand hai?",
      "Urgent delivery chahiye ya standard turnaround time chalega?",
    ];
  }

  return [];
}

function SalesAssistantCard({ title = "Client questions", questions = [] }) {
  const [open, setOpen] = useState(false);
  if (!questions || questions.length === 0) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer hover:bg-slate-100/70 transition-colors rounded-lg"
      >
        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
          <FiMessageSquare className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          {title}
        </span>
        <FiChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul className="grid grid-cols-1 gap-1.5 border-t border-slate-200/80 px-3.5 py-3 text-xs text-slate-600 md:grid-cols-2">
          {questions.map((q, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
              <span>{q}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Calculator                                                                */
/* -------------------------------------------------------------------------- */

export default function StickerCalculator({ product }) {
  const { addToQuote, clientInfo, updateClientInfo } = useQuote();
  const { isAdmin } = useAuth();

  // Mode toggle (only Admins can switch to classic technical view)
  const [viewMode, setViewMode] = useState("guided"); // "guided" | "technical"
  const isGuided = !isAdmin || viewMode === "guided";

  // Backend sheet rates
  const [sheetRates, setSheetRates] = useState([]);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState("");

  useEffect(() => {
    let mounted = true;
    setRatesLoading(true);
    fetchStickerRatesApi()
      .then((data) => {
        if (mounted) {
          setSheetRates(Array.isArray(data) ? data : []);
          setRatesError("");
        }
      })
      .catch((err) => {
        if (mounted) {
          setRatesError(
            err.message || "Failed to load sheet rates from database.",
          );
        }
      })
      .finally(() => {
        if (mounted) setRatesLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Client details & quotation
  const [clientName, setClientName] = useState(clientInfo?.clientName || "");
  const [clientPhone, setClientPhone] = useState(clientInfo?.phone || "");
  const [manualDiscount, setManualDiscount] = useState("");
  const [discountMode, setDiscountMode] = useState("amount"); // 'amount' | 'percent'
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);

  useEffect(() => {
    if (clientInfo?.clientName && !clientName)
      setClientName(clientInfo.clientName);
    if (clientInfo?.phone && !clientPhone) setClientPhone(clientInfo.phone);
  }, [clientInfo]);

  // Guided Requirement State (starts empty so user goes strictly step by step)
  const [currentStep, setCurrentStep] = useState(1); // 1..5, or 6 = Quote revealed
  const [priceRevealed, setPriceRevealed] = useState(false);
  const [industryQuery, setIndustryQuery] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  const [industryId, setIndustryId] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [bottleSubtypeId, setBottleSubtypeId] = useState(null);
  const [selectedUsageId, setSelectedUsageId] = useState(null);
  const [env, setEnv] = useState(null);
  const [finish, setFinish] = useState(null);
  const [metallic, setMetallic] = useState(null);
  const [printSide, setPrintSide] = useState(null);
  const [cardFeel, setCardFeel] = useState(null);

  // Admin manual sheet override inside Guided Mode
  const [showAdminOverride, setShowAdminOverride] = useState(false);
  const [manualSheetRateId, setManualSheetRateId] = useState("");
  const [manualSheetSizeChoice, setManualSheetSizeChoice] = useState(false);

  // Technical state (shared with calculation engine)
  const [category, setCategory] = useState(DEFAULTS.category);
  const [selectedSheetId, setSelectedSheetId] = useState(DEFAULTS.sheetId);
  const [selectedSheetRateId, setSelectedSheetRateId] = useState("");

  // Size
  const [stickerWidth, setStickerWidth] = useState(DEFAULTS.width);
  const [stickerHeight, setStickerHeight] = useState(DEFAULTS.height);

  // Quantity
  const [calcMode, setCalcMode] = useState("stickers"); // 'stickers' | 'sheets'
  const [targetStickerCount, setTargetStickerCount] = useState(DEFAULTS.stickerCount);
  const [targetSheetCount, setTargetSheetCount] = useState(DEFAULTS.sheetCount);

  // Bleed & Border/Gap
  const [bleedRequired, setBleedRequired] = useState(DEFAULTS.bleedRequired);
  const [sideMargin, setSideMargin] = useState(DEFAULTS.margin);
  const [gap, setGap] = useState(DEFAULTS.gap);
  const [showAdvancedMargins, setShowAdvancedMargins] = useState(false);

  // Plotter & Lamination
  const [plotter, setPlotter] = useState(DEFAULTS.plotter);
  const [selectedLaminationId, setSelectedLaminationId] = useState(DEFAULTS.laminationId);

  // Visual highlights
  const [priceHighlighted, setPriceHighlighted] = useState(false);
  const [yieldHighlighted, setYieldHighlighted] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    setYieldHighlighted(true);
    const t = setTimeout(() => setYieldHighlighted(false), 900);
    return () => clearTimeout(t);
  }, [stickerWidth, stickerHeight]);

  // Active industry & product list (sorted with industry products first)
  const activeIndustry = useMemo(
    () => (industryId ? INDUSTRIES.find((i) => i.id === industryId) || null : null),
    [industryId],
  );

  const filteredIndustries = useMemo(() => {
    const q = industryQuery.trim().toLowerCase();
    if (!q) return INDUSTRIES;
    return INDUSTRIES.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q),
    );
  }, [industryQuery]);

  const prioritizedProducts = useMemo(() => {
    if (!activeIndustry) return [];
    const ids = activeIndustry.productIds || [];
    const list = ids
      .map((id) => DIGITAL_PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    const q = productQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.label.toLowerCase().includes(q) || p.sub.toLowerCase().includes(q),
    );
  }, [activeIndustry, productQuery]);

  const activeDigitalProduct = useMemo(
    () =>
      selectedProductId
        ? DIGITAL_PRODUCTS.find((p) => p.id === selectedProductId) || null
        : null,
    [selectedProductId],
  );

  // Step completion checks (strictly sequential)
  const isStep1Done = Boolean(industryId);
  const isStep2Done = Boolean(
    selectedProductId &&
      (!activeDigitalProduct?.hasSubtypes || bottleSubtypeId),
  );
  const isStep3Done = useMemo(() => {
    if (!isStep2Done) return false;
    if (category === "card") {
      return Boolean(printSide && cardFeel);
    }
    if (!env) return false;
    if (finish === "metallic") return Boolean(metallic);
    if (env === "dry") return Boolean(finish);
    return true;
  }, [isStep2Done, category, printSide, cardFeel, env, finish, metallic]);

  const maxUnlockedStep = useMemo(() => {
    if (!isStep1Done) return 1;
    if (!isStep2Done) return 2;
    if (!isStep3Done) return 3;
    return priceRevealed ? 6 : 5;
  }, [isStep1Done, isStep2Done, isStep3Done, priceRevealed]);

  // Selecting an industry resets downstream selection only if current product doesn't fit
  // Auto-advances smoothly to Step 2 so reps don't have to scroll down to click Next.
  const handleSelectIndustry = (indId) => {
    setIndustryId(indId);
    setProductQuery("");
    const ind = INDUSTRIES.find((i) => i.id === indId);
    if (selectedProductId && ind && !ind.productIds.includes(selectedProductId)) {
      setSelectedProductId(null);
      setBottleSubtypeId(null);
      setEnv(null);
      setFinish(null);
      setMetallic(null);
      setPrintSide(null);
      setCardFeel(null);
      setPriceRevealed(false);
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyProductDefaults = (prod) => {
    setSelectedProductId(prod.id);
    setCategory(prod.category);
    setManualSheetRateId("");
    setManualSheetSizeChoice(false);
    setPriceRevealed(false);
    setBottleSubtypeId(null);
    setSelectedUsageId(null);
    setEnv(null);
    setFinish(null);
    setMetallic(null);
    setPrintSide(null);
    setCardFeel(null);
    if (prod.defaults) {
      if (prod.defaults.width) setStickerWidth(prod.defaults.width);
      if (prod.defaults.height) setStickerHeight(prod.defaults.height);
      if (prod.defaults.plotter) setPlotter(prod.defaults.plotter);
      if (prod.defaults.lamination !== undefined)
        setSelectedLaminationId(prod.defaults.lamination);
    }
    if (prod.hasSubtypes) {
      setTimeout(() => {
        const el = document.getElementById("bottle-subtype-picker");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    } else {
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSelectBottleSubtype = (subId) => {
    setBottleSubtypeId(subId);
    setManualSheetRateId("");
    setManualSheetSizeChoice(false);
    setPriceRevealed(false);
    const sub = BOTTLE_SUBTYPES.find((s) => s.id === subId);
    if (sub?.defaults) {
      setEnv(sub.defaults.env);
      setFinish(sub.defaults.finish);
      setSelectedLaminationId(sub.defaults.lamination);
    }
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Recommendation engine (maps requirements -> exact backend sheetType + safe label)
  const recommendation = useMemo(
    () =>
      resolveRequirementRecommendation({
        category,
        env: env || "dry",
        finish: finish || "standard",
        metallic: metallic || "silver",
        printSide: printSide || "single",
        cardFeel: cardFeel || "standard",
      }),
    [category, env, finish, metallic, printSide, cardFeel],
  );

  // Filter all sheet types from DB for active category + sheetSize
  const availableSheetTypes = useMemo(() => {
    return sheetRates.filter(
      (r) => r.category === category && r.sheetSize === selectedSheetId,
    );
  }, [sheetRates, category, selectedSheetId]);

  // Effective target sheet name (Admin manual override wins when set)
  const overriddenDoc = useMemo(() => {
    if (!manualSheetRateId) return null;
    return sheetRates.find((r) => r._id === manualSheetRateId) || null;
  }, [manualSheetRateId, sheetRates]);

  const effectiveTargetSheetType = isGuided
    ? overriddenDoc?.sheetType || recommendation.targetSheetType
    : availableSheetTypes.find((r) => r._id === selectedSheetRateId)?.sheetType ||
      availableSheetTypes[0]?.sheetType ||
      recommendation.targetSheetType;

  // Auto-resolve the sheet rate doc for current sheet size
  const activeSheetRateDoc = useMemo(() => {
    if (!isGuided) {
      return (
        availableSheetTypes.find((r) => r._id === selectedSheetRateId) ||
        availableSheetTypes[0] ||
        null
      );
    }
    return matchRateDocForRecommendation(
      sheetRates,
      category,
      selectedSheetId,
      effectiveTargetSheetType,
    );
  }, [
    isGuided,
    availableSheetTypes,
    selectedSheetRateId,
    sheetRates,
    category,
    selectedSheetId,
    effectiveTargetSheetType,
  ]);

  // Keep selectedSheetRateId valid for technical mode
  useEffect(() => {
    if (availableSheetTypes.length === 0) {
      setSelectedSheetRateId("");
      return;
    }
    const stillValid = availableSheetTypes.some(
      (r) => r._id === selectedSheetRateId,
    );
    if (!stillValid) {
      setSelectedSheetRateId(availableSheetTypes[0]._id);
    }
  }, [availableSheetTypes, selectedSheetRateId]);

  // Lock to 13x19 when sheet only exists in 13x19 (e.g. NT 270 GSM)
  useEffect(() => {
    if (isGuided && recommendation.lockedSheetSize) {
      setSelectedSheetId(recommendation.lockedSheetSize);
    }
  }, [isGuided, recommendation.lockedSheetSize]);

  // Safe material name for Salesperson & PDF; raw sheet name for Admin
  const displayMaterialName = useMemo(() => {
    if (overriddenDoc && isGuided) {
      return getSafeMaterialLabel(overriddenDoc.sheetType);
    }
    if (!isGuided && activeSheetRateDoc) {
      return getSafeMaterialLabel(activeSheetRateDoc.sheetType);
    }
    return recommendation.clientMaterialLabel;
  }, [overriddenDoc, isGuided, activeSheetRateDoc, recommendation]);

  const rawSheetName = activeSheetRateDoc?.sheetType || recommendation.targetSheetType || "Not Selected";

  const resetAll = () => {
    setCurrentStep(1);
    setPriceRevealed(false);
    setIndustryQuery("");
    setProductQuery("");
    setCopiedWhatsApp(false);
    setIndustryId(null);
    setSelectedProductId(null);
    setBottleSubtypeId(null);
    setSelectedUsageId(null);
    setCategory(DEFAULTS.category);
    setEnv(null);
    setFinish(null);
    setMetallic(null);
    setPrintSide(null);
    setCardFeel(null);
    setManualSheetRateId("");
    setManualSheetSizeChoice(false);
    setSelectedSheetId(DEFAULTS.sheetId);
    setStickerWidth(DEFAULTS.width);
    setStickerHeight(DEFAULTS.height);
    setPlotter(DEFAULTS.plotter);
    setBleedRequired(DEFAULTS.bleedRequired);
    setSideMargin(DEFAULTS.margin);
    setGap(DEFAULTS.gap);
    setCalcMode("stickers");
    setTargetStickerCount(DEFAULTS.stickerCount);
    setTargetSheetCount(DEFAULTS.sheetCount);
    setSelectedLaminationId(DEFAULTS.laminationId);
    setManualDiscount("");
    setDiscountMode("amount");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Compute yield + base sheet rate + total comparison for BOTH 13x19 and 12x18
  const sheetOptions = useMemo(() => {
    return SHEET_SIZES.map((sheet) => {
      const l = computeYield(
        sheet.width,
        sheet.height,
        stickerWidth,
        stickerHeight,
        sideMargin,
        gap,
      );
      const p = computeYield(
        sheet.height,
        sheet.width,
        stickerWidth,
        stickerHeight,
        sideMargin,
        gap,
      );
      const best = Math.max(l.total, p.total);

      const sheetsForSize =
        calcMode === "stickers"
          ? best > 0
            ? Math.ceil(Math.max(1, Number(targetStickerCount) || 1) / best)
            : 1
          : Math.max(1, Number(targetSheetCount) || 1);

      const exactDoc = sheetRates.find(
        (r) =>
          r.category === category &&
          r.sheetSize === sheet.id &&
          String(r.sheetType || "").trim().toUpperCase() ===
            String(effectiveTargetSheetType || "").trim().toUpperCase(),
      );

      const isAvailable =
        !isGuided || !recommendation.lockedSheetSize
          ? Boolean(exactDoc || sheetRates.some((r) => r.category === category && r.sheetSize === sheet.id))
          : sheet.id === recommendation.lockedSheetSize;

      const rateDocForSize =
        exactDoc ||
        sheetRates.find(
          (r) => r.category === category && r.sheetSize === sheet.id,
        ) ||
        null;

      const slab = rateDocForSize
        ? matchSlab(rateDocForSize.slabs, sheetsForSize)
        : null;
      const hasClient =
        slab && slab.clientRate !== null && slab.clientRate !== undefined;
      const clientBase = hasClient ? Number(slab.clientRate) : 0;
      const a2vBase = slab ? Number(slab.a2vRate) || 0 : 0;

      const activePlotter = PLOTTERS.find((pl) => pl.id === plotter) || PLOTTERS[0];
      const lam =
        LAMINATIONS.find((lm) => lm.id === selectedLaminationId) || LAMINATIONS[0];
      const bleedPerSheet = bleedRequired ? (best <= 12 ? 3 : 6) : 0;
      const estimatedTotal =
        best > 0
          ? sheetsForSize * (clientBase + bleedPerSheet + activePlotter.price + lam.price)
          : Infinity;
      const actualPcs = best * sheetsForSize;
      const estimatedCostPerPc = actualPcs > 0 && Number.isFinite(estimatedTotal)
        ? estimatedTotal / actualPcs
        : Infinity;

      return {
        ...sheet,
        best,
        sheetsForSize,
        hasClient,
        clientBase,
        a2vBase,
        estimatedTotal,
        estimatedCostPerPc,
        isAvailable,
      };
    });
  }, [
    sheetRates,
    category,
    effectiveTargetSheetType,
    isGuided,
    recommendation.lockedSheetSize,
    stickerWidth,
    stickerHeight,
    sideMargin,
    gap,
    calcMode,
    targetStickerCount,
    targetSheetCount,
    plotter,
    selectedLaminationId,
    bleedRequired,
  ]);

  // Best sheet size (lowest cost per piece)
  const bestSheetOption = useMemo(() => {
    const valid = sheetOptions.filter(
      (s) => s.isAvailable && s.best > 0 && Number.isFinite(s.estimatedCostPerPc),
    );
    if (valid.length === 0) return null;
    return valid.reduce((prev, curr) =>
      curr.estimatedCostPerPc < prev.estimatedCostPerPc ? curr : prev,
    );
  }, [sheetOptions]);

  // Auto-select the best-value sheet size in Guided Mode unless user explicitly picked one
  useEffect(() => {
    if (
      isGuided &&
      !manualSheetSizeChoice &&
      !recommendation.lockedSheetSize &&
      bestSheetOption &&
      bestSheetOption.id !== selectedSheetId
    ) {
      setSelectedSheetId(bestSheetOption.id);
    }
  }, [
    isGuided,
    manualSheetSizeChoice,
    recommendation.lockedSheetSize,
    bestSheetOption,
    selectedSheetId,
  ]);

  // Savings between best and alternative sheet size
  const sheetSavings = useMemo(() => {
    if (!bestSheetOption) return 0;
    const other = sheetOptions.find(
      (s) => s.id !== bestSheetOption.id && s.isAvailable && s.best > 0,
    );
    if (!other || !Number.isFinite(other.estimatedTotal)) return 0;
    return Math.max(0, Math.round(other.estimatedTotal - bestSheetOption.estimatedTotal));
  }, [bestSheetOption, sheetOptions]);

  // Active sheet dimensions & auto-selected orientation
  const activeSheetDef =
    SHEET_SIZES.find((s) => s.id === selectedSheetId) || SHEET_SIZES[0];

  const bestFitInfo = useMemo(() => {
    const landscape = computeYield(
      activeSheetDef.width,
      activeSheetDef.height,
      stickerWidth,
      stickerHeight,
      sideMargin,
      gap,
    );
    const portrait = computeYield(
      activeSheetDef.height,
      activeSheetDef.width,
      stickerWidth,
      stickerHeight,
      sideMargin,
      gap,
    );
    return {
      bestOrientation:
        landscape.total >= portrait.total ? "landscape" : "portrait",
      maxYield: Math.max(landscape.total, portrait.total),
    };
  }, [activeSheetDef, stickerWidth, stickerHeight, sideMargin, gap]);

  const orientation = bestFitInfo.bestOrientation;
  const sheetWidth =
    orientation === "landscape" ? activeSheetDef.width : activeSheetDef.height;
  const sheetHeight =
    orientation === "landscape" ? activeSheetDef.height : activeSheetDef.width;

  const currentYield = useMemo(
    () =>
      computeYield(
        sheetWidth,
        sheetHeight,
        stickerWidth,
        stickerHeight,
        sideMargin,
        gap,
      ),
    [sheetWidth, sheetHeight, stickerWidth, stickerHeight, sideMargin, gap],
  );

  const doesNotFit = currentYield.total === 0;

  // Order totals
  const calculation = useMemo(() => {
    const stickersPerSheet = Math.max(1, currentYield.total);
    let sheetsNeeded = 0;
    let actualStickers = 0;
    let requestedStickers = 0;

    if (calcMode === "stickers") {
      const target = Math.max(1, Number(targetStickerCount) || 1);
      requestedStickers = target;
      sheetsNeeded = Math.ceil(target / stickersPerSheet);
      actualStickers = sheetsNeeded * stickersPerSheet;
    } else {
      sheetsNeeded = Math.max(1, Number(targetSheetCount) || 1);
      actualStickers = sheetsNeeded * stickersPerSheet;
      requestedStickers = actualStickers;
    }

    const activeSlab = activeSheetRateDoc
      ? matchSlab(activeSheetRateDoc.slabs, sheetsNeeded)
      : null;
    const a2vSheetRate = activeSlab ? Number(activeSlab.a2vRate) || 0 : 0;
    const hasClientRate =
      activeSlab &&
      activeSlab.clientRate !== null &&
      activeSlab.clientRate !== undefined;
    const clientSheetRate = hasClientRate ? Number(activeSlab.clientRate) : 0;

    const bleedPerSheet = bleedRequired ? (stickersPerSheet <= 12 ? 3 : 6) : 0;
    const activePlotter = PLOTTERS.find((p) => p.id === plotter) || PLOTTERS[0];
    const plotterPerSheet = activePlotter.price;
    const lam =
      LAMINATIONS.find((l) => l.id === selectedLaminationId) || LAMINATIONS[0];
    const lamPerSheet = lam.price;

    const addOnsPerSheet = bleedPerSheet + plotterPerSheet + lamPerSheet;
    const clientCostPerSheet = clientSheetRate + addOnsPerSheet;
    const a2vCostPerSheet = a2vSheetRate + addOnsPerSheet;

    const baseTotal = sheetsNeeded * clientCostPerSheet;
    const a2vTotalCost = sheetsNeeded * a2vCostPerSheet;

    let discountAmount = 0;
    const isManualDiscount =
      manualDiscount !== "" && !isNaN(Number(manualDiscount));
    if (isManualDiscount) {
      const numDisc = Math.max(0, Number(manualDiscount));
      discountAmount =
        discountMode === "percent"
          ? Math.round((baseTotal * Math.min(100, numDisc)) / 100)
          : Math.min(baseTotal, numDisc);
    }

    const totalAmount = Math.max(0, Math.round(baseTotal - discountAmount));
    const pricePerPiece =
      actualStickers > 0 ? (totalAmount / actualStickers).toFixed(2) : "0.00";

    return {
      sheetsNeeded,
      actualStickers,
      requestedStickers,
      stickersPerSheet,
      activeSlab,
      hasClientRate,
      clientSheetRate,
      a2vSheetRate,
      bleedPerSheet,
      plotterPerSheet,
      activePlotter,
      lamPerSheet,
      lam,
      clientCostPerSheet,
      a2vCostPerSheet,
      baseTotal,
      a2vTotalCost,
      discountAmount,
      totalAmount,
      pricePerPiece,
    };
  }, [
    currentYield,
    calcMode,
    targetStickerCount,
    targetSheetCount,
    activeSheetRateDoc,
    bleedRequired,
    plotter,
    selectedLaminationId,
    manualDiscount,
    discountMode,
  ]);

  // Next slab savings nudge (e.g. "Add 12 sheets to unlock ₹11/sheet")
  const nextSlabNudge = useMemo(() => {
    const slabs = activeSheetRateDoc?.slabs;
    if (!Array.isArray(slabs) || slabs.length < 2 || !calculation.hasClientRate) {
      return null;
    }
    const sorted = [...slabs]
      .filter((s) => s.clientRate != null)
      .sort((a, b) => Number(a.minQty) - Number(b.minQty));
    const currentRate = Number(calculation.clientSheetRate);
    const better = sorted.find(
      (s) =>
        Number(s.minQty) > calculation.sheetsNeeded &&
        Number(s.clientRate) < currentRate,
    );
    if (!better) return null;
    const sheetsMore = Number(better.minQty) - calculation.sheetsNeeded;
    const newRate = Number(better.clientRate);
    const targetPcs = Number(better.minQty) * calculation.stickersPerSheet;
    return {
      targetSheets: Number(better.minQty),
      sheetsMore,
      newRate,
      savingsPerSheet: currentRate - newRate,
      targetPcs,
    };
  }, [activeSheetRateDoc, calculation]);

  const handleCopyWhatsApp = async () => {
    if (doesNotFit) return;
    const title =
      isGuided && activeDigitalProduct
        ? activeDigitalProduct.label
        : categoryLabel;
    const lines = [
      `*A2V Prints — Quotation*`,
      clientName.trim() ? `Client: ${clientName.trim()}` : null,
      `Product: ${title} (${stickerWidth}" × ${stickerHeight}")`,
      `Material: ${displayMaterialName}`,
      `Sheet Size: ${activeSheetDef.shortName}`,
      `Finishing: ${calculation.activePlotter.label} · ${calculation.lam.name}${bleedRequired ? " · Print to Edge" : ""}`,
      `Quantity: ${calculation.actualStickers.toLocaleString("en-IN")} pcs (${calculation.sheetsNeeded} sheets)`,
      calculation.discountAmount > 0
        ? `Discount: -${rupee(calculation.discountAmount)}`
        : null,
      `*Total: ${rupee(calculation.totalAmount)} (₹${calculation.pricePerPiece}/pc)*`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2500);
    } catch {
      // Fallback for non-HTTPS contexts
      const ta = document.createElement("textarea");
      ta.value = lines.join("\n");
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2500);
    }
  };

  // Smart Waterproof upsell delta (only shown when user picked dry sticker/label)
  const waterproofUpsellDiff = useMemo(() => {
    if (!isGuided || category === "card" || env !== "dry" || finish === "metallic") {
      return null;
    }
    const vinylDoc = matchRateDocForRecommendation(
      sheetRates,
      category,
      selectedSheetId,
      "(D) VENYL SHEET",
    );
    if (!vinylDoc || !calculation.activeSlab) return null;
    const vinylSlab = matchSlab(vinylDoc.slabs, calculation.sheetsNeeded);
    if (!vinylSlab || vinylSlab.clientRate == null) return null;
    const diffPerSheet = Number(vinylSlab.clientRate) - calculation.clientSheetRate;
    if (diffPerSheet <= 0) return null;
    const totalDiff = Math.round(diffPerSheet * calculation.sheetsNeeded);
    const perPcDiff = (totalDiff / Math.max(1, calculation.actualStickers)).toFixed(2);
    return { totalDiff, perPcDiff };
  }, [isGuided, category, env, finish, sheetRates, selectedSheetId, calculation]);

  const priceReady = !doesNotFit;
  const extraStickers = calculation.actualStickers - calculation.requestedStickers;
  const categoryLabel =
    CATEGORIES.find((c) => c.id === category)?.label || "Sticker";

  const presetSizes = isGuided
    ? activeDigitalProduct?.suggestedSizes || FALLBACK_PRESET_SIZES
    : FALLBACK_PRESET_SIZES;

  const swapSize = () => {
    setStickerWidth(stickerHeight);
    setStickerHeight(stickerWidth);
  };

  const handleShowPriceClick = () => {
    setPriceRevealed(true);
    setCurrentStep(6);
    setPriceHighlighted(true);
    setTimeout(() => {
      const el = document.getElementById("quote-summary");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
    setTimeout(() => setPriceHighlighted(false), 1200);
  };

  const goToStep = (stepNum) => {
    if (stepNum < 1) return;
    if (stepNum === 6 && !priceRevealed) return;
    if (stepNum > maxUnlockedStep) return;
    setCurrentStep(stepNum);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddToQuote = () => {
    if (doesNotFit) return;
    if (clientName || clientPhone) {
      updateClientInfo({ clientName, phone: clientPhone });
    }

    const materialForQuote = isAdmin ? rawSheetName : displayMaterialName;

    const customProduct = {
      id: product?.id || `${category}-custom-${Date.now()}`,
      code: product?.code || `${category.toUpperCase()}-CALC`,
      name: isGuided && activeDigitalProduct
        ? `${activeDigitalProduct.label} (${stickerWidth}" × ${stickerHeight}" · ${materialForQuote})`
        : `${categoryLabel} (${stickerWidth}" × ${stickerHeight}" · ${materialForQuote})`,
      slug: product?.slug || "custom-sticker-calculator",
      unitName: "Pieces",
      image: product?.image || "/src/assets/images/categories (9).webp",
    };

    const selectedOpts = {
      ...(isGuided && activeIndustry && activeDigitalProduct
        ? {
            Business: activeIndustry.label,
            Product: activeDigitalProduct.label,
          }
        : {}),
      Category: categoryLabel,
      "Sheet Size": `${activeSheetDef.name} (${orientation})`,
      Material: materialForQuote,
      "Piece Size": `${stickerWidth}" × ${stickerHeight}"`,
      "Pieces per Sheet": `${currentYield.total} pcs (${currentYield.cols} cols × ${currentYield.rows} rows)`,
      "Total Sheets": `${calculation.sheetsNeeded} Sheets`,
      "Print to Edge": bleedRequired
        ? `Yes (+₹${calculation.bleedPerSheet}/sheet)`
        : "No",
      "Cutting Shape":
        calculation.activePlotter.price > 0
          ? `${calculation.activePlotter.label} (+₹10/sheet)`
          : "Straight Cut",
      Protection:
        calculation.lam.price > 0
          ? `${calculation.lam.fullName} (+₹${calculation.lam.price}/sheet)`
          : "None",
      "Border / Gap": `${sideMargin}" border · ${gap}" gap`,
      ...(calculation.discountAmount > 0
        ? {
            "Discount Applied": `- Rs. ${calculation.discountAmount.toLocaleString()}/-`,
          }
        : {}),
    };

    const calcData = {
      subtotal: calculation.baseTotal,
      discount: calculation.discountAmount,
      baseAmount: calculation.totalAmount,
      totalAmount: calculation.totalAmount,
      quantity: calculation.actualStickers,
      unitPrice: Number(calculation.pricePerPiece),
      optionsAdjustments: [],
      gstRate: 0,
      gstAmount: 0,
    };

    addToQuote(
      customProduct,
      selectedOpts,
      calculation.actualStickers,
      calcData,
    );
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const handleDownloadPdf = () => {
    if (doesNotFit) return;
    setIsGeneratingPdf(true);
    try {
      if (clientName || clientPhone) {
        updateClientInfo({ clientName, phone: clientPhone });
      }

      // Never leak raw internal sheet name onto client PDF for salespeople
      const safePdfMaterial = displayMaterialName;

      generateStickerQuotationPdf({
        productName: isGuided && activeDigitalProduct
          ? `${activeDigitalProduct.label} — ${safePdfMaterial}`
          : `${categoryLabel} — ${safePdfMaterial}`,
        sheetName: activeSheetDef.name,
        stickerWidth,
        stickerHeight,
        shape: calculation.activePlotter.label,
        materialName: safePdfMaterial,
        laminationName: calculation.lam.fullName,
        sheetsNeeded: calculation.sheetsNeeded,
        actualStickers: calculation.actualStickers,
        stickersPerSheet: calculation.stickersPerSheet,
        costPerSheet: calculation.clientCostPerSheet,
        grossSubtotal: calculation.baseTotal,
        validDiscount: calculation.discountAmount,
        totalAmount: calculation.totalAmount,
        pricePerSticker: calculation.pricePerPiece,
        clientInfo: {
          clientName:
            clientName.trim() || clientInfo?.clientName || "Walk-in Client",
          phone: clientPhone.trim() || clientInfo?.phone || "",
        },
      });

      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 3000);
    } catch (err) {
      console.error("Sticker PDF generation failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const wizardSteps = [
    { id: "wizard-step-1", num: 1, label: "Business", done: isStep1Done },
    { id: "wizard-step-2", num: 2, label: "Product", done: isStep2Done },
    { id: "wizard-step-3", num: 3, label: "Usage & Feel", done: isStep3Done },
    { id: "wizard-step-4", num: 4, label: "Size & Qty", done: currentStep > 4 || priceRevealed },
    { id: "wizard-step-5", num: 5, label: "Finish", done: priceRevealed },
  ];

  const showPriceNow = !isGuided || priceRevealed;

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-white/88 backdrop-blur-xl border border-white/70 px-5 py-4 shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {isGuided
              ? "Digital Printing — Guided Quote Builder"
              : "Stickers, Labels & Card Sheet Calculator"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {isGuided
              ? "Just enter the client's requirement step by step — the best material and sheet size are selected automatically."
              : "Admin technical view: pick a category, sheet type & size, dimensions, bleed, plotter & lamination."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("guided")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  isGuided
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Guided Wizard
              </button>
              <button
                type="button"
                onClick={() => setViewMode("technical")}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  !isGuided
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FiSliders className="h-3 w-3" />
                Sheet View
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={resetAll}
            className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50 cursor-pointer ${ring}`}
          >
            <FiRotateCcw className="h-4 w-4" />
            Start over
          </button>
        </div>
      </header>

      {/* Guided Step Indicator Bar */}
      {isGuided && (
        <nav
          aria-label="Quote steps"
          className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2"
        >
          {wizardSteps.map((s, idx) => {
            const unlocked = s.num <= maxUnlockedStep;
            const active = currentStep === s.num;
            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => goToStep(s.num)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-md font-semibold transition-all ${ring} ${
                    active
                      ? "bg-orange-600 text-white shadow-sm cursor-pointer"
                      : s.done
                        ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                        : unlocked
                          ? "text-slate-700 hover:bg-orange-50 hover:text-orange-800 cursor-pointer"
                          : "text-slate-400 opacity-55 cursor-not-allowed"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : s.done
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {s.done && !active ? <FiCheck className="h-3 w-3" /> : s.num}
                  </span>
                  {s.label}
                </button>
                {idx < wizardSteps.length - 1 && (
                  <span
                    className={`h-0.5 w-4 shrink-0 rounded-full ${
                      s.done ? "bg-emerald-400" : "bg-slate-200"
                    }`}
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            );
          })}

          <span
            className={`h-0.5 w-4 shrink-0 rounded-full ${
              priceRevealed ? "bg-emerald-400" : "bg-slate-200"
            }`}
            aria-hidden="true"
          />
          <button
            type="button"
            disabled={!priceRevealed}
            onClick={() => goToStep(6)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${ring} ${
              currentStep === 6 && priceRevealed
                ? "bg-slate-900 text-white shadow-sm cursor-pointer"
                : priceRevealed
                  ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  : "border border-slate-200 bg-slate-50 text-slate-600 cursor-not-allowed"
            }`}
          >
            {priceRevealed ? (
              <FiCheckCircle className="h-4 w-4" />
            ) : (
              <FiLock className="h-4 w-4" />
            )}
            Quote Price
          </button>
        </nav>
      )}

      {/* Technical Mode: Top 3 Categories */}
      {!isGuided && (
        <div
          role="radiogroup"
          aria-label="Product category"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setCategory(cat.id)}
                className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${ring} ${
                  active
                    ? "border-orange-600 bg-orange-50/50 ring-2 ring-orange-600/80 shadow-md"
                    : "border-slate-200 bg-white hover:border-orange-300 hover:shadow-sm"
                }`}
              >
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {active && (
                    <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-orange-600 text-white shadow-sm">
                      <FiCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? "text-orange-700" : "text-slate-500"}`}
                      />
                      <span
                        className={`truncate text-base font-bold ${active ? "text-orange-950" : "text-slate-900"}`}
                      >
                        {cat.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {cat.sub}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {ratesError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900"
        >
          Could not load live rates from database: {ratesError}
        </div>
      )}

      {doesNotFit && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="font-semibold">
              This size doesn’t fit on the {activeSheetDef.shortName} sheet.
            </strong>{" "}
            Reduce the piece size or border, or switch sheet size.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ------------------------------------------------------------------ */}
        {/*  Left Column: Full-width on Steps 1–3, split on Steps 4–6           */}
        {/* ------------------------------------------------------------------ */}
        <div
          className={`space-y-6 ${
            isGuided && currentStep <= 3 ? "lg:col-span-12" : "lg:col-span-7"
          }`}
        >
          {isGuided ? (
            <>
              {/* STEP 1: Client's Business */}
              {currentStep === 1 && (
                <Section
                  id="wizard-step-1"
                  step={1}
                  title="What type of business is the client running?"
                  subtitle="Click an industry to continue immediately — or search below."
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[220px] max-w-sm">
                      <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={industryQuery}
                        onChange={(e) => setIndustryQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Escape" && setIndustryQuery("")}
                        placeholder="Search business (e.g. bakery, shoe, candle)…"
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
                      />
                      {industryQuery && (
                        <button
                          type="button"
                          onClick={() => setIndustryQuery("")}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <FiX className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-2xl text-slate-500">
                      <FiMessageSquare className="text-orange-600" />
                      Ask: <span className="font-medium text-slate-700">“Kis type ka business hai aapka?”</span>
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Client business type"
                    className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                  >
                    {filteredIndustries.map((ind) => {
                      const Icon = INDUSTRY_ICONS[ind.icon] || FiGrid;
                      const active = industryId === ind.id;
                      return (
                        <VisualOptionCard
                          key={ind.id}
                          active={active}
                          onClick={() => handleSelectIndustry(ind.id)}
                          image={ind.image}
                          alt={ind.label}
                          fallbackIcon={Icon}
                          heightClass="aspect-[4/3]"
                        >
                          <p className="text-md font-semibold text-slate-900 leading-snug">
                            {ind.label}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {ind.sub}
                          </p>
                        </VisualOptionCard>
                      );
                    })}
                  </div>

                  {filteredIndustries.length === 0 && (
                    <p className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-sm text-slate-500">
                      No match for “{industryQuery}”. Try selecting{" "}
                      <button
                        type="button"
                        onClick={() => handleSelectIndustry("other")}
                        className="font-semibold text-orange-700 underline cursor-pointer"
                      >
                        Other / General
                      </button>
                      .
                    </p>
                  )}

                  <div className="flex items-center justify-end border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      disabled={!isStep1Done}
                      onClick={() => goToStep(2)}
                      className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer ${ring}`}
                    >
                      Next: Choose Product
                      <FiArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </Section>
              )}

              {/* STEP 2: Product Type */}
              {currentStep === 2 && activeIndustry && (
                <Section
                  id="wizard-step-2"
                  step={2}
                  title="What does the client want to print?"
                  subtitle={`Top products for ${activeIndustry.label}. Click a product to continue.`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[220px] max-w-sm">
                      <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Escape" && setProductQuery("")}
                        placeholder="Search product (e.g. bottle, card, seal)…"
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/20"
                      />
                      {productQuery && (
                        <button
                          type="button"
                          onClick={() => setProductQuery("")}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <FiX className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-2xl text-slate-500">
                      <FiMessageSquare className="h-3.5 w-3.5 text-orange-600" />
                      Ask: <span className="font-medium text-slate-700">“Kya print karwana chahte hain aap? ”</span>
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label="Product type"
                    className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                  >
                    {prioritizedProducts.map((prod) => {
                      const active = selectedProductId === prod.id;
                      const CatIcon =
                        prod.category === "card"
                          ? FiCreditCard
                          : prod.category === "label"
                            ? FiLayers
                            : FiTag;
                      return (
                        <VisualOptionCard
                          key={prod.id}
                          active={active}
                          onClick={() => applyProductDefaults(prod)}
                          image={prod.image}
                          alt={prod.label}
                          fallbackIcon={CatIcon}
                          heightClass="aspect-[4/3]"
                        >
                          <p className="text-sm font-semibold text-slate-900 leading-snug">
                            {prod.label}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                            {prod.sub}
                          </p>
                        </VisualOptionCard>
                      );
                    })}
                  </div>

                  {/* Follow-up Bottle Subtype selector */}
                  {activeDigitalProduct?.hasSubtypes && (
                    <div
                      id="bottle-subtype-picker"
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        What type of bottle is it?
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {BOTTLE_SUBTYPES.map((sub) => {
                          const active = bottleSubtypeId === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => handleSelectBottleSubtype(sub.id)}
                              className={`rounded-lg border px-3.5 py-3 text-left transition-colors cursor-pointer ${ring} ${
                                active
                                  ? "border-orange-600 bg-white ring-1 ring-orange-600"
                                  : "border-slate-200 bg-white hover:border-slate-400"
                              }`}
                            >
                              <p className="text-sm font-semibold text-slate-900">
                                {sub.label}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {sub.sub}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer ${ring}`}
                    >
                      <FiArrowLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!isStep2Done}
                      onClick={() => goToStep(3)}
                      className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer ${ring}`}
                    >
                      Next: Usage & Feel
                      <FiArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </Section>
              )}

              {/* STEP 3: Usage & Feel (100% tailored per product — auto-picks exact backend sheet!) */}
              {currentStep === 3 && activeDigitalProduct && (() => {
                const usageOptions = activeDigitalProduct.usageOptions || [];
                const showMetallicUpgrade =
                  category !== "card" &&
                  activeDigitalProduct.finishIds?.includes("metallic") &&
                  finish !== "metallic";

                const gridCols = (count) =>
                  count <= 2
                    ? "grid-cols-1 sm:grid-cols-2 max-w-2xl"
                    : count === 3 || count === 5 || count === 6
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

                return (
                <Section
                  id="wizard-step-3"
                  step={3}
                  title={
                    activeDigitalProduct.step3Title ||
                    "Where & how will it be used?"
                  }
                  subtitle={`Options specifically for ${activeDigitalProduct.label} — the right material is chosen automatically.`}
                >
                  <SalesAssistantCard
                    title={`Sales Assistant — ${activeDigitalProduct.label} ke liye basic sawaal`}
                    questions={getAssistantQuestions(activeDigitalProduct, category, 3)}
                  />

                  {category === "card" ? (
                    <>
                      <div>
                        <FieldLabel>Print side</FieldLabel>
                        <Segmented
                          label="Print side"
                          value={printSide}
                          onChange={(v) => {
                            setPrintSide(v);
                            setManualSheetRateId("");
                          }}
                          options={PRINT_SIDE_OPTIONS.map((o) => ({
                            value: o.id,
                            label: o.label,
                            sub: o.sub,
                          }))}
                        />
                      </div>

                      <div>
                        <FieldLabel>Choose {activeDigitalProduct.label.toLowerCase()} quality</FieldLabel>
                        <div className={`grid gap-3 ${gridCols(usageOptions.length)}`}>
                          {usageOptions.map((opt) => {
                            const active =
                              selectedUsageId === opt.id ||
                              (!selectedUsageId && cardFeel === opt.cardFeel);
                            return (
                              <RadioCard
                                key={opt.id}
                                active={active}
                                onClick={() => {
                                  setSelectedUsageId(opt.id);
                                  setCardFeel(opt.cardFeel);
                                  setManualSheetRateId("");
                                  setManualSheetSizeChoice(false);
                                }}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                                      {opt.label}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                      {opt.sub}
                                    </p>
                                  </div>
                                  {active && (
                                    <FiCheck className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                                  )}
                                </div>
                              </RadioCard>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <FieldLabel>Choose {activeDigitalProduct.label.toLowerCase()} type</FieldLabel>
                        <div
                          role="radiogroup"
                          aria-label={`Choose ${activeDigitalProduct.label.toLowerCase()} type`}
                          className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden"
                        >
                          {usageOptions.map((opt) => {
                            const active = selectedUsageId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => {
                                  setSelectedUsageId(opt.id);
                                  setEnv(opt.env);
                                  setFinish(opt.finish);
                                  if (opt.metallic) setMetallic(opt.metallic);
                                  setManualSheetRateId("");
                                  if (opt.env === "water_fridge" && selectedLaminationId === "none") {
                                    setSelectedLaminationId("matte");
                                  }
                                }}
                                className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors cursor-pointer ${ring} ${
                                  active
                                    ? "bg-orange-50/70"
                                    : "hover:bg-slate-50"
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    aria-hidden="true"
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                      active
                                        ? "border-orange-600 bg-orange-600"
                                        : "border-slate-300 bg-white"
                                    }`}
                                  >
                                    {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                                  </span>
                                  <div className="min-w-0">
                                    <p className={`text-sm font-semibold leading-snug ${active ? "text-slate-950" : "text-slate-800"}`}>
                                      {opt.label}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      {opt.sub}
                                    </p>
                                  </div>
                                </div>
                                {active && (
                                  <span className="shrink-0 text-[11px] font-semibold text-orange-700">
                                    Selected
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {finish === "metallic" && (
                        <div>
                          <FieldLabel>Pick metallic shade</FieldLabel>
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            {METALLIC_OPTIONS.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setMetallic(m.id);
                                  setManualSheetRateId("");
                                }}
                                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${ring} ${
                                  metallic === m.id
                                    ? "border-orange-600 bg-orange-50/70 ring-1 ring-orange-600"
                                    : "border-slate-200 bg-white hover:border-slate-300"
                                }`}
                              >
                                <span
                                  className={`h-7 w-7 shrink-0 rounded-full bg-gradient-to-br border border-slate-300 ${m.swatch}`}
                                />
                                <span className="text-xs font-bold text-slate-900">
                                  {m.label}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Clean Recommended Material summary bar */}
                  {isStep3Done && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              Recommended material
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900">
                            {displayMaterialName}
                          </p>
                          <p className="text-xs text-slate-600">
                            {recommendation.reason}
                          </p>

                          {/* Admin-only raw sheet name badge */}
                          {isAdmin && (
                            <div className="pt-1">
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                <FiLock className="h-3 w-3 text-slate-400" />
                                Sheet: <strong className="font-semibold text-slate-900">{rawSheetName}</strong>
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {showMetallicUpgrade && selectedUsageId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFinish("metallic");
                                setManualSheetRateId("");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-400 hover:text-orange-800 transition-colors cursor-pointer"
                            >
                              <FiLayers className="h-3.5 w-3.5 text-slate-500" />
                              Use Metallic
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setShowAdminOverride((v) => !v)}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              {showAdminOverride ? "Hide override" : "Change sheet"}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Admin-only sheet override dropdown */}
                      {isAdmin && showAdminOverride && (
                        <div className="mt-3 border-t border-emerald-200/80 pt-3">
                          <label
                            htmlFor="admin-sheet-override"
                            className="mb-1 block text-xs font-semibold text-slate-700"
                          >
                            Override backend sheet (Admin only)
                          </label>
                          {ratesLoading ? (
                            <div className="h-10 rounded-lg bg-white animate-pulse" />
                          ) : (
                            <select
                              id="admin-sheet-override"
                              value={activeSheetRateDoc?._id || ""}
                              onChange={(e) => setManualSheetRateId(e.target.value)}
                              className={inputClass}
                            >
                              {availableSheetTypes.map((st) => (
                                <option key={st._id} value={st._id}>
                                  {st.sheetType}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer ${ring}`}
                    >
                      <FiArrowLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!isStep3Done}
                      onClick={() => goToStep(4)}
                      className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer ${ring}`}
                    >
                      Next: Size & Quantity
                      <FiArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </Section>
                );
              })()}

              {/* STEP 6: Requirements Complete Summary (after Step 5 reveals quote) */}
              {currentStep === 6 && priceRevealed && (
                <Section
                  step="✓"
                  title="All requirements completed"
                  subtitle="Your quote price is ready on the right. Click Edit on any step to change it."
                >
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/50">
                    {[
                      {
                        step: 1,
                        label: "Business",
                        value: activeIndustry?.label || "—",
                      },
                      {
                        step: 2,
                        label: "Product",
                        value: `${activeDigitalProduct?.label || "—"}${
                          activeDigitalProduct?.hasSubtypes && bottleSubtypeId
                            ? ` (${BOTTLE_SUBTYPES.find((b) => b.id === bottleSubtypeId)?.label || ""})`
                            : ""
                        }`,
                      },
                      {
                        step: 3,
                        label: "Selected Material",
                        value: isAdmin
                          ? `${displayMaterialName} · [${rawSheetName}]`
                          : displayMaterialName,
                      },
                      {
                        step: 4,
                        label: "Size & Quantity",
                        value: `${stickerWidth}" × ${stickerHeight}" · ${calculation.actualStickers.toLocaleString("en-IN")} pcs (${activeSheetDef.shortName})`,
                      },
                      {
                        step: 5,
                        label: "Finishing",
                        value: `${calculation.activePlotter.label} · ${calculation.lam.name}${
                          bleedRequired ? " · Print to Edge" : ""
                        }`,
                      },
                    ].map((row) => (
                      <div
                        key={row.step}
                        className="flex items-center justify-between gap-4 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                            Step {row.step} · {row.label}
                          </p>
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {row.value}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => goToStep(row.step)}
                          className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                </Section>
              )}
            </>
          ) : (
            /* Technical Mode Step 1 (Admin Only) */
            <Section step={1} title="Sheet type & sheet size">
              <div>
                <FieldLabel htmlFor="sheet-type-select">
                  {categoryLabel} Sheet Type
                </FieldLabel>
                {ratesLoading ? (
                  <div className="h-11 rounded-lg border border-slate-200 bg-slate-50 animate-pulse" />
                ) : (
                  <select
                    id="sheet-type-select"
                    value={activeSheetRateDoc?._id || ""}
                    onChange={(e) => setSelectedSheetRateId(e.target.value)}
                    className={inputClass}
                  >
                    {availableSheetTypes.map((st) => (
                      <option key={st._id} value={st._id}>
                        {st.sheetType}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </Section>
          )}

          {/* STEP 4: Size, Quantity & Auto Sheet Size */}
          {(!isGuided || currentStep === 4) && (
          <Section
            id="wizard-step-4"
            step={isGuided ? 4 : 2}
            title="Size & quantity"
            subtitle="Common sizes adjust automatically to match the chosen product."
          >
            {isGuided && activeDigitalProduct && (
              <SalesAssistantCard
                title="Sales Assistant — Size & quantity confirm karein"
                questions={getAssistantQuestions(activeDigitalProduct, category, 4)}
              />
            )}
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Quick sizes
              </p>
              <div className="flex flex-wrap gap-2">
                {presetSizes.map((p) => (
                  <Chip
                    key={p.label}
                    active={
                      Number(stickerWidth) === p.w &&
                      Number(stickerHeight) === p.h
                    }
                    onClick={() => {
                      setStickerWidth(p.w);
                      setStickerHeight(p.h);
                    }}
                  >
                    {p.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3 pt-1">
              <Stepper
                id="sticker-width"
                label="Width"
                unit="inches"
                value={stickerWidth}
                onChange={setStickerWidth}
                step={0.25}
                min={0.5}
                max={19}
              />
              <button
                type="button"
                onClick={swapSize}
                aria-label="Swap width and height"
                title="Swap width and height"
                className={`flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer ${ring}`}
              >
                <FiRepeat className="h-4 w-4" />
              </button>
              <Stepper
                id="sticker-height"
                label="Height"
                unit="inches"
                value={stickerHeight}
                onChange={setStickerHeight}
                step={0.25}
                min={0.5}
                max={19}
              />
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-4">
              <Segmented
                label="How do you want to enter the quantity?"
                value={calcMode}
                onChange={setCalcMode}
                options={[
                  {
                    value: "stickers",
                    label: `By ${categoryLabel.toLowerCase()} count`,
                  },
                  { value: "sheets", label: "By sheet count" },
                ]}
              />

              {calcMode === "stickers" ? (
                <div className="space-y-3">
                  <Stepper
                    id="sticker-count"
                    label={`${categoryLabel}s needed`}
                    value={targetStickerCount}
                    onChange={setTargetStickerCount}
                    step={100}
                    min={1}
                    integer
                    suffix="pcs"
                  />
                  <div className="flex flex-wrap gap-2">
                    {STICKER_QTY_PRESETS.map((q) => (
                      <Chip
                        key={q}
                        active={Number(targetStickerCount) === q}
                        onClick={() => setTargetStickerCount(q)}
                      >
                        {q.toLocaleString("en-IN")}
                      </Chip>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Stepper
                    id="sheet-count"
                    label="Sheets to print"
                    value={targetSheetCount}
                    onChange={setTargetSheetCount}
                    step={5}
                    min={1}
                    integer
                    suffix="sheets"
                  />
                  <div className="flex flex-wrap gap-2">
                    {SHEET_QTY_PRESETS.map((q) => (
                      <Chip
                        key={q}
                        active={Number(targetSheetCount) === q}
                        onClick={() => setTargetSheetCount(q)}
                      >
                        {q}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {priceReady && (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  We’ll print{" "}
                  <strong className="font-semibold text-slate-900">
                    {calculation.sheetsNeeded} sheets
                  </strong>{" "}
                  at {calculation.stickersPerSheet} per sheet —{" "}
                  <strong className="font-semibold text-slate-900">
                    {calculation.actualStickers.toLocaleString("en-IN")} pcs
                  </strong>{" "}
                  total
                  {calcMode === "stickers" && extraStickers > 0
                    ? ` (${extraStickers} extra)`
                    : ""}
                  .
                </p>
              )}
            </div>

            {/* Auto-Optimized Sheet Size */}
            <div className="border-t border-slate-100 pt-5">
              <FieldLabel
                aside={
                  recommendation.lockedSheetSize
                    ? `Only available in ${recommendation.lockedSheetSize === "13x19" ? '13"×19"' : '12"×18"'}`
                    : isAdmin
                      ? "Hover sheet price for A2V rate"
                      : "Best value sheet auto-selected"
                }
              >
                Print Sheet Size
              </FieldLabel>
              <div
                role="radiogroup"
                aria-label="Sheet size"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {sheetOptions.map((sheet) => {
                  const active = selectedSheetId === sheet.id;
                  const isBest = bestSheetOption?.id === sheet.id;
                  const unitLabel =
                    category === "card"
                      ? "cards"
                      : category === "label"
                        ? "labels"
                        : "stickers";
                  return (
                    <RadioCard
                      key={sheet.id}
                      active={active}
                      disabled={!sheet.isAvailable}
                      onClick={() => {
                        if (!sheet.isAvailable) return;
                        setSelectedSheetId(sheet.id);
                        setManualSheetSizeChoice(true);
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-900">
                            {sheet.shortName}
                          </span>
                          {isBest && sheet.isAvailable && (
                            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              Best Price
                            </span>
                          )}
                        </div>
                        {active && (
                          <FiCheck
                            className="h-4 w-4 text-orange-700"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-sm">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold tabular-nums transition-all duration-300 ${
                            sheet.best > 0
                              ? yieldHighlighted
                                ? "bg-orange-600 text-white ring-2 ring-orange-400"
                                : active
                                  ? "bg-orange-100 text-orange-900 border border-orange-300"
                                  : "bg-amber-50 text-amber-900 border border-amber-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {sheet.best > 0
                            ? `${sheet.best} ${unitLabel}/sheet`
                            : "Doesn’t fit"}
                        </span>
                        <span className="font-bold text-orange-800 tabular-nums">
                          {!sheet.isAvailable ? (
                            <span className="text-xs font-medium text-slate-400">
                              Not available
                            </span>
                          ) : showPriceNow ? (
                            <HoverA2VPrice
                              isAdmin={isAdmin}
                              clientDisplay={
                                sheet.hasClient
                                  ? `${rupee(sheet.clientBase)}/sheet`
                                  : "Rate pending"
                              }
                              a2vDisplay={`A2V: ${rupee(sheet.a2vBase)}/sheet`}
                            />
                          ) : (
                            <span className="text-xs font-medium text-slate-400">
                              Price at Step 5
                            </span>
                          )}
                        </span>
                      </div>
                      {isBest && sheetSavings > 0 && showPriceNow && (
                        <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                          Saves {rupee(sheetSavings)} compared to the other sheet size
                        </p>
                      )}
                    </RadioCard>
                  );
                })}
              </div>
            </div>

            {isGuided && (
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer ${ring}`}
                >
                  <FiArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={doesNotFit}
                  onClick={() => goToStep(5)}
                  className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer ${ring}`}
                >
                  Next: Shape & Protection
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </Section>
          )}

          {/* STEP 5: Finishing (Plain-English Labels) */}
          {(!isGuided || currentStep === 5) && (
          <Section
            id="wizard-step-5"
            step={isGuided ? 5 : 3}
            title="Shape & surface protection"
            subtitle="Choose how each piece is cut and protected, then reveal the quote price."
          >
            {isGuided && activeDigitalProduct && (
              <SalesAssistantCard
                title="Sales Assistant — Finishing confirm karein"
                questions={getAssistantQuestions(activeDigitalProduct, category, 5)}
              />
            )}
            <div>
              <FieldLabel
                aside={
                  bleedRequired
                    ? "Disabled when print-to-edge is on"
                    : "Custom shape cutting: +₹10 / sheet"
                }
              >
                Cutting shape{" "}
                {isAdmin && (
                  <span className="font-normal text-slate-400">(Plotter)</span>
                )}
              </FieldLabel>
              <div
                role="radiogroup"
                aria-label="Cutting shape"
                className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                {PLOTTERS.map((p) => {
                  const active = plotter === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={bleedRequired}
                      onClick={() => !bleedRequired && setPlotter(p.id)}
                      className={`group flex flex-col items-center gap-2 rounded-xl border p-2 text-xs font-medium transition-all ${ring} ${
                        bleedRequired
                          ? "border-slate-200 bg-slate-50 text-slate-400 opacity-50 cursor-not-allowed"
                          : active
                            ? "border-orange-600 bg-orange-50/70 text-orange-900 ring-1 ring-orange-600 cursor-pointer shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 cursor-pointer"
                      }`}
                    >
                      <CuttingShapeVisual shape={p.id} />
                      <div className="text-center leading-tight">
                        <span className="block font-semibold">{p.label}</span>
                        {showPriceNow && (
                          <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                            {p.price > 0 ? `+₹${p.price}/sh` : "₹0"}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <FieldLabel>
                Surface protection{" "}
                {isAdmin && (
                  <span className="font-normal text-slate-400">(Lamination)</span>
                )}
              </FieldLabel>
              <div
                role="radiogroup"
                aria-label="Surface protection"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {LAMINATIONS.map((l) => {
                  const active = selectedLaminationId === l.id;
                  const subText = showPriceNow
                    ? l.price > 0
                      ? `+₹${l.price}/sheet`
                      : l.sub
                    : l.sub;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedLaminationId(l.id)}
                      className={`group flex flex-col gap-2 rounded-xl border p-2 text-left transition-all cursor-pointer ${ring} ${
                        active
                          ? "border-orange-600 bg-orange-50/70 text-orange-900 ring-1 ring-orange-600 shadow-xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <LaminationVisual id={l.id} />
                      <div className="px-0.5 leading-tight">
                        <span className="block text-xs font-bold text-slate-900">
                          {l.name}
                        </span>
                        <span className="block text-[11px] text-slate-500 mt-0.5">
                          {subText}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {isGuided && env === "water_fridge" && selectedLaminationId === "none" && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                  <FiShield className="h-3.5 w-3.5 shrink-0" />
                  Tip: Adding Matte or Glossy protection is recommended for fridge & bottle labels.
                </p>
              )}
            </div>

            <div>
              <FieldLabel
                aside={
                  showPriceNow
                    ? "1–12 pcs/sheet: ₹3/sheet · 12+ pcs/sheet: ₹6/sheet"
                    : "Prints color right up to the cut edge"
                }
              >
                Edge-to-edge print{" "}
                {isAdmin && (
                  <span className="font-normal text-slate-400">(Bleed)</span>
                )}
              </FieldLabel>
              <div
                role="radiogroup"
                aria-label="Edge-to-edge print"
                className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
              >
                {[
                  {
                    value: "not_required",
                    isBleed: false,
                    label: "Standard Margin",
                    sub: showPriceNow ? "₹0 / sheet" : "Clean white edge",
                  },
                  {
                    value: "required",
                    isBleed: true,
                    label: "Print to Edge (Bleed)",
                    sub: showPriceNow
                      ? `+₹${calculation.stickersPerSheet <= 12 ? 3 : 6} / sheet`
                      : "No white border",
                  },
                ].map((opt) => {
                  const active =
                    (bleedRequired ? "required" : "not_required") === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        const isReq = opt.value === "required";
                        setBleedRequired(isReq);
                        if (isReq) setPlotter("none");
                      }}
                      className={`group flex flex-col gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${ring} ${
                        active
                          ? "border-orange-600 bg-orange-50/70 text-orange-900 ring-1 ring-orange-600 shadow-xs"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <BleedVisual isBleed={opt.isBleed} />
                      <div className="px-0.5 leading-tight flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {opt.label}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {opt.sub}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible border/gap */}
            <div className="border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowAdvancedMargins(!showAdvancedMargins)}
                aria-expanded={showAdvancedMargins}
                aria-controls="spacing-panel"
                className={`flex w-full items-center justify-between gap-3 rounded-md text-left cursor-pointer ${ring}`}
              >
                <span className="text-sm font-medium text-slate-700">
                  Advanced border & gap
                  <span className="ml-2 font-normal text-slate-500">
                    {sideMargin}" border · {gap}" gap
                  </span>
                </span>
                <FiChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${showAdvancedMargins ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {showAdvancedMargins && (
                <div
                  id="spacing-panel"
                  className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2"
                >
                  <div>
                    <Stepper
                      id="side-margin"
                      label="Border (each side)"
                      unit="inches"
                      value={sideMargin}
                      onChange={setSideMargin}
                      step={0.05}
                      min={0}
                      max={1}
                    />
                    <p className="mt-1.5 text-xs text-slate-500">
                      Standard is 0.25" (about 6 mm).
                    </p>
                  </div>
                  <div>
                    <Stepper
                      id="sticker-gap"
                      label="Gap between pieces"
                      unit="inches"
                      value={gap}
                      onChange={setGap}
                      step={0.025}
                      min={0}
                      max={1}
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[0, 0.125, 0.25].map((g) => (
                        <Chip
                          key={g}
                          active={Number(gap) === g}
                          onClick={() => setGap(g)}
                        >
                          {g === 0 ? "None" : `${g}"`}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className={isGuided ? "flex items-center justify-between gap-3 border-t border-slate-100 pt-4" : ""}>
              {isGuided && (
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className={`inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer ${ring}`}
                >
                  <FiArrowLeft className="h-4 w-4" />
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleShowPriceClick}
                disabled={doesNotFit}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer ${ring}`}
              >
                {isGuided ? "Show Quote Price" : "Show / Update Quote Price"}
                <FiArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Section>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/*  Right Column: Sheet layout (Steps 4+) & Quote (after Step 5 only)  */}
        {/* ------------------------------------------------------------------ */}
        {(!isGuided || currentStep >= 4) && (
        <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-5 lg:pr-1">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Sheet layout ({activeSheetDef.shortName})
              </h3>
              <p className="text-sm tabular-nums text-slate-600">
                {currentYield.cols} × {currentYield.rows} ={" "}
                <strong className="font-semibold text-slate-900">
                  {currentYield.total} per sheet
                </strong>
              </p>
            </div>
            <StickerSheetPreview
              sheetWidth={sheetWidth}
              sheetHeight={sheetHeight}
              stickerWidth={stickerWidth}
              stickerHeight={stickerHeight}
              sideMargin={sideMargin}
              gap={gap}
              shape={plotter === "none" ? "rectangle" : plotter}
            />
            <p className="mt-3 text-xs text-slate-500">
              Area used {currentYield.usedW.toFixed(2)}" ×{" "}
              {currentYield.usedH.toFixed(2)}" of{" "}
              {currentYield.printableW.toFixed(2)}" ×{" "}
              {currentYield.printableH.toFixed(2)}" printable.
            </p>
          </div>

          {showPriceNow && (
          <div
            id="quote-summary"
            className={`rounded-xl border bg-white p-5 sm:p-6 transition-all ${
              priceHighlighted
                ? "border-orange-500 ring-2 ring-orange-500/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Quote Summary</h3>
              {isAdmin && (
                <span className="text-xs text-slate-400">
                  Hover price for A2V cost
                </span>
              )}
            </div>

            {!calculation.hasClientRate && activeSheetRateDoc && (
              <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                Client rate not set in Admin for this quantity slab.
              </div>
            )}

            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-bold tabular-nums tracking-tight text-slate-900">
                  {priceReady ? (
                    <HoverA2VPrice
                      isAdmin={isAdmin}
                      clientDisplay={rupee(calculation.totalAmount)}
                      a2vDisplay={`A2V Cost: ${rupee(calculation.a2vTotalCost)} (${rupee(calculation.a2vCostPerSheet)}/sheet)`}
                    />
                  ) : (
                    "—"
                  )}
                </p>
                {priceReady && calculation.discountAmount > 0 && (
                  <p className="mt-0.5 text-sm tabular-nums text-slate-500 line-through">
                    {rupee(calculation.baseTotal)}
                  </p>
                )}
              </div>
              {priceReady && (
                <p className="pb-1 text-right text-sm text-slate-600">
                  <span className="block text-base font-semibold tabular-nums text-slate-900">
                    ₹{calculation.pricePerPiece}
                  </span>
                  per piece
                </p>
              )}
            </div>

            {/* Smart Waterproof Upsell Prompt */}
            {waterproofUpsellDiff && (
              <button
                type="button"
                onClick={() => {
                  setEnv("water_fridge");
                  setFinish("standard");
                  setManualSheetRateId("");
                }}
                className="mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-left transition-colors hover:bg-sky-100 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <FiDroplet className="h-4 w-4 shrink-0 text-sky-600" />
                  <span className="text-xs font-semibold text-sky-900">
                    Upgrade to Waterproof & Cold-Storage?
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-sky-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  +₹{waterproofUpsellDiff.perPcDiff}/pc
                </span>
              </button>
            )}

            {priceReady && (
              <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    {isAdmin ? `Sheet (${rawSheetName})` : displayMaterialName}
                    <span className="block text-xs text-slate-400">
                      {activeSheetDef.shortName}
                      {isAdmin
                        ? ` · Slab ${calculation.activeSlab?.label || "—"}`
                        : ` · ${calculation.sheetsNeeded} sheets`}
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    <HoverA2VPrice
                      isAdmin={isAdmin}
                      clientDisplay={
                        calculation.hasClientRate
                          ? `${calculation.sheetsNeeded} × ${rupee(calculation.clientSheetRate)}`
                          : "Not set"
                      }
                      a2vDisplay={`A2V: ${calculation.sheetsNeeded} × ${rupee(calculation.a2vSheetRate)} = ${rupee(
                        calculation.sheetsNeeded * calculation.a2vSheetRate,
                      )}`}
                    />
                  </dd>
                </div>

                {calculation.bleedPerSheet > 0 && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Print to Edge (Bleed)</dt>
                    <dd className="text-right tabular-nums text-slate-900">
                      {calculation.sheetsNeeded} × ₹{calculation.bleedPerSheet}{" "}
                      ={" "}
                      {rupee(
                        calculation.sheetsNeeded * calculation.bleedPerSheet,
                      )}
                    </dd>
                  </div>
                )}

                {calculation.plotterPerSheet > 0 && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">
                      Cutting ({calculation.activePlotter.label})
                    </dt>
                    <dd className="text-right tabular-nums text-slate-900">
                      {calculation.sheetsNeeded} × ₹
                      {calculation.plotterPerSheet} ={" "}
                      {rupee(
                        calculation.sheetsNeeded * calculation.plotterPerSheet,
                      )}
                    </dd>
                  </div>
                )}

                {calculation.lamPerSheet > 0 && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">
                      Protection ({calculation.lam.name})
                    </dt>
                    <dd className="text-right tabular-nums text-slate-900">
                      {calculation.sheetsNeeded} × ₹{calculation.lamPerSheet} ={" "}
                      {rupee(
                        calculation.sheetsNeeded * calculation.lamPerSheet,
                      )}
                    </dd>
                  </div>
                )}

                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">Total Pieces</dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    {calculation.actualStickers.toLocaleString("en-IN")}
                  </dd>
                </div>

                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">Subtotal</dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    <HoverA2VPrice
                      isAdmin={isAdmin}
                      clientDisplay={rupee(calculation.baseTotal)}
                      a2vDisplay={`A2V Subtotal: ${rupee(calculation.a2vTotalCost)}`}
                    />
                  </dd>
                </div>

                {calculation.discountAmount > 0 && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Discount</dt>
                    <dd className="text-right tabular-nums text-emerald-700">
                      − {rupee(calculation.discountAmount)}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {/* Discount */}
            <div className="mt-5">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="discount-input"
                  className="text-sm font-medium text-slate-700"
                >
                  Discount
                </label>
                <Segmented
                  label="Discount type"
                  value={discountMode}
                  onChange={setDiscountMode}
                  className="w-40"
                  options={[
                    { value: "amount", label: "₹ Flat" },
                    { value: "percent", label: "% Off" },
                  ]}
                />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    {discountMode === "percent" ? "%" : "₹"}
                  </span>
                  <input
                    id="discount-input"
                    type="number"
                    min="0"
                    inputMode="decimal"
                    max={
                      discountMode === "percent" ? 100 : calculation.baseTotal
                    }
                    value={manualDiscount}
                    onChange={(e) => setManualDiscount(e.target.value)}
                    placeholder="0"
                    className={`${inputClass} pl-8`}
                  />
                </div>
                {manualDiscount !== "" && (
                  <button
                    type="button"
                    onClick={() => setManualDiscount("")}
                    className={`rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer ${ring}`}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Client */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-sm font-medium text-slate-700">
                Client (shown on the quotation PDF)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="client-name"
                    className="mb-1 block text-xs text-slate-500"
                  >
                    Name or company
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Walk-in client"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-phone"
                    className="mb-1 block text-xs text-slate-500"
                  >
                    Phone
                  </label>
                  <input
                    id="client-phone"
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Bulk Tier Savings Nudge */}
            {nextSlabNudge && (
              <button
                type="button"
                onClick={() => {
                  setCalcMode("sheets");
                  setTargetSheetCount(nextSlabNudge.targetSheets);
                }}
                className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-left transition-colors hover:bg-emerald-100 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <FiTrendingDown className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span className="text-xs font-medium text-emerald-900">
                    Add <strong>{nextSlabNudge.sheetsMore} sheets</strong> ({nextSlabNudge.targetPcs.toLocaleString("en-IN")} pcs) to save <strong>₹{nextSlabNudge.savingsPerSheet}/sheet</strong>
                  </span>
                </div>
                <span className="shrink-0 text-[11px] font-semibold text-emerald-800 underline">
                  Apply
                </span>
              </button>
            )}

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleAddToQuote}
                disabled={doesNotFit}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer ${ring}`}
              >
                {addedSuccess ? (
                  <>
                    <FiCheckCircle className="h-4 w-4" />
                    Added to quote
                  </>
                ) : (
                  <>
                    <FiPlus className="h-4 w-4" />
                    Add to quote
                    {priceReady ? ` · ${rupee(calculation.totalAmount)}` : ""}
                  </>
                )}
              </button>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  disabled={doesNotFit}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${ring}`}
                >
                  {copiedWhatsApp ? (
                    <>
                      <FiCheckCircle className="h-4 w-4 text-emerald-700" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <FiCopy className="h-4 w-4" />
                      Copy WhatsApp
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingPdf || doesNotFit}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${ring}`}
                >
                  {pdfSuccess ? (
                    <>
                      <FiCheckCircle className="h-4 w-4 text-emerald-600" />
                      Downloaded
                    </>
                  ) : isGeneratingPdf ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
                      PDF…
                    </>
                  ) : (
                    <>
                      <FiDownload className="h-4 w-4" />
                      Download PDF
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
          )}
        </div>
        )}
      </div>

      {/* Mobile Sticky Bar (only when price is revealed) */}
      {showPriceNow && (
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900">
            {priceReady ? rupee(calculation.totalAmount) : "—"}
          </p>
          {priceReady && (
            <p className="text-xs text-slate-500">
              ₹{calculation.pricePerPiece} per piece ·{" "}
              {calculation.sheetsNeeded} sheets
            </p>
          )}
        </div>
        <a
          href="#quote-summary"
          className={`rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 ${ring}`}
        >
          Review quote
        </a>
      </div>
      )}
    </div>
  );
}
