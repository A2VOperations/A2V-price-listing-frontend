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
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { fetchStickerRatesApi } from "@/services/api";
import StickerSheetPreview from "./StickerSheetPreview";
import { generateStickerQuotationPdf } from "@/lib/generateQuotationPdf";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const CATEGORIES = [
  {
    id: "sticker",
    label: "Sticker",
    sub: "Vinyl, Gumming & Foil",
    icon: FiTag,
    image: "/products/stickers/category-sticker (3).jpg",
  },
  {
    id: "label",
    label: "Label",
    sub: "Product & Packaging",
    icon: FiLayers,
    image: "/products/stickers/category-label.jpg",
  },
  {
    id: "card",
    label: "Card Sheet",
    sub: "270–400 GSM Sheets",
    icon: FiCreditCard,
    image: "/products/stickers/category-card.jpg",
  },
];

const SHEET_SIZES = [
  {
    id: "13x19",
    name: '13" × 19" Sheet',
    width: 19,
    height: 13,
    shortName: '13"×19"',
    desc: 'Large digital sheet (printable ~12.5" × 18.5")',
  },
  {
    id: "12x18",
    name: '12" × 18" Sheet',
    width: 18,
    height: 12,
    shortName: '12"×18"',
    desc: 'Standard digital sheet (printable ~11.5" × 17.5")',
  },
];

