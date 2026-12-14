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
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import StickerSheetPreview from "./StickerSheetPreview";
import { generateStickerQuotationPdf } from "@/lib/generateQuotationPdf";

/* -------------------------------------------------------------------------- */
/*  Data                                                                      */
/* -------------------------------------------------------------------------- */

const SHEET_SIZES = [
  {
    id: "12x18",
    name: '12" × 18" Sheet',
    width: 18,
    height: 12,
    shortName: '12"×18"',
    desc: 'Standard digital sheet (printable ~11.5" × 17.5")',
  },
  {
    id: "13x19",
    name: '13" × 19" Sheet',
    width: 19,
    height: 13,
    shortName: '13"×19"',
    desc: 'Large digital sheet (printable ~12.5" × 18.5")',
  },
];

// Extra cost per sheet for the larger sheet size
const SHEET_SURCHARGE = { "13x19": 8 };

const PRESET_SIZES = [
  { label: 'Half A4 / A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
  { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
  { label: '2" × 2"', w: 2, h: 2, popular: true },
  { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
  { label: '3" × 3"', w: 3, h: 3, popular: true },
  { label: '2" × 3"', w: 3, h: 2 },
  { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
  { label: '3" × 4"', w: 4, h: 3 },
  { label: '4" × 6"', w: 6, h: 4 },
];

const SHAPES = [
  { id: "rectangle", label: "Rectangle" },
  { id: "rounded", label: "Rounded" },
  { id: "round", label: "Round" },
  { id: "oval", label: "Oval" },
];

const STICKER_MATERIALS = [
  {
    id: "chromo",
    name: "Chromo / Mirror Coat (Paper)",
    ratePerSheet: 35,
    image: "/products/stickers/chromo.jpg",
    desc: "Cost-effective, smooth glossy paper base, great for product packaging & boxes.",
  },
  {
    id: "vinyl-gloss",
    name: "Vinyl White Gloss (Waterproof)",
    ratePerSheet: 55,
    image: "/products/stickers/vinyl-gloss.jpg",
    desc: "Tear-proof, weather & water resistant, vibrant gloss finish.",
  },
  {
    id: "vinyl-matte",
    name: "Vinyl White Matte (Waterproof)",
    ratePerSheet: 55,
    image: "/products/stickers/vinyl-matte.jpg",
    desc: "Premium non-reflective matte finish, water & scratch resistant.",
  },
  {
    id: "transparent",
    name: "Transparent / Clear Vinyl",
    ratePerSheet: 65,
    image: "/products/stickers/transparent.jpg",
    desc: "See-through clear adhesive background for bottles & jars.",
  },
  {
    id: "kraft",
    name: "Kraft Brown Paper Sticker",
    ratePerSheet: 45,
    image: "/products/stickers/kraft.jpg",
    desc: "Rustic eco-friendly organic vintage look.",
  },
];

const LAMINATIONS = [
  { id: "none", name: "None", fullName: "No Lamination", price: 0 },
  { id: "gloss", name: "Gloss", fullName: "Gloss Lamination", price: 10 },
  { id: "matte", name: "Matte", fullName: "Matte Lamination", price: 10 },
  { id: "velvet", name: "Velvet", fullName: "Velvet Soft-Touch", price: 18 },
];

const STICKER_QTY_PRESETS = [100, 250, 500, 1000, 2500, 5000];
const SHEET_QTY_PRESETS = [5, 10, 25, 50, 100];

const DEFAULTS = {
  sheetId: "12x18",
  width: 2,
  height: 2,
  shape: "rectangle",
  margin: 0.25,
  gap: 0,
  stickerCount: 1000,
  sheetCount: 25,
  materialId: "chromo",
  laminationId: "none",
};

const rupee = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

/** Grid fit of identical stickers on a sheet. Pure, shared by every layout calc. */
function computeYield(sheetW, sheetH, stickerW, stickerH, margin, gap) {
  const sW = Number(sheetW) || 18;
  const sH = Number(sheetH) || 12;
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

  return { cols, rows, total: cols * rows, printableW, printableH, usedW, usedH };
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
      <div className="mt-5 space-y-6">{children}</div>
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
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${ring} ${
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
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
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
            className={`rounded-md px-2.5 py-2 text-center text-sm font-medium transition-colors ${ring} ${
              active
                ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span className="block">{o.label}</span>
            {o.sub && (
              <span className={`block text-xs font-normal ${active ? "text-slate-500" : "text-slate-400"}`}>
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
      className={`w-full rounded-lg border p-4 text-left transition-colors ${ring} ${
        active
          ? "border-orange-600 bg-orange-50/60 ring-1 ring-orange-600"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

/** Number input with big − / + buttons. Empty while typing, clamped on blur. */
function Stepper({ id, label, unit, value, onChange, step, min, max = Infinity, integer = false, suffix }) {
  const parse = integer ? (v) => parseInt(v, 10) : (v) => parseFloat(v);
  const current = parse(value);
  const clamp = (n) => Math.max(min, Math.min(max, Number(n.toFixed(3))));
  const nudge = (d) => onChange(clamp((Number.isNaN(current) ? min : current) + d));

  const btn =
    "flex h-11 w-11 shrink-0 items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-30";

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
          onChange={(e) => onChange(e.target.value === "" ? "" : parse(e.target.value))}
          onBlur={() => onChange(Number.isNaN(current) ? min : clamp(current))}
          className="w-full min-w-0 bg-transparent text-center text-base font-semibold tabular-nums text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {suffix && (
          <span className="pointer-events-none flex items-center pr-2 text-sm text-slate-400">{suffix}</span>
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
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
      {shape === "rectangle" && <rect x="3.5" y="6" width="17" height="12" {...common} />}
      {shape === "rounded" && <rect x="3.5" y="6" width="17" height="12" rx="4" {...common} />}
      {shape === "round" && <circle cx="12" cy="12" r="8" {...common} />}
      {shape === "oval" && <ellipse cx="12" cy="12" rx="9" ry="6" {...common} />}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Calculator                                                                */
/* -------------------------------------------------------------------------- */

export default function StickerCalculator({ product }) {
  const { addToQuote, clientInfo, updateClientInfo } = useQuote();

  // Client details & quotation
  const [clientName, setClientName] = useState(clientInfo?.clientName || "");
  const [clientPhone, setClientPhone] = useState(clientInfo?.phone || "");
  const [manualDiscount, setManualDiscount] = useState("");
  const [discountMode, setDiscountMode] = useState("amount"); // 'amount' | 'percent'
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);

  useEffect(() => {
    if (clientInfo?.clientName && !clientName) {
      setClientName(clientInfo.clientName);
    }
    if (clientInfo?.phone && !clientPhone) {
      setClientPhone(clientInfo.phone);
    }
  }, [clientInfo]);

  // Sheet
  const [selectedSheetId, setSelectedSheetId] = useState(DEFAULTS.sheetId);

  // One sticker
  const [stickerWidth, setStickerWidth] = useState(DEFAULTS.width);
  const [stickerHeight, setStickerHeight] = useState(DEFAULTS.height);
  const [shape, setShape] = useState(DEFAULTS.shape);

  // Spacing
  const [sideMargin, setSideMargin] = useState(DEFAULTS.margin);
  const [gap, setGap] = useState(DEFAULTS.gap);
  const [showAdvancedMargins, setShowAdvancedMargins] = useState(false);

  // Quantity
  const [calcMode, setCalcMode] = useState("stickers"); // 'stickers' | 'sheets'
  const [targetStickerCount, setTargetStickerCount] = useState(DEFAULTS.stickerCount);
  const [targetSheetCount, setTargetSheetCount] = useState(DEFAULTS.sheetCount);

  // Material & finish
  const [selectedMaterialId, setSelectedMaterialId] = useState(DEFAULTS.materialId);
  const [selectedLaminationId, setSelectedLaminationId] = useState(DEFAULTS.laminationId);

  const [addedSuccess, setAddedSuccess] = useState(false);

  const resetAll = () => {
    setSelectedSheetId(DEFAULTS.sheetId);
    setStickerWidth(DEFAULTS.width);
    setStickerHeight(DEFAULTS.height);
    setShape(DEFAULTS.shape);
    setSideMargin(DEFAULTS.margin);
    setGap(DEFAULTS.gap);
    setCalcMode("stickers");
    setTargetStickerCount(DEFAULTS.stickerCount);
    setTargetSheetCount(DEFAULTS.sheetCount);
    setSelectedMaterialId(DEFAULTS.materialId);
    setSelectedLaminationId(DEFAULTS.laminationId);
    setManualDiscount("");
    setDiscountMode("amount");
  };

  // Active sheet dimensions & auto-selected orientation for maximum stickers/sheet
  const activeSheetDef = SHEET_SIZES.find((s) => s.id === selectedSheetId) || SHEET_SIZES[0];

  const bestFitInfo = useMemo(() => {
    const landscape = computeYield(activeSheetDef.width, activeSheetDef.height, stickerWidth, stickerHeight, sideMargin, gap);
    const portrait = computeYield(activeSheetDef.height, activeSheetDef.width, stickerWidth, stickerHeight, sideMargin, gap);
    return {
      landscapeTotal: landscape.total,
      portraitTotal: portrait.total,
      bestOrientation: landscape.total >= portrait.total ? "landscape" : "portrait",
      maxYield: Math.max(landscape.total, portrait.total),
    };
  }, [activeSheetDef, stickerWidth, stickerHeight, sideMargin, gap]);

  const orientation = bestFitInfo.bestOrientation;
  const sheetWidth = orientation === "landscape" ? activeSheetDef.width : activeSheetDef.height;
  const sheetHeight = orientation === "landscape" ? activeSheetDef.height : activeSheetDef.width;

  // Stickers per sheet in the auto-selected orientation
  const currentYield = useMemo(
    () => computeYield(sheetWidth, sheetHeight, stickerWidth, stickerHeight, sideMargin, gap),
    [sheetWidth, sheetHeight, stickerWidth, stickerHeight, sideMargin, gap],
  );

  // Best yield + indicative cost per sticker for each sheet size (helps pick 12x18 vs 13x19)
  const sheetOptions = useMemo(() => {
    const material = STICKER_MATERIALS.find((m) => m.id === selectedMaterialId) || STICKER_MATERIALS[0];
    const lam = LAMINATIONS.find((l) => l.id === selectedLaminationId) || LAMINATIONS[0];
    return SHEET_SIZES.map((sheet) => {
      const l = computeYield(sheet.width, sheet.height, stickerWidth, stickerHeight, sideMargin, gap);
      const p = computeYield(sheet.height, sheet.width, stickerWidth, stickerHeight, sideMargin, gap);
      const best = Math.max(l.total, p.total);
      const sheetCost = material.ratePerSheet + lam.price + (SHEET_SURCHARGE[sheet.id] || 0);
      return { ...sheet, best, perSticker: best > 0 ? sheetCost / best : null };
    });
  }, [stickerWidth, stickerHeight, sideMargin, gap, selectedMaterialId, selectedLaminationId]);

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

    const material =
      STICKER_MATERIALS.find((m) => m.id === selectedMaterialId) || STICKER_MATERIALS[0];
    const lam = LAMINATIONS.find((l) => l.id === selectedLaminationId) || LAMINATIONS[0];

    // Sheet rate
    const sheetSurcharge = SHEET_SURCHARGE[selectedSheetId] || 0;
    const costPerSheet = material.ratePerSheet + lam.price + sheetSurcharge;

    const baseTotal = sheetsNeeded * costPerSheet;

    let discountAmount = 0;
    let effectiveDiscountPct = 0;
    const isManualDiscount = manualDiscount !== "" && !isNaN(Number(manualDiscount));

    if (isManualDiscount) {
      const numDisc = Math.max(0, Number(manualDiscount));
      discountAmount =
        discountMode === "percent"
          ? Math.round((baseTotal * Math.min(100, numDisc)) / 100)
          : Math.min(baseTotal, numDisc);
      effectiveDiscountPct =
        baseTotal > 0 ? Math.round((discountAmount / baseTotal) * 100) : 0;
    }

    const totalAmount = Math.max(0, Math.round(baseTotal - discountAmount));
    const pricePerSticker =
      actualStickers > 0 ? (totalAmount / actualStickers).toFixed(2) : 0;
    const effectiveSheetCost =
      sheetsNeeded > 0 ? (totalAmount / sheetsNeeded).toFixed(2) : 0;

    return {
      sheetsNeeded,
      actualStickers,
      requestedStickers,
      stickersPerSheet,
      costPerSheet,
      sheetSurcharge,
      baseTotal,
      discountPct: effectiveDiscountPct,
      discountAmount,
      isManualDiscount,
      totalAmount,
      pricePerSticker,
      effectiveSheetCost,
      material,
      lam,
    };
  }, [
    currentYield,
    calcMode,
    targetStickerCount,
    targetSheetCount,
    selectedMaterialId,
    selectedLaminationId,
    selectedSheetId,
    manualDiscount,
    discountMode,
  ]);

  const priceReady = !doesNotFit;
  const extraStickers = calculation.actualStickers - calculation.requestedStickers;

  const swapSize = () => {
    setStickerWidth(stickerHeight);
    setStickerHeight(stickerWidth);
  };

  // Add to Quote
  const handleAddToQuote = () => {
    if (doesNotFit) return;
    if (clientName || clientPhone) {
      updateClientInfo({ clientName, phone: clientPhone });
    }

    const customProduct = {
      id: product?.id || `sticker-custom-${Date.now()}`,
      code: product?.code || "STK-CALC",
      name: `Custom Sticker (${stickerWidth}" × ${stickerHeight}" ${shape.toUpperCase()})`,
      slug: product?.slug || "custom-sticker-calculator",
      unitName: "Stickers",
      image: product?.image || "/src/assets/images/categories (9).webp",
    };

    const selectedOpts = {
      "Sticker Size": `${stickerWidth}" × ${stickerHeight}"`,
      "Sheet Size": `${activeSheetDef.name} (${orientation})`,
      Shape: shape.toUpperCase(),
      "Stickers per Sheet": `${currentYield.total} pcs (${currentYield.cols} cols × ${currentYield.rows} rows)`,
      "Total Sheets": `${calculation.sheetsNeeded} Sheets`,
      Material: calculation.material.name,
      Lamination: calculation.lam.fullName,
      "Bleed Gap": `${gap}"`,
      "Side Margin": `${sideMargin}"`,
      "Cost Per Sticker": `₹${calculation.pricePerSticker}`,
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
      unitPrice: Number(calculation.pricePerSticker),
      optionsAdjustments: [],
      gstRate: 0,
      gstAmount: 0,
    };

    addToQuote(customProduct, selectedOpts, calculation.actualStickers, calcData);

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
        productName: product?.name || "Custom Stickers & Labels",
        sheetName: activeSheetDef.name,
        stickerWidth,
        stickerHeight,
        shape: shape.charAt(0).toUpperCase() + shape.slice(1),
        materialName: calculation.material.name,
        laminationName: calculation.lam.fullName,
        sheetsNeeded: calculation.sheetsNeeded,
        actualStickers: calculation.actualStickers,
        stickersPerSheet: calculation.stickersPerSheet,
        costPerSheet: calculation.costPerSheet,
        grossSubtotal: calculation.baseTotal,
        validDiscount: calculation.discountAmount,
        totalAmount: calculation.totalAmount,
        pricePerSticker: calculation.pricePerSticker,
        clientInfo: {
          clientName: clientName.trim() || clientInfo?.clientName || "Walk-in Client",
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
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sticker quote calculator</h2>
          <p className="mt-1 text-sm text-slate-600">
            Set the sticker size, pick a sheet and material, then add the price to a quote. The price on the right
            updates as you go.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50 ${ring}`}
        >
          <FiRotateCcw className="h-4 w-4" />
          Start over
        </button>
      </header>

      {doesNotFit && (
        <div role="alert" className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="font-semibold">This sticker doesn’t fit on the {activeSheetDef.shortName} sheet.</strong>{" "}
            Reduce the sticker size or the border, or pick the other sheet. No price is shown until it fits.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ------------------------------------------------------------------ */}
        {/*  Inputs                                                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Sticker */}
          <Section step={1} title="Sticker size">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Common sizes</p>
              <div className="flex flex-wrap gap-2">
                {PRESET_SIZES.map((p) => (
                  <Chip
                    key={p.label}
                    active={Number(stickerWidth) === p.w && Number(stickerHeight) === p.h}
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

            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3">
              <Stepper
                id="sticker-width"
                label="Width"
                unit="inches"
                value={stickerWidth}
                onChange={setStickerWidth}
                step={0.25}
                min={0.5}
                max={18}
              />
              <button
                type="button"
                onClick={swapSize}
                aria-label="Swap width and height"
                title="Swap width and height"
                className={`flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 ${ring}`}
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
                max={18}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                Shape <span className="font-normal text-slate-400">(for the preview and quote, doesn’t change the price)</span>
              </p>
              <div role="radiogroup" aria-label="Sticker shape" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SHAPES.map((s) => {
                  const active = shape === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setShape(s.id)}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${ring} ${
                        active
                          ? "border-orange-600 bg-orange-50/60 text-orange-900 ring-1 ring-orange-600"
                          : "border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <ShapeIcon shape={s.id} />
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </Section>

          {/* 2. Sheet */}
          <Section step={2} title="Sheet and layout">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Sheet size</p>
              <div role="radiogroup" aria-label="Sheet size" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sheetOptions.map((sheet) => {
                  const active = selectedSheetId === sheet.id;
                  return (
                    <RadioCard key={sheet.id} active={active} onClick={() => setSelectedSheetId(sheet.id)}>
                      <span className="flex items-center justify-between">
                        <span className="text-lg font-semibold text-slate-900">{sheet.shortName}</span>
                        {active && <FiCheck className="h-4 w-4 text-orange-700" aria-hidden="true" />}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">{sheet.desc}</span>
                      <span className="mt-3 block text-sm font-medium text-slate-900">
                        {sheet.best > 0 ? (
                          <>
                            {sheet.best} per sheet
                            <span className="font-normal text-slate-500"> · about ₹{sheet.perSticker.toFixed(2)} each</span>
                          </>
                        ) : (
                          <span className="text-rose-700">Sticker doesn’t fit</span>
                        )}
                      </span>
                    </RadioCard>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={() => setShowAdvancedMargins(!showAdvancedMargins)}
                aria-expanded={showAdvancedMargins}
                aria-controls="spacing-panel"
                className={`flex w-full items-center justify-between gap-3 rounded-md text-left ${ring}`}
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
                <div id="spacing-panel" className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                    <p className="mt-1.5 text-xs text-slate-500">Standard is 0.25" (about 6 mm).</p>
                  </div>
                  <div>
                    <Stepper
                      id="sticker-gap"
                      label="Gap between stickers"
                      unit="inches"
                      value={gap}
                      onChange={setGap}
                      step={0.025}
                      min={0}
                      max={1}
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[0, 0.125, 0.25].map((g) => (
                        <Chip key={g} active={Number(gap) === g} onClick={() => setGap(g)}>
                          {g === 0 ? "None" : `${g}"`}
                        </Chip>
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500">A 0.125" (3 mm) gap leaves room for kiss-cutting.</p>
                  </div>
                </div>
              )}
            </div>
          </Section>

          {/* 3. Material */}
          <Section step={3} title="Material and finish">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Material</p>
              <div role="radiogroup" aria-label="Sticker material" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {STICKER_MATERIALS.map((mat) => {
                  const active = selectedMaterialId === mat.id;
                  return (
                    <RadioCard key={mat.id} active={active} onClick={() => setSelectedMaterialId(mat.id)}>
                      <span className="flex gap-3">
                        <img
                          src={mat.image}
                          alt=""
                          loading="lazy"
                          className="h-14 w-14 shrink-0 rounded-md bg-slate-100 object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-snug text-slate-900">{mat.name}</span>
                          <span className="mt-0.5 block text-sm font-medium text-orange-800">
                            {rupee(mat.ratePerSheet)} per sheet
                          </span>
                        </span>
                      </span>
                      <span className="mt-2 block text-xs leading-relaxed text-slate-500">{mat.desc}</span>
                    </RadioCard>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Lamination</p>
              <Segmented
                label="Lamination"
                value={selectedLaminationId}
                onChange={setSelectedLaminationId}
                options={LAMINATIONS.map((l) => ({
                  value: l.id,
                  label: l.name,
                  sub: l.price > 0 ? `+₹${l.price}/sheet` : undefined,
                }))}
              />
            </div>
          </Section>

          {/* 4. Quantity */}
          <Section step={4} title="Quantity">
            <Segmented
              label="How do you want to enter the quantity?"
              value={calcMode}
              onChange={setCalcMode}
              options={[
                { value: "stickers", label: "By sticker count" },
                { value: "sheets", label: "By sheet count" },
              ]}
            />

            {calcMode === "stickers" ? (
              <div className="space-y-3">
                <Stepper
                  id="sticker-count"
                  label="Stickers needed"
                  value={targetStickerCount}
                  onChange={setTargetStickerCount}
                  step={100}
                  min={50}
                  integer
                  suffix="pcs"
                />
                <div className="flex flex-wrap gap-2">
                  {STICKER_QTY_PRESETS.map((q) => (
                    <Chip key={q} active={Number(targetStickerCount) === q} onClick={() => setTargetStickerCount(q)}>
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
                    <Chip key={q} active={Number(targetSheetCount) === q} onClick={() => setTargetSheetCount(q)}>
                      {q}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {priceReady && (
              <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                That’s <strong className="font-semibold">{calculation.sheetsNeeded} sheets</strong> at{" "}
                {calculation.stickersPerSheet} per sheet, so{" "}
                <strong className="font-semibold">{calculation.actualStickers.toLocaleString("en-IN")} stickers</strong>{" "}
                will be printed
                {calcMode === "stickers" && extraStickers > 0 ? ` (${extraStickers} more than requested)` : ""}.
              </p>
            )}
          </Section>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/*  Live layout + quote                                                */}
        {/* ------------------------------------------------------------------ */}
        <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-5  lg:overflow-y-auto lg:pr-1">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Sheet layout</h3>
              <p className="text-sm tabular-nums text-slate-600">
                {currentYield.cols} × {currentYield.rows} ={" "}
                <strong className="font-semibold text-slate-900">{currentYield.total} per sheet</strong>
              </p>
            </div>
            <StickerSheetPreview
              sheetWidth={sheetWidth}
              sheetHeight={sheetHeight}
              stickerWidth={stickerWidth}
              stickerHeight={stickerHeight}
              sideMargin={sideMargin}
              gap={gap}
              shape={shape}
            />
            <p className="mt-3 text-xs text-slate-500">
              Area used {currentYield.usedW.toFixed(2)}" × {currentYield.usedH.toFixed(2)}" of{" "}
              {currentYield.printableW.toFixed(2)}" × {currentYield.printableH.toFixed(2)}" printable.
            </p>
          </div>

          <div id="quote-summary" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-slate-900">Quote</h3>

            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-bold tabular-nums tracking-tight text-slate-900">
                  {priceReady ? rupee(calculation.totalAmount) : "—"}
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
                    ₹{calculation.pricePerSticker}
                  </span>
                  per sticker
                </p>
              )}
            </div>

            {priceReady && (
              <>
                <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">
                      Sheets
                      <span className="block text-xs text-slate-400">
                        {calculation.material.name.split("(")[0].trim()}
                        {calculation.lam.price > 0 ? ` + ${calculation.lam.name.toLowerCase()} lamination` : ""}
                        {calculation.sheetSurcharge > 0 ? " + large sheet" : ""}
                      </span>
                    </dt>
                    <dd className="text-right tabular-nums text-slate-900">
                      {calculation.sheetsNeeded} × {rupee(calculation.costPerSheet)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Stickers</dt>
                    <dd className="text-right tabular-nums text-slate-900">
                      {calculation.actualStickers.toLocaleString("en-IN")}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">Subtotal</dt>
                    <dd className="text-right tabular-nums text-slate-900">{rupee(calculation.baseTotal)}</dd>
                  </div>
                  {calculation.discountAmount > 0 && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-600">Discount</dt>
                      <dd className="text-right tabular-nums text-emerald-700">− {rupee(calculation.discountAmount)}</dd>
                    </div>
                  )}
                </dl>
              </>
            )}

            {/* Discount */}
            <div className="mt-5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="discount-input" className="text-sm font-medium text-slate-700">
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
                    max={discountMode === "percent" ? 100 : calculation.baseTotal}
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
                    className={`rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 ${ring}`}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Client */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-sm font-medium text-slate-700">Client (shown on the quotation PDF)</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="client-name" className="mb-1 block text-xs text-slate-500">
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
                  <label htmlFor="client-phone" className="mb-1 block text-xs text-slate-500">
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
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 disabled:cursor-not-allowed disabled:bg-slate-300 ${ring}`}
              >
                {addedSuccess ? (
                  <>
                    <FiCheckCircle className="h-4 w-4" />
                    Added to quote
                  </>
                ) : (
                  <>
                    <FiPlus className="h-4 w-4" />
                    Add to quote{priceReady ? ` · ${rupee(calculation.totalAmount)}` : ""}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf || doesNotFit}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 ${ring}`}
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
              <p role="status" aria-live="polite" className="sr-only">
                {addedSuccess ? "Added to quote." : ""}
                {pdfSuccess ? "Quotation downloaded." : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phone / tablet: keep the price in view */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900">
            {priceReady ? rupee(calculation.totalAmount) : "—"}
          </p>
          {priceReady && (
            <p className="text-xs text-slate-500">
              ₹{calculation.pricePerSticker} per sticker · {calculation.sheetsNeeded} sheets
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