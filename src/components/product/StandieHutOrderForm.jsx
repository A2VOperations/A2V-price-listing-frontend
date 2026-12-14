import React, { useState, useMemo } from "react";
import {
  FiMaximize2,
  FiShoppingBag,
  FiDownload,
  FiCheckCircle,
  FiCheck,
  FiCopy,
  FiMessageCircle,
  FiRotateCcw,
  FiAlertCircle,
  FiMinus,
  FiPlus,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import StandieHutPreview from "./StandieHutPreview";
import { generateStandieHutQuotationPdf } from "@/lib/generateQuotationPdf";

/* ----------------------------- Constants ----------------------------- */

const LIMITS = {
  width: { min: 1, max: 10, def: 2 },
  height: { min: 1.5, max: 12, def: 3 },
  leg: { min: 0, max: 2, def: 1 },
};

const SIZE_PRESETS = [
  { width: 2, height: 3, label: "2 × 3 ft", tag: "Compact" },
  { width: 2.5, height: 3, label: "2.5 × 3 ft", tag: "Small" },
  { width: 3, height: 4, label: "3 × 4 ft", tag: "Popular" },
  { width: 3, height: 5, label: "3 × 5 ft", tag: "Tall" },
  { width: 3, height: 6, label: "3 × 6 ft", tag: "High visibility" },
  { width: 3.5, height: 5, label: "3.5 × 5 ft", tag: "Wide and tall" },
  { width: 3.5, height: 6, label: "3.5 × 6 ft", tag: "Largest" },
];

const FRAME_OPTIONS = {
  "iron-3kg": {
    id: "iron-3kg",
    name: "Iron Frame - Light (3 kg)",
    short: "Iron 3 kg",
    badge: "Light duty",
    defaultRate: 35,
    description: "3 kg square MS iron pipe, A-frame with top hinges.",
    allowedMedia: ["star-flex"],
  },
  "iron-5kg": {
    id: "iron-5kg",
    name: "Iron Frame - Heavy (5 kg)",
    short: "Iron 5 kg",
    badge: "Heavy duty",
    defaultRate: 50,
    description: "5 kg solid MS iron pipe for windy shopfronts and exhibitions.",
    allowedMedia: ["star-flex"],
  },
  wooden: {
    id: "wooden",
    name: "Wooden Timber Frame",
    short: "Wooden",
    badge: "Classic wood",
    defaultRate: 20,
    description: "Polished wooden battens in a traditional A-board easel shape.",
    allowedMedia: ["normal-flex", "star-flex"],
  },
};

const MEDIA_CATALOG = {
  "normal-flex": {
    id: "normal-flex",
    name: "Normal Frontlit Flex",
    tag: "Economy",
    defaultRate: 20,
    description: "Standard weather-resistant frontlit flex.",
  },
  "star-flex": {
    id: "star-flex",
    name: "Star Flex - High Gloss Finish",
    tag: "Premium gloss",
    defaultRate: 30,
    description: "Glossy flex with deep blacks and rich colour.",
  },
};

const HINGE_CHIPS = [
  { count: 2, tag: "Standard" },
  { count: 3, tag: "Medium" },
  { count: 4, tag: "Heavy / wide" },
  { count: 6, tag: "Extra heavy" },
];
const DEFAULT_HINGE_RATE = 15;

const inr = (n) => `₹${Math.round(n || 0).toLocaleString("en-IN")}`;
const toNum = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
const DECIMAL_RE = /^\d*\.?\d{0,2}$/;
const selectAll = (e) => e.target.select();

// Parse a text field into a number inside [min, max]; flag when invalid.
function parseRange(str, { min, max, def }) {
  const n = toNum(str);
  const valid = !Number.isNaN(n) && n >= min && n <= max;
  return { value: valid ? n : def, valid };
}

/* ----------------------------- Small pieces ----------------------------- */

function Card({ step, title, hint, right, children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          {step != null && (
            <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {step}
            </span>
          )}
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
        </div>
        {right ? (
          right
        ) : hint ? (
          <span className="text-xs text-slate-500 text-right">{hint}</span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function StepperButton({ onClick, label, children, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 border border-slate-200 text-slate-700 flex items-center justify-center transition-colors disabled:opacity-40 shrink-0"
    >
      {children}
    </button>
  );
}

function DecimalField({ label, value, onChange, onBlur, suffix, valid = true, error, inputMode = "decimal", prefix }) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-slate-700 block mb-1">{label}</span>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          type="text"
          inputMode={inputMode}
          value={value}
          onFocus={selectAll}
          onChange={(e) => DECIMAL_RE.test(e.target.value) && onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={!valid}
          className={`w-full h-11 ${prefix ? "pl-7" : "pl-3"} ${suffix ? "pr-14" : "pr-3"} rounded-xl border text-base font-black text-slate-900 font-mono outline-hidden focus:ring-2 ${
            valid
              ? "border-slate-300 focus:border-amber-500 focus:ring-amber-100"
              : "border-red-400 focus:ring-red-100"
          }`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {!valid && error && (
        <span className="flex items-center gap-1 mt-1 text-xs font-medium text-red-600">
          <FiAlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </span>
      )}
    </label>
  );
}

function Row({ label, value, custom }) {
  return (
    <div className="flex items-start justify-between gap-3 text-slate-600">
      <span>
        {label}
        {custom && (
          <span className="ml-1.5 text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
            Custom
          </span>
        )}
      </span>
      <span className="font-mono font-semibold text-slate-900 shrink-0">{value}</span>
    </div>
  );
}

function AddButton({ added, disabled, total, onClick, compact }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full ${compact ? "h-12" : "py-3.5"} px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
        added
          ? "bg-emerald-600 text-white"
          : "bg-amber-600 hover:bg-amber-700 text-white active:scale-[0.99]"
      }`}
    >
      {added ? (
        <>
          <FiCheckCircle className="w-5 h-5" />
          Added to quote
        </>
      ) : (
        <>
          <FiShoppingBag className="w-5 h-5" />
          {compact ? "Add to quote" : `Add to quote (${inr(total)})`}
        </>
      )}
    </button>
  );
}

function PdfButton({ loading, disabled, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <FiDownload className="w-4 h-4" />
      {loading ? "Creating PDF…" : "Download quotation PDF"}
    </button>
  );
}

/* ------------------------------ Component ------------------------------ */

export default function StandieHutOrderForm({ product, onVariantSelect }) {
  const { addToQuote } = useQuote();

  // Size (kept as text so typing is never interrupted)
  const [widthInput, setWidthInput] = useState(String(product?.widthFt || LIMITS.width.def));
  const [heightInput, setHeightInput] = useState(String(product?.heightFt || LIMITS.height.def));
  const [legInput, setLegInput] = useState(String(LIMITS.leg.def));

  // Frame / media / hinges
  const [frameType, setFrameType] = useState("iron-3kg");
  const [selectedMediaId, setSelectedMediaId] = useState("star-flex");
  const [isDoubleSided, setIsDoubleSided] = useState(true);
  const [hingesInput, setHingesInput] = useState("2");

  // Overrides: "" means "use the price list / auto value"
  const [frameRateOverride, setFrameRateOverride] = useState("");
  const [flexRateOverride, setFlexRateOverride] = useState("");
  const [hingeRateOverride, setHingeRateOverride] = useState("");
  const [runningFtOverride, setRunningFtOverride] = useState("");
  const [showAdjust, setShowAdjust] = useState(false);

  // Order
  const [quantityInput, setQuantityInput] = useState("1");
  const [discountInput, setDiscountInput] = useState("");
  const [discountType, setDiscountType] = useState("amount");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");

  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [copied, setCopied] = useState(false);

  /* ---------------------------- Derived values ---------------------------- */

  const w = parseRange(widthInput, LIMITS.width);
  const h = parseRange(heightInput, LIMITS.height);
  const l = parseRange(legInput, LIMITS.leg);
  const validWidth = w.value;
  const validHeight = h.value;
  const validLeg = l.value;
  const sizeValid = w.valid && h.valid && l.valid;

  const flexWidth = validWidth;
  const flexHeight = validHeight;
  const totalStandeeHeight = parseFloat((validHeight + validLeg).toFixed(2));
  const singleSideFlexArea = parseFloat((flexWidth * flexHeight).toFixed(2));
  const sidesMultiplier = isDoubleSided ? 2 : 1;
  const totalFlexArea = parseFloat((singleSideFlexArea * sidesMultiplier).toFixed(2));

  const activeFrame = FRAME_OPTIONS[frameType];
  const effectiveMediaId = activeFrame.allowedMedia.includes(selectedMediaId)
    ? selectedMediaId
    : "star-flex";
  const activeMedia = MEDIA_CATALOG[effectiveMediaId];

  // Frame: 2 faces, each a rectangle of (flex height + legs) × width
  const autoRunningFt = parseFloat((totalStandeeHeight * 4 + validWidth * 4).toFixed(2));
  const runningOverridden = runningFtOverride !== "" && !Number.isNaN(toNum(runningFtOverride));
  const actualRunningFt = runningOverridden
    ? Math.max(1, toNum(runningFtOverride))
    : autoRunningFt;

  const frameRateOverridden = frameRateOverride !== "";
  const flexRateOverridden = flexRateOverride !== "";
  const hingeRateOverridden = hingeRateOverride !== "";
  const validFrameRate = frameRateOverridden
    ? Math.max(0, toNum(frameRateOverride) || 0)
    : activeFrame.defaultRate;
  const validFlexRate = flexRateOverridden
    ? Math.max(0, toNum(flexRateOverride) || 0)
    : activeMedia.defaultRate;
  const validHingeRate = hingeRateOverridden
    ? Math.max(0, toNum(hingeRateOverride) || 0)
    : DEFAULT_HINGE_RATE;

  const validHingesCount = Math.min(20, Math.max(1, parseInt(hingesInput, 10) || 1));
  const quantity = Math.max(1, parseInt(quantityInput, 10) || 1);

  const frameCostTotal = Math.round(actualRunningFt * validFrameRate);
  const singleSideFlexCost = Math.round(singleSideFlexArea * validFlexRate);
  const flexCostTotal = singleSideFlexCost * sidesMultiplier;
  const hingesCostTotal = Math.round(validHingesCount * validHingeRate);

  const unitTotal = frameCostTotal + flexCostTotal + hingesCostTotal;
  const grossSubtotal = Math.round(unitTotal * quantity);

  const rawDiscount = Math.max(0, toNum(discountInput) || 0);
  const validDiscount = useMemo(() => {
    const value =
      discountType === "percent"
        ? Math.round((grossSubtotal * Math.min(100, rawDiscount)) / 100)
        : rawDiscount;
    return Math.min(grossSubtotal, value);
  }, [discountType, rawDiscount, grossSubtotal]);
  const discountTooHigh =
    discountType === "amount" ? rawDiscount > grossSubtotal : rawDiscount > 100;
  const netAmountPayable = Math.max(0, grossSubtotal - validDiscount);

  const anyCustom =
    frameRateOverridden || flexRateOverridden || hingeRateOverridden || runningOverridden;
  const formReady = sizeValid;
  const sidesLabel = isDoubleSided ? "Double-sided" : "Single-sided";

  /* ------------------------------- Handlers ------------------------------- */

  // Editing any size resets the manual running-feet override, so the frame
  // cost never silently stays on an old measurement.
  const sizeSetter = (setter) => (v) => {
    setter(v);
    setRunningFtOverride("");
  };

  const clampOnBlur = (value, setter, limits) => () => {
    const n = toNum(value);
    if (Number.isNaN(n)) return setter(String(limits.def));
    setter(String(Math.min(limits.max, Math.max(limits.min, n))));
  };

  const stepValue = (current, setter, limits, delta) => {
    const base = Number.isNaN(toNum(current)) ? limits.def : toNum(current);
    const next = Math.min(limits.max, Math.max(limits.min, base + delta));
    setter(String(parseFloat(next.toFixed(2))));
    setRunningFtOverride("");
  };

  const handlePresetSelect = (p) => {
    setWidthInput(String(p.width));
    setHeightInput(String(p.height));
    setRunningFtOverride("");
  };

  const handleFrameChange = (type) => {
    setFrameType(type);
    setFrameRateOverride("");
    if (!FRAME_OPTIONS[type].allowedMedia.includes(selectedMediaId)) {
      setSelectedMediaId("star-flex");
      setFlexRateOverride("");
    }
  };

  const handleMediaChange = (id) => {
    setSelectedMediaId(id);
    setFlexRateOverride("");
  };

  const handleReset = () => {
    setWidthInput(String(LIMITS.width.def));
    setHeightInput(String(LIMITS.height.def));
    setLegInput(String(LIMITS.leg.def));
    setFrameType("iron-3kg");
    setSelectedMediaId("star-flex");
    setIsDoubleSided(true);
    setHingesInput("2");
    setFrameRateOverride("");
    setFlexRateOverride("");
    setHingeRateOverride("");
    setRunningFtOverride("");
    setQuantityInput("1");
    setDiscountInput("");
    setDiscountType("amount");
    setClientName("");
    setClientPhone("");
    setPdfError("");
  };

  const handleAddToQuote = () => {
    if (!formReady) return;
    addToQuote({
      productId: product?.id || "STD-003",
      code: product?.code || "STD-003",
      name: `Standee Hut A-Frame (${validWidth}×${validHeight} Ft Flex + ${validLeg} Ft Legs, ${activeFrame.name})`,
      categoryId: "flex-board",
      subCategory: "STANDIE",
      unitPrice: unitTotal,
      quantity,
      subtotal: grossSubtotal,
      discount: validDiscount,
      total: netAmountPayable,
      specifications: {
        "Total Standee Height": `${totalStandeeHeight} ft (${validHeight} ft Flex + ${validLeg} ft Legs)`,
        "Flex Banner Display Size": `${flexWidth} ft (W) × ${flexHeight} ft (H) (${singleSideFlexArea} sq.ft. ${isDoubleSided ? "Both Sides × 2" : "Single Side"})`,
        "Ground Leg Clearance": `${validLeg} ft (+ Added at bottom)`,
        "Hut Frame Structure": `${activeFrame.name} (${actualRunningFt} Running Ft @ ₹${validFrameRate}/ft = ₹${frameCostTotal})`,
        "Top Apex Hinges": `${validHingesCount} Pcs @ ₹${validHingeRate}/pc = ₹${hingesCostTotal}`,
        "Flex Printing Substrate": `${activeMedia.name} (${totalFlexArea} sq.ft. @ ₹${validFlexRate}/sqft = ₹${flexCostTotal})`,
        "Display Geometry": "Double-sided A-Frame Tent / Hut with top hinge connection",
      },
    });
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const handleDownloadPdf = () => {
    if (!formReady) return;
    setIsGeneratingPdf(true);
    setPdfError("");
    try {
      generateStandieHutQuotationPdf({
        standeeWidth: validWidth,
        standeeHeight: validHeight,
        totalHeight: totalStandeeHeight,
        legClearance: validLeg,
        flexWidth,
        flexHeight,
        singleSideFlexArea,
        totalFlexArea,
        isDoubleSided,
        frameType,
        frameName: activeFrame.name,
        runningFt: actualRunningFt,
        frameRate: validFrameRate,
        frameCost: frameCostTotal,
        hingesCount: validHingesCount,
        hingeRate: validHingeRate,
        hingesCost: hingesCostTotal,
        mediaId: effectiveMediaId,
        mediaName: activeMedia.name,
        flexRate: validFlexRate,
        flexCost: flexCostTotal,
        unitPrice: unitTotal,
        quantity,
        grossSubtotal,
        validDiscount,
        totalAmount: netAmountPayable,
        clientInfo: {
          clientName: clientName.trim(),
          phone: clientPhone.trim(),
        },
      });
    } catch (err) {
      console.error("PDF generation error:", err);
      setPdfError("Could not create the PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const quoteText = useMemo(() => {
    const lines = [
      `*Standee Hut (A-Frame) Quotation*`,
      clientName.trim() ? `Client: ${clientName.trim()}` : null,
      `Size: ${validWidth} ft × ${validHeight} ft flex + ${validLeg} ft legs (${sidesLabel})`,
      `Frame: ${activeFrame.short} – ${inr(frameCostTotal)}`,
      `Flex (${activeMedia.name}): ${totalFlexArea} sqft × ₹${validFlexRate} = ${inr(flexCostTotal)}`,
      `Hinges: ${validHingesCount} × ₹${validHingeRate} = ${inr(hingesCostTotal)}`,
      `Rate per unit: ${inr(unitTotal)}`,
      `Quantity: ${quantity}`,
      validDiscount > 0 ? `Discount: -${inr(validDiscount)}` : null,
      `*Total payable: ${inr(netAmountPayable)}*`,
    ];
    return lines.filter(Boolean).join("\n");
  }, [
    clientName, validWidth, validHeight, validLeg, sidesLabel, activeFrame, activeMedia,
    frameCostTotal, totalFlexArea, validFlexRate, flexCostTotal, validHingesCount,
    validHingeRate, hingesCostTotal, unitTotal, quantity, validDiscount, netAmountPayable,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(quoteText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this quote:", quoteText);
    }
  };

  const handleWhatsApp = () => {
    const phone = clientPhone.replace(/\D/g, "");
    const base =
      phone.length >= 10
        ? `https://wa.me/${phone.length === 10 ? "91" + phone : phone}`
        : "https://wa.me/";
    window.open(`${base}?text=${encodeURIComponent(quoteText)}`, "_blank", "noopener");
  };

  /* --------------------------------- Render -------------------------------- */

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start pb-28 xl:pb-0">
      {/* ============================ LEFT: FORM ============================ */}
      <div className="xl:col-span-7 space-y-5">
        {/* Header */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold font-mono">
                #{product?.code || "STD-003"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Ready in 24 hours
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              Start over
            </button>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-3">
            Standee Hut Quote
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Free-standing double-sided A-frame. Choose a size and frame, and the price updates instantly.
          </p>
        </section>

        {/* 1. Size */}
        <Card step={1} title="Size" hint="Pick a common size or type your own">
          <div>
            <span className="text-xs font-bold text-slate-700 block mb-2">Common sizes</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {SIZE_PRESETS.map((p) => {
                const selected = validWidth === p.width && validHeight === p.height;
                return (
                  <button
                    key={p.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handlePresetSelect(p)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selected
                        ? "border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <span className="text-sm font-black text-slate-900 block font-mono">
                      {p.label}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">{p.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <DecimalField
                label="Width"
                suffix="ft"
                value={widthInput}
                valid={w.valid}
                error={`${LIMITS.width.min}–${LIMITS.width.max} ft`}
                onChange={sizeSetter(setWidthInput)}
                onBlur={clampOnBlur(widthInput, setWidthInput, LIMITS.width)}
              />
              <div className="flex gap-1.5 mt-1.5">
                <StepperButton label="Decrease width" onClick={() => stepValue(widthInput, setWidthInput, LIMITS.width, -0.5)}>
                  <FiMinus className="w-4 h-4" />
                </StepperButton>
                <StepperButton label="Increase width" onClick={() => stepValue(widthInput, setWidthInput, LIMITS.width, 0.5)}>
                  <FiPlus className="w-4 h-4" />
                </StepperButton>
              </div>
            </div>
            <div>
              <DecimalField
                label="Flex height"
                suffix="ft"
                value={heightInput}
                valid={h.valid}
                error={`${LIMITS.height.min}–${LIMITS.height.max} ft`}
                onChange={sizeSetter(setHeightInput)}
                onBlur={clampOnBlur(heightInput, setHeightInput, LIMITS.height)}
              />
              <div className="flex gap-1.5 mt-1.5">
                <StepperButton label="Decrease height" onClick={() => stepValue(heightInput, setHeightInput, LIMITS.height, -0.5)}>
                  <FiMinus className="w-4 h-4" />
                </StepperButton>
                <StepperButton label="Increase height" onClick={() => stepValue(heightInput, setHeightInput, LIMITS.height, 0.5)}>
                  <FiPlus className="w-4 h-4" />
                </StepperButton>
              </div>
            </div>
            <div>
              <DecimalField
                label="Legs (added below flex)"
                suffix="ft"
                value={legInput}
                valid={l.valid}
                error={`${LIMITS.leg.min}–${LIMITS.leg.max} ft`}
                onChange={sizeSetter(setLegInput)}
                onBlur={clampOnBlur(legInput, setLegInput, LIMITS.leg)}
              />
              <div className="flex gap-1.5 mt-1.5">
                <StepperButton label="Decrease legs" onClick={() => stepValue(legInput, setLegInput, LIMITS.leg, -0.25)}>
                  <FiMinus className="w-4 h-4" />
                </StepperButton>
                <StepperButton label="Increase legs" onClick={() => stepValue(legInput, setLegInput, LIMITS.leg, 0.25)}>
                  <FiPlus className="w-4 h-4" />
                </StepperButton>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-sm space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-slate-700">
                <FiMaximize2 className="w-4 h-4 text-amber-700 shrink-0" />
                Flex per side
                <span className="font-mono font-bold text-slate-900">
                  {flexWidth} × {flexHeight} ft
                </span>
              </span>
              <span className="font-black text-amber-800 font-mono bg-white px-2.5 py-0.5 rounded border border-amber-200">
                {singleSideFlexArea} sq.ft.
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Total frame height {totalStandeeHeight} ft ({flexHeight} flex + {validLeg} legs)
            </p>
          </div>
        </Card>

        {/* 2. Frame */}
        <Card step={2} title="Frame material" right={
          <span className="text-sm font-black text-amber-700 font-mono">{inr(frameCostTotal)}</span>
        }>
          <div role="radiogroup" aria-label="Frame material" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {Object.values(FRAME_OPTIONS).map((opt) => {
              const selected = frameType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleFrameChange(opt.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all flex flex-col justify-between ${
                    selected
                      ? "border-amber-600 bg-amber-50/50 ring-2 ring-amber-500/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {opt.badge}
                      </span>
                      {selected && (
                        <span className="w-4 h-4 rounded-full bg-amber-600 text-white flex items-center justify-center">
                          <FiCheck className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-slate-900 mt-2">{opt.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{opt.description}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Rate</span>
                    <span className="font-black text-amber-700 font-mono">
                      ₹{opt.defaultRate} / running ft
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500">
            {actualRunningFt} running ft × ₹{validFrameRate} ={" "}
            <strong className="text-slate-900">{inr(frameCostTotal)}</strong>
            {runningOverridden ? " (running feet edited by hand)" : " (running feet calculated from the size)"}
          </p>
        </Card>

        {/* 3. Banner */}
        <Card step={3} title="Banner printing" right={
          <span className="text-sm font-black text-amber-700 font-mono">{inr(flexCostTotal)}</span>
        }>
          <div role="radiogroup" aria-label="Printed sides" className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            {[
              { v: true, label: "Both sides", hint: "Two prints" },
              { v: false, label: "Front only", hint: "One print" },
            ].map((o) => (
              <button
                key={String(o.v)}
                type="button"
                role="radio"
                aria-checked={isDoubleSided === o.v}
                onClick={() => setIsDoubleSided(o.v)}
                className={`py-2.5 px-3 rounded-lg text-sm font-bold text-center transition-all ${
                  isDoubleSided === o.v
                    ? "bg-white text-amber-800 shadow-sm border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {o.label}
                <span className="block text-[11px] font-normal text-slate-400">{o.hint}</span>
              </button>
            ))}
          </div>

          {activeFrame.allowedMedia.length > 1 ? (
            <div role="radiogroup" aria-label="Flex type" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeFrame.allowedMedia.map((id) => {
                const m = MEDIA_CATALOG[id];
                const selected = effectiveMediaId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleMediaChange(id)}
                    className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                      selected
                        ? "border-amber-600 bg-amber-50/50 ring-2 ring-amber-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-slate-900">{m.name}</span>
                      <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                        {m.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{m.description}</p>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Rate</span>
                      <span className="font-black text-amber-700 font-mono">₹{m.defaultRate} / sq.ft.</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl border-2 border-amber-500 bg-amber-50/40 flex items-center justify-between gap-3">
              <div>
                <span className="text-sm font-black text-slate-900 block">{activeMedia.name}</span>
                <p className="text-xs text-slate-500 mt-1">
                  Iron frames always use Star Flex. Choose the wooden frame to use Normal Flex.
                </p>
              </div>
              <span className="text-xs font-black text-amber-800 font-mono shrink-0">
                ₹{activeMedia.defaultRate} / sq.ft.
              </span>
            </div>
          )}

          <p className="text-xs text-slate-500">
            {singleSideFlexArea} sq.ft. × {sidesMultiplier} {sidesMultiplier === 1 ? "side" : "sides"} × ₹{validFlexRate} ={" "}
            <strong className="text-slate-900">{inr(flexCostTotal)}</strong>
          </p>
        </Card>

        {/* 4. Hinges */}
        <Card step={4} title="Top hinges" right={
          <span className="text-sm font-black text-amber-700 font-mono">{inr(hingesCostTotal)}</span>
        }>
          <p className="text-xs text-slate-500">
            The standard hut uses 2 hinges. Add more for wider or heavier setups.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {HINGE_CHIPS.map((c) => {
              const selected = validHingesCount === c.count;
              return (
                <button
                  key={c.count}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setHingesInput(String(c.count))}
                  className={`py-2.5 px-3 rounded-xl border text-left transition-all ${
                    selected
                      ? "border-amber-600 bg-amber-50 ring-2 ring-amber-500/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="text-sm font-black text-slate-900 block">{c.count} hinges</span>
                  <span className="text-[11px] text-slate-500">{c.tag}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 mr-1">Other count</span>
            <StepperButton
              label="Remove one hinge"
              disabled={validHingesCount <= 1}
              onClick={() => setHingesInput(String(Math.max(1, validHingesCount - 1)))}
            >
              <FiMinus className="w-4 h-4" />
            </StepperButton>
            <input
              type="text"
              inputMode="numeric"
              value={hingesInput}
              onFocus={selectAll}
              onChange={(e) => /^\d{0,2}$/.test(e.target.value) && setHingesInput(e.target.value)}
              onBlur={() => setHingesInput(String(validHingesCount))}
              aria-label="Number of hinges"
              className="w-20 h-11 text-center rounded-xl border border-slate-300 font-black text-slate-900 text-lg font-mono outline-hidden focus:border-amber-500"
            />
            <StepperButton
              label="Add one hinge"
              disabled={validHingesCount >= 20}
              onClick={() => setHingesInput(String(Math.min(20, validHingesCount + 1)))}
            >
              <FiPlus className="w-4 h-4" />
            </StepperButton>
            <span className="text-xs text-slate-500 ml-1">× ₹{validHingeRate}</span>
          </div>
        </Card>

        {/* Adjust rates */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3">
          <button
            type="button"
            onClick={() => setShowAdjust((s) => !s)}
            aria-expanded={showAdjust}
            className="text-sm font-bold text-amber-700 hover:text-amber-900"
          >
            {showAdjust ? "Hide rate editor" : "Change rates for this customer"}
            {anyCustom && (
              <span className="ml-2 text-[11px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                Custom values in use
              </span>
            )}
          </button>

          {showAdjust && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 rounded-xl bg-amber-50/60 border border-amber-200">
              <AdjustField
                label="Frame rate (₹ / running ft)"
                value={frameRateOverridden ? frameRateOverride : String(activeFrame.defaultRate)}
                onChange={setFrameRateOverride}
                note={`Price list: ₹${activeFrame.defaultRate}`}
                overridden={frameRateOverridden}
                onReset={() => setFrameRateOverride("")}
              />
              <AdjustField
                label="Flex rate (₹ / sq.ft.)"
                value={flexRateOverridden ? flexRateOverride : String(activeMedia.defaultRate)}
                onChange={setFlexRateOverride}
                note={`Price list: ₹${activeMedia.defaultRate}`}
                overridden={flexRateOverridden}
                onReset={() => setFlexRateOverride("")}
              />
              <AdjustField
                label="Hinge price (₹ each)"
                value={hingeRateOverridden ? hingeRateOverride : String(DEFAULT_HINGE_RATE)}
                onChange={setHingeRateOverride}
                note={`Price list: ₹${DEFAULT_HINGE_RATE}`}
                overridden={hingeRateOverridden}
                onReset={() => setHingeRateOverride("")}
              />
              <AdjustField
                label="Frame running feet"
                value={runningOverridden ? runningFtOverride : String(autoRunningFt)}
                onChange={setRunningFtOverride}
                note={`Calculated: ${autoRunningFt} ft (2 faces × (2×${totalStandeeHeight} + 2×${validWidth}))`}
                overridden={runningOverridden}
                onReset={() => setRunningFtOverride("")}
              />
            </div>
          )}
        </section>

        {/* 5. Quantity & discount */}
        <Card step={5} title="Quantity and discount" hint={`Per unit: ${inr(unitTotal)}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-bold text-slate-700 block mb-1.5">Quantity</span>
              <div className="flex items-center gap-2">
                <StepperButton
                  label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantityInput(String(Math.max(1, quantity - 1)))}
                >
                  <FiMinus className="w-4 h-4" />
                </StepperButton>
                <input
                  type="text"
                  inputMode="numeric"
                  value={quantityInput}
                  onFocus={selectAll}
                  onChange={(e) => /^\d{0,4}$/.test(e.target.value) && setQuantityInput(e.target.value)}
                  onBlur={() => setQuantityInput(String(quantity))}
                  aria-label="Quantity"
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl border border-slate-300 font-black text-slate-900 text-center text-lg font-mono outline-hidden focus:border-amber-500"
                />
                <StepperButton label="Increase quantity" onClick={() => setQuantityInput(String(quantity + 1))}>
                  <FiPlus className="w-4 h-4" />
                </StepperButton>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-700">
                  Discount <span className="font-normal text-slate-400">(optional)</span>
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden text-xs font-bold">
                  {[
                    { id: "amount", label: "₹" },
                    { id: "percent", label: "%" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDiscountType(t.id)}
                      className={`px-3 py-1 ${
                        discountType === t.id
                          ? "bg-slate-900 text-white"
                          : "bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                inputMode="decimal"
                value={discountInput}
                onFocus={selectAll}
                onChange={(e) => DECIMAL_RE.test(e.target.value) && setDiscountInput(e.target.value)}
                placeholder={discountType === "percent" ? "e.g. 10" : "e.g. 500"}
                aria-label="Discount"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 font-black text-slate-900 text-lg font-mono outline-hidden focus:border-amber-500"
              />
              {discountTooHigh ? (
                <p className="mt-1 text-xs text-amber-700 font-medium">
                  Discount can't be more than the total, so it was capped at {inr(validDiscount)}.
                </p>
              ) : (
                discountType === "percent" &&
                validDiscount > 0 && (
                  <p className="mt-1 text-xs text-slate-500">= {inr(validDiscount)} off</p>
                )
              )}
            </div>
          </div>
        </Card>

        {/* Customer + actions */}
        <Card title="Customer details" hint="Optional · shown on the quotation">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-slate-600">
              Name / company
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Walk-in client"
                className="mt-1 w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 outline-hidden focus:border-amber-500"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Phone
              <input
                type="text"
                inputMode="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="e.g. 98765 43210"
                className="mt-1 w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 outline-hidden focus:border-amber-500"
              />
            </label>
          </div>

          <div className="hidden xl:grid grid-cols-2 gap-3 pt-1">
            <AddButton added={addedSuccess} disabled={!formReady} total={netAmountPayable} onClick={handleAddToQuote} />
            <PdfButton loading={isGeneratingPdf} disabled={!formReady} onClick={handleDownloadPdf} />
          </div>
          {pdfError && <p className="text-xs font-medium text-red-600">{pdfError}</p>}
        </Card>
      </div>

      {/* ========================= RIGHT: PREVIEW + TOTAL ========================= */}
      <div className="xl:col-span-5 space-y-5 xl:sticky xl:top-6">
        <StandieHutPreview
          totalWidth={validWidth}
          totalHeight={validHeight}
          legClearance={validLeg}
          frameType={frameType}
          mediaType={effectiveMediaId}
          flexRate={validFlexRate}
          frameRate={validFrameRate}
          runningFt={actualRunningFt}
          hingesCount={validHingesCount}
          hingeRate={validHingeRate}
          isDoubleSided={isDoubleSided}
          unitTotal={unitTotal}
        />

        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">Price summary</h3>
            <span className="text-xs font-mono font-semibold text-slate-600">
              {validWidth} × {totalStandeeHeight} ft · Qty {quantity}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <Row
              label={`Frame: ${activeFrame.short} (${actualRunningFt} ft × ₹${validFrameRate})`}
              value={inr(frameCostTotal)}
              custom={frameRateOverridden || runningOverridden}
            />
            <Row
              label={`Flex: ${totalFlexArea} sq.ft. × ₹${validFlexRate} (${sidesLabel.toLowerCase()})`}
              value={inr(flexCostTotal)}
              custom={flexRateOverridden}
            />
            <Row
              label={`Hinges: ${validHingesCount} × ₹${validHingeRate}`}
              value={inr(hingesCostTotal)}
              custom={hingeRateOverridden}
            />

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-bold text-slate-700">
              <span>Price per unit</span>
              <span className="font-mono">{inr(unitTotal)}</span>
            </div>

            {quantity > 1 && (
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal ({quantity} units)</span>
                <span className="font-mono font-semibold text-slate-900">{inr(grossSubtotal)}</span>
              </div>
            )}

            {validDiscount > 0 && (
              <div className="flex items-center justify-between text-red-600 font-bold">
                <span>
                  Discount{discountType === "percent" ? ` (${Math.min(100, rawDiscount)}%)` : ""}
                </span>
                <span className="font-mono">− {inr(validDiscount)}</span>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between shadow-md">
            <div>
              <span className="text-xs text-slate-300 block font-semibold">Total payable</span>
              {quantity > 1 && (
                <span className="text-[11px] text-amber-200">
                  {inr(netAmountPayable / quantity)} each
                </span>
              )}
            </div>
            <span className="text-2xl font-black text-amber-400 font-mono">{inr(netAmountPayable)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!formReady}
              className="h-11 rounded-xl border border-slate-300 hover:border-slate-800 bg-white text-slate-800 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {copied ? (
                <>
                  <FiCheckCircle className="w-4 h-4 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <FiCopy className="w-4 h-4" /> Copy quote
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              disabled={!formReady}
              className="h-11 rounded-xl border border-emerald-300 hover:border-emerald-600 bg-emerald-50 text-emerald-800 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FiMessageCircle className="w-4 h-4" /> WhatsApp
            </button>
          </div>
        </section>
      </div>

      {/* ===================== Mobile / tablet sticky action bar ===================== */}
      <div className="xl:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="shrink-0">
            <span className="block text-[11px] font-semibold text-slate-500">Total</span>
            <span className="block text-lg font-black text-slate-900 font-mono leading-tight">
              {inr(netAmountPayable)}
            </span>
          </div>
          <div className="flex-1 grid grid-cols-[1fr_auto] gap-2">
            <AddButton compact added={addedSuccess} disabled={!formReady} total={netAmountPayable} onClick={handleAddToQuote} />
            <button
              type="button"
              aria-label="Download quotation PDF"
              disabled={!formReady || isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="w-12 h-12 rounded-xl border-2 border-slate-300 bg-white flex items-center justify-center disabled:opacity-50"
            >
              <FiDownload className="w-5 h-5 text-amber-700" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- Rate editor field ----------------------------- */

function AdjustField({ label, value, onChange, note, overridden, onReset }) {
  return (
    <label className="block text-xs font-semibold text-slate-700">
      {label}
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onFocus={selectAll}
        onChange={(e) => DECIMAL_RE.test(e.target.value) && onChange(e.target.value)}
        className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 font-mono font-bold text-slate-900 outline-hidden focus:border-amber-500"
      />
      <span className="block mt-1 font-normal text-slate-500">
        {note}
        {overridden && (
          <button type="button" onClick={onReset} className="ml-2 font-semibold text-amber-700">
            Reset
          </button>
        )}
      </span>
    </label>
  );
}