const PRESET_SIZES = [
  { label: 'Half A4 / A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
  { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
  { label: '2" × 2"', w: 2, h: 2 },
  { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
  { label: '3" × 3"', w: 3, h: 3 },
  { label: '2" × 3"', w: 3, h: 2 },
  { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
  { label: '3" × 4"', w: 4, h: 3 },
  { label: '4" × 6"', w: 6, h: 4 },
  { label: 'Visiting Card (3.5" × 2")', w: 3.5, h: 2 },
];

const PLOTTERS = [
  { id: "none", label: "None", price: 0 },
  { id: "rectangle", label: "Rectangle", price: 10 },
  { id: "rounded", label: "Rounded", price: 10 },
  { id: "round", label: "Round", price: 10 },
  { id: "oval", label: "Oval", price: 10 },
];

const LAMINATIONS = [
  { id: "none", name: "None", fullName: "No Lamination", price: 0 },
  { id: "gloss", name: "Gloss", fullName: "Gloss Lamination", price: 5 },
  { id: "matte", name: "Matte", fullName: "Matte Lamination", price: 5 },
  { id: "velvet", name: "Velvet", fullName: "Velvet Soft-Touch", price: 10 },
];

const STICKER_QTY_PRESETS = [100, 250, 500, 1000, 2500, 5000];
const SHEET_QTY_PRESETS = [5, 10, 25, 50, 100];

const DEFAULTS = {
  category: "sticker",
  sheetId: "13x19", // Always default to 13x19
  width: 2,
  height: 2,
  plotter: "rectangle",
  bleedRequired: false,
  margin: 0.25,
  gap: 0,
  stickerCount: 1000,
  sheetCount: 25,
  laminationId: "none",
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

function Section({ step, title, children }) {
  return (
    <section
      aria-labelledby={`calc-step-${step}`}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h3
        id={`calc-step-${step}`}
        className="flex items-center gap-3 text-base font-semibold text-slate-900"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
          {step}
        </span>
        {title}
      </h3>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function FieldLabel({ children, htmlFor, aside }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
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
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${ring} ${
        active
          ? "border-orange-600 bg-orange-50 text-orange-900"
          : "border-slate-300 text-slate-700 hover:border-slate-400"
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
      className={`grid gap-1 rounded-lg bg-slate-100 p-1 ${className}`}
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
            className={`rounded-md px-2.5 py-2 text-center text-sm font-medium transition-colors cursor-pointer ${ring} ${
              active
                ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className="block">{o.label}</span>
            {o.sub && (
              <span
                className={`block text-xs font-normal ${active ? "text-slate-500" : "text-slate-400"}`}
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

function RadioCard({ active, onClick, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`w-full p-3 rounded-lg border text-left transition-colors cursor-pointer ${ring} ${
        active
          ? "border-orange-600 bg-orange-50/60 ring-1 ring-orange-600"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

/** Displays Client Price by default; reveals A2V vendor cost ONLY on hover. */
function HoverA2VPrice({ clientDisplay, a2vDisplay, className = "" }) {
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

/* -------------------------------------------------------------------------- */
/*  Calculator                                                                */
/* -------------------------------------------------------------------------- */

export default function StickerCalculator({ product }) {
  const { addToQuote, clientInfo, updateClientInfo } = useQuote();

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

  // 1. Category & Sheet
  const [category, setCategory] = useState(DEFAULTS.category);
  const [selectedSheetId, setSelectedSheetId] = useState(DEFAULTS.sheetId);
  const [selectedSheetRateId, setSelectedSheetRateId] = useState("");

  // 2. Size
  const [stickerWidth, setStickerWidth] = useState(DEFAULTS.width);
  const [stickerHeight, setStickerHeight] = useState(DEFAULTS.height);

  // 3. Quantity
  const [calcMode, setCalcMode] = useState("stickers"); // 'stickers' | 'sheets'
  const [targetStickerCount, setTargetStickerCount] = useState(
    DEFAULTS.stickerCount,
  );
  const [targetSheetCount, setTargetSheetCount] = useState(DEFAULTS.sheetCount);

  // 4. Bleed & Border/Gap
  const [bleedRequired, setBleedRequired] = useState(DEFAULTS.bleedRequired);
  const [sideMargin, setSideMargin] = useState(DEFAULTS.margin);
  const [gap, setGap] = useState(DEFAULTS.gap);
  const [showAdvancedMargins, setShowAdvancedMargins] = useState(false);

  // 5. Plotter & Lamination
  const [plotter, setPlotter] = useState(DEFAULTS.plotter);
  const [selectedLaminationId, setSelectedLaminationId] = useState(
    DEFAULTS.laminationId,
  );

  // Explicit "Show Price" reveal trigger (updates live + highlights on click)
  const [priceHighlighted, setPriceHighlighted] = useState(false);
  const [yieldHighlighted, setYieldHighlighted] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Briefly highlight pieces/sheet count whenever product dimensions change
  useEffect(() => {
    setYieldHighlighted(true);
    const t = setTimeout(() => setYieldHighlighted(false), 900);
    return () => clearTimeout(t);
  }, [stickerWidth, stickerHeight]);

  // Filter sheet types from DB for active category + sheetSize
  const availableSheetTypes = useMemo(() => {
    return sheetRates.filter(
      (r) => r.category === category && r.sheetSize === selectedSheetId,
    );
  }, [sheetRates, category, selectedSheetId]);

  // Keep selectedSheetRateId valid when category or sheet size changes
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

  const activeSheetRateDoc = useMemo(
    () =>
      availableSheetTypes.find((r) => r._id === selectedSheetRateId) ||
      availableSheetTypes[0] ||
      null,
    [availableSheetTypes, selectedSheetRateId],
  );

  const resetAll = () => {
    setCategory(DEFAULTS.category);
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
  };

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

  // Compute yield + base sheet rate for both 13x19 and 12x18
  const sheetOptions = useMemo(() => {
    const selectedTypeName = activeSheetRateDoc?.sheetType;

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

      const rateDocForSize =
        sheetRates.find(
          (r) =>
            r.category === category &&
            r.sheetSize === sheet.id &&
            r.sheetType === selectedTypeName,
        ) ||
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

      return {
        ...sheet,
        best,
        sheetsForSize,
        hasClient,
        clientBase,
        a2vBase,
      };
    });
  }, [
    sheetRates,
    category,
    activeSheetRateDoc,
    stickerWidth,
    stickerHeight,
    sideMargin,
    gap,
    calcMode,
    targetStickerCount,
    targetSheetCount,
  ]);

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

    // 1. Sheet Slab Rate (Client vs A2V)
    const activeSlab = activeSheetRateDoc
      ? matchSlab(activeSheetRateDoc.slabs, sheetsNeeded)
      : null;
    const a2vSheetRate = activeSlab ? Number(activeSlab.a2vRate) || 0 : 0;
    const hasClientRate =
      activeSlab &&
      activeSlab.clientRate !== null &&
      activeSlab.clientRate !== undefined;
    const clientSheetRate = hasClientRate ? Number(activeSlab.clientRate) : 0;

    // 2. Bleed per sheet: 1-12 cuttings in 1 sheet => ₹3/sheet, 12+ cuttings in 1 sheet => ₹6/sheet
    const bleedPerSheet = bleedRequired ? (stickersPerSheet <= 12 ? 3 : 6) : 0;

    // 3. Plotter per sheet: ₹10 for any of the 4 plotters, ₹0 for None
    const activePlotter = PLOTTERS.find((p) => p.id === plotter) || PLOTTERS[0];
    const plotterPerSheet = activePlotter.price;

    // 4. Lamination per sheet: Gloss ₹5, Matte ₹5, Velvet ₹10, None ₹0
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
      sheetTypeName: activeSheetRateDoc?.sheetType || "Not Selected",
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

  const priceReady = !doesNotFit;
  const extraStickers =
    calculation.actualStickers - calculation.requestedStickers;
  const categoryLabel =
    CATEGORIES.find((c) => c.id === category)?.label || "Sticker";

  const swapSize = () => {
    setStickerWidth(stickerHeight);
    setStickerHeight(stickerWidth);
  };

  const handleShowPriceClick = () => {
    setPriceHighlighted(true);
    const el = document.getElementById("quote-summary");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    setTimeout(() => setPriceHighlighted(false), 1200);
  };

  const handleAddToQuote = () => {
    if (doesNotFit) return;
    if (clientName || clientPhone) {
      updateClientInfo({ clientName, phone: clientPhone });
    }

    const customProduct = {
      id: product?.id || `${category}-custom-${Date.now()}`,
      code: product?.code || `${category.toUpperCase()}-CALC`,
      name: `${categoryLabel} (${stickerWidth}" × ${stickerHeight}" · ${calculation.sheetTypeName})`,
      slug: product?.slug || "custom-sticker-calculator",
      unitName: "Pieces",
      image: product?.image || "/src/assets/images/categories (9).webp",
    };

    const selectedOpts = {
      Category: categoryLabel,
      "Sheet Size": `${activeSheetDef.name} (${orientation})`,
      "Sheet Type": calculation.sheetTypeName,
      "Piece Size": `${stickerWidth}" × ${stickerHeight}"`,
      "Pieces per Sheet": `${currentYield.total} pcs (${currentYield.cols} cols × ${currentYield.rows} rows)`,
      "Total Sheets": `${calculation.sheetsNeeded} Sheets`,
      Bleed: bleedRequired
        ? `Required (+₹${calculation.bleedPerSheet}/sheet)`
        : "Not Required",
      Plotter:
        calculation.activePlotter.price > 0
          ? `${calculation.activePlotter.label} (+₹10/sheet)`
          : "None",
      Lamination:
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

      generateStickerQuotationPdf({
        productName: `${categoryLabel} — ${calculation.sheetTypeName}`,
        sheetName: activeSheetDef.name,
        stickerWidth,
        stickerHeight,
        shape: calculation.activePlotter.label,
        materialName: calculation.sheetTypeName,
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

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Stickers, Labels & Card Sheet Calculator
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pick a category, choose your sheet type & size (default 13"×19"),
            set dimensions, bleed, plotter & lamination.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50 cursor-pointer ${ring}`}
        >
          <FiRotateCcw className="h-4 w-4" />
          Start over
        </button>
      </header>

      {/* Top 3 Categories */}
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
              <div className="relative h-60 w-full overflow-hidden bg-slate-100">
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
        {/*  Left Column: Inputs                                                */}
        {/* ------------------------------------------------------------------ */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Sheet Type & Sheet Size */}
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

            <div>
              <FieldLabel aside="Hover sheet amount for A2V rate">
                Sheet Size
              </FieldLabel>
              <div
                role="radiogroup"
                aria-label="Sheet size"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {sheetOptions.map((sheet) => {
                  const active = selectedSheetId === sheet.id;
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
                      onClick={() => setSelectedSheetId(sheet.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-slate-900">
                            {sheet.shortName}
                          </span>
                          {sheet.id === "13x19" && (
                            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white">
                              Default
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
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-sm">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition-all duration-300 ${
                            sheet.best > 0
                              ? yieldHighlighted
                                ? "bg-orange-600 text-white ring-2 ring-orange-400 shadow-sm scale-105"
                                : active
                                  ? "bg-orange-100 text-orange-900 border border-orange-300"
                                  : "bg-amber-50 text-amber-900 border border-amber-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {sheet.best > 0 ? (
                            <>
                              <span>{sheet.best}</span>
                              <span className="font-semibold">
                                {unitLabel}/sheet
                              </span>
                            </>
                          ) : (
                            <span>Doesn’t fit</span>
                          )}
                        </span>
                        <span className="font-bold text-orange-800 tabular-nums">
                          <HoverA2VPrice
                            clientDisplay={
                              sheet.hasClient
                                ? `${rupee(sheet.clientBase)}/sheet`
                                : "Not set"
                            }
                            a2vDisplay={`A2V: ${rupee(sheet.a2vBase)}/sheet`}
                          />
                        </span>
                      </div>
                    </RadioCard>
                  );
                })}
              </div>
            </div>
          </Section>

          {/* 2. Common Sizes & Custom Sizes */}
          <Section step={2} title="Common & custom sizes">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                Common sizes
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_SIZES.map((p) => (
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
                label="Custom Width"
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
                label="Custom Height"
                unit="inches"
                value={stickerHeight}
                onChange={setStickerHeight}
                step={0.25}
                min={0.5}
                max={19}
              />
            </div>
          </Section>

          {/* 3. Quantity */}
          <Section step={3} title="Quantity">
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
              <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                That’s{" "}
                <strong className="font-semibold">
                  {calculation.sheetsNeeded} sheets
                </strong>{" "}
                at {calculation.stickersPerSheet} per sheet, so{" "}
                <strong className="font-semibold">
                  {calculation.actualStickers.toLocaleString("en-IN")} pcs
                </strong>{" "}
                will be printed
                {calcMode === "stickers" && extraStickers > 0
                  ? ` (${extraStickers} more than requested)`
                  : ""}
                .
              </p>
            )}
          </Section>

          {/* 4. Bleed + Border & Gap */}
          <Section step={4} title="Bleed, border & gap">
            <div>
              <FieldLabel aside="1–12 cuttings/sheet: ₹3/sheet · 12+ cuttings/sheet: ₹6/sheet">
                Bleed
              </FieldLabel>
              <Segmented
                label="Bleed"
                value={bleedRequired ? "required" : "not_required"}
                onChange={(v) => {
                  const isReq = v === "required";
                  setBleedRequired(isReq);
                  if (isReq) setPlotter("none");
                }}
                options={[
                  {
                    value: "not_required",
                    label: "Not Required",
                    sub: "₹0 / sheet",
                  },
                  {
                    value: "required",
                    label: "Required",
                    sub: `+₹${calculation.stickersPerSheet <= 12 ? 3 : 6} / sheet`,
                  },
                ]}
              />
            </div>

            <div className="border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setShowAdvancedMargins(!showAdvancedMargins)}
                aria-expanded={showAdvancedMargins}
                aria-controls="spacing-panel"
                className={`flex w-full items-center justify-between gap-3 rounded-md text-left cursor-pointer ${ring}`}
              >
                <span className="text-sm font-medium text-slate-700">
                  Border and gap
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
                    <p className="mt-1.5 text-xs text-slate-500">
                      A 0.125" (3 mm) gap leaves room for kiss-cutting.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Section>

          {/* 5. Plotter & Lamination */}
          <Section step={5} title="Plotter & lamination">
            <div>
              <FieldLabel
                aside={
                  bleedRequired
                    ? "Disabled when Bleed is Required"
                    : "Any plotter: +₹10 / sheet"
                }
              >
                Plotter
              </FieldLabel>
              <div
                role="radiogroup"
                aria-label="Plotter"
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
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-2.5 py-2.5 text-xs font-medium transition-colors ${ring} ${
                        bleedRequired
                          ? "border-slate-200 bg-slate-50 text-slate-400 opacity-50 cursor-not-allowed"
                          : active
                            ? "border-orange-600 bg-orange-50/60 text-orange-900 ring-1 ring-orange-600 cursor-pointer"
                            : "border-slate-200 text-slate-700 hover:border-slate-300 cursor-pointer"
                      }`}
                    >
                      <ShapeIcon shape={p.id} />
                      <span>{p.label}</span>
                      <span className="text-[11px] font-normal text-slate-500">
                        {p.price > 0 ? `+₹${p.price}/sh` : "₹0"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <FieldLabel aside="Click to apply per-sheet lamination">
                Lamination
              </FieldLabel>
              <Segmented
                label="Lamination"
                value={selectedLaminationId}
                onChange={setSelectedLaminationId}
                options={LAMINATIONS.map((l) => ({
                  value: l.id,
                  label: l.name,
                  sub: l.price > 0 ? `+₹${l.price}/sheet` : "₹0",
                }))}
              />
            </div>

            <button
              type="button"
              onClick={handleShowPriceClick}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer ${ring}`}
            >
              Show / Update Quote Price
            </button>
          </Section>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/*  Right Column: Live layout + quote                                  */}
        {/* ------------------------------------------------------------------ */}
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

          <div
            id="quote-summary"
            className={`rounded-xl border bg-white p-5 sm:p-6 transition-all ${
              priceHighlighted
                ? "border-orange-500 ring-2 ring-orange-500/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Quote</h3>
              <span className="text-xs text-slate-400">
                Hover price for A2V cost
              </span>
            </div>

            {!calculation.hasClientRate && activeSheetRateDoc && (
              <div className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                Client sheet rate is not set in Admin for this slab — showing
                add-ons only (hover to see A2V cost).
              </div>
            )}

            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-bold tabular-nums tracking-tight text-slate-900">
                  {priceReady ? (
                    <HoverA2VPrice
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

            {priceReady && (
              <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    Sheet ({calculation.sheetTypeName})
                    <span className="block text-xs text-slate-400">
                      {activeSheetDef.shortName} · Slab{" "}
                      {calculation.activeSlab?.label || "—"}
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    <HoverA2VPrice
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
                    <dt className="text-slate-600">Bleed (Required)</dt>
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
                      Plotter ({calculation.activePlotter.label})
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
                      Lamination ({calculation.lam.name})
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
                  <dt className="text-slate-600">Subtotal (Client)</dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    <HoverA2VPrice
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

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleAddToQuote}
                disabled={doesNotFit}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer ${ring}`}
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
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf || doesNotFit}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${ring}`}
              >
                {pdfSuccess ? (
                  <>
                    <FiCheckCircle className="h-4 w-4 text-emerald-600" />
                    Quotation downloaded
                  </>
                ) : isGeneratingPdf ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
                    Generating PDF…
                  </>
                ) : (
                  <>
                    <FiDownload className="h-4 w-4" />
                    Download quotation (PDF)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bar */}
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
    </div>
  );
}
