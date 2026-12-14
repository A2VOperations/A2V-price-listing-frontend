import React, { useState, useMemo } from "react";
import {
  FiMaximize2,
  FiShoppingBag,
  FiDownload,
  FiCheckCircle,
  FiCopy,
  FiMessageCircle,
  FiRotateCcw,
  FiAlertCircle,
  FiMinus,
  FiPlus,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import RollUpStandiePreview from "./RollUpStandiePreview";
import { generateRollUpStandieQuotationPdf } from "@/lib/generateQuotationPdf";

/* ----------------------------- Constants ----------------------------- */

const MIN_HEIGHT = 1;
const MAX_HEIGHT = 6;
const DEFAULT_HEIGHT = 6;
const HEIGHT_PRESETS = [3, 4, 5, 6];

const ROLLUP_MEDIA_TYPES = [
  {
    id: "star-flex",
    name: "Star Flex",
    defaultRate: 30,
    tag: "High Gloss",
    description:
      "Glossy Star Flex frontlit media, 1440 DPI outdoor-grade banner print.",
  },
];

const MACHINE_OPTIONS = {
  standard: {
    id: "standard",
    name: "Standard Aluminium Roll-Up Machine Base",
    short: "Standard",
    description:
      "Anodized aluminium cassette, twin swivel stabilizer feet, 3-section pole, carry bag.",
    defaultRates: { 2.5: 1250, 3: 1350 },
  },
  luxury: {
    id: "luxury",
    name: "Luxury Broad Base Teardrop Roll-Up Machine",
    short: "Luxury Broad Base",
    description:
      "Teardrop wide-footprint cassette, chrome endcaps, self-stabilizing base, padded bag.",
    defaultRates: { 2.5: 1200, 3: 1500 },
  },
};

const ORDER_MODES = [
  { id: "complete", label: "Machine + Banner", hint: "Complete standee" },
  { id: "machine-only", label: "Machine only", hint: "Stand & bag" },
  { id: "banner-only", label: "Banner only", hint: "Replacement print" },
];

const inr = (n) => `₹${Math.round(n || 0).toLocaleString("en-IN")}`;
const toNum = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
};
const selectAll = (e) => e.target.select();

/* ---------------------------- Small pieces ---------------------------- */

function Card({ step, title, hint, children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          {step != null && (
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {step}
            </span>
          )}
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
        </div>
        {hint && <span className="text-xs text-slate-500 text-right">{hint}</span>}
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

/* ------------------------------ Component ------------------------------ */

export default function RollUpStandieOrderForm({ product, onVariantSelect }) {
  const { addToQuote } = useQuote();

  const [orderMode, setOrderMode] = useState("complete");
  const [fixedWidth, setFixedWidth] = useState(2.5);
  const [heightInput, setHeightInput] = useState(String(DEFAULT_HEIGHT));
  const [machineType, setMachineType] = useState("standard");
  const [selectedMediaId] = useState("star-flex");

  // Rate overrides: "" means "use the default price list"
  const [machineRateOverride, setMachineRateOverride] = useState("");
  const [flexRateOverride, setFlexRateOverride] = useState("");
  const [showRates, setShowRates] = useState(false);

  const [quantityInput, setQuantityInput] = useState("1");
  const [discountInput, setDiscountInput] = useState("");
  const [discountType, setDiscountType] = useState("amount"); // amount | percent

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");

  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [copied, setCopied] = useState(false);

  /* ---------------------------- Derived values ---------------------------- */

  const includeMachine = orderMode !== "banner-only";
  const includeBanner = orderMode !== "machine-only";

  const parsedHeight = toNum(heightInput);
  const heightValid =
    !Number.isNaN(parsedHeight) &&
    parsedHeight >= MIN_HEIGHT &&
    parsedHeight <= MAX_HEIGHT;
  const validHeight = heightValid ? parsedHeight : DEFAULT_HEIGHT;
  const validWidth = fixedWidth;

  const totalAreaSqFt = parseFloat((validWidth * validHeight).toFixed(2));

  const quantity = Math.max(1, parseInt(quantityInput, 10) || 1);

  const activeMachine = MACHINE_OPTIONS[machineType];
  const activeMedia =
    ROLLUP_MEDIA_TYPES.find((m) => m.id === selectedMediaId) ||
    ROLLUP_MEDIA_TYPES[0];

  const defaultMachineRate = activeMachine.defaultRates[validWidth];
  const defaultFlexRate = activeMedia.defaultRate;

  const machineRateOverridden = machineRateOverride !== "";
  const flexRateOverridden = flexRateOverride !== "";

  const machineRate = machineRateOverridden
    ? Math.max(0, toNum(machineRateOverride) || 0)
    : defaultMachineRate;
  const flexRate = flexRateOverridden
    ? Math.max(0, toNum(flexRateOverride) || 0)
    : defaultFlexRate;

  const machineUnitCost = includeMachine ? machineRate : 0;
  const bannerUnitCost = includeBanner
    ? Math.round(totalAreaSqFt * flexRate)
    : 0;
  const unitTotal = machineUnitCost + bannerUnitCost;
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
    discountType === "amount"
      ? rawDiscount > grossSubtotal
      : rawDiscount > 100;
  const netAmountPayable = Math.max(0, grossSubtotal - validDiscount);

  const modeLabel =
    includeMachine && includeBanner
      ? "Machine + Banner"
      : includeMachine
        ? "Machine Only"
        : "Banner Only";

  const formReady = heightValid;

  /* ------------------------------- Handlers ------------------------------- */

  // Changing width / model resets any machine price override so the
  // price list is never silently stale.
  const handleWidthChange = (w) => {
    setFixedWidth(w);
    setMachineRateOverride("");
  };
  const handleMachineTypeChange = (t) => {
    setMachineType(t);
    setMachineRateOverride("");
  };

  const setHeightClamped = (v) => {
    const n = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, v));
    setHeightInput(String(parseFloat(n.toFixed(2))));
  };
  const stepHeight = (delta) =>
    setHeightClamped((heightValid ? parsedHeight : DEFAULT_HEIGHT) + delta);

  const handleHeightBlur = () => {
    if (Number.isNaN(parsedHeight)) return setHeightInput(String(DEFAULT_HEIGHT));
    setHeightClamped(parsedHeight);
  };

  const handleReset = () => {
    setOrderMode("complete");
    setFixedWidth(2.5);
    setHeightInput(String(DEFAULT_HEIGHT));
    setMachineType("standard");
    setMachineRateOverride("");
    setFlexRateOverride("");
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
      productId: product?.id || "STD-001",
      code: product?.code || "STD-001",
      name: `Roll-Up Standee (${validWidth}×${validHeight} Ft, ${modeLabel})`,
      categoryId: "flex-board",
      subCategory: "STANDIE",
      unitPrice: unitTotal,
      quantity,
      subtotal: grossSubtotal,
      discount: validDiscount,
      total: netAmountPayable,
      specifications: {
        "Fixed Machine Width": `${validWidth} Ft (${validWidth === 2.5 ? '30"' : '36"'})`,
        "Custom Standee Height": `${validHeight} Ft (${Math.round(validHeight * 12)}")`,
        "Total Banner Area": `${totalAreaSqFt} Sq.Ft.`,
        "Roll-Up Standee Machine": includeMachine
          ? `${activeMachine.name} (${validWidth} Ft) @ ₹${machineUnitCost}`
          : "Not Included (Banner Only)",
        "Flex Printing Substrate": includeBanner
          ? `${activeMedia.name} (${totalAreaSqFt} sq.ft. @ ₹${flexRate}/sqft = ₹${bannerUnitCost})`
          : "Not Included (Hardware Only)",
        "Carry Bag": includeMachine
          ? "Complimentary Padded Shoulder Bag Included"
          : "N/A",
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
      generateRollUpStandieQuotationPdf({
        machineWidth: validWidth,
        customHeight: validHeight,
        totalAreaSqFt,
        machineType,
        machineName: activeMachine.name,
        machineCost: machineUnitCost,
        includeMachine,
        includeBanner,
        mediaName: activeMedia.name,
        flexRate,
        flexCost: bannerUnitCost,
        unitPrice: unitTotal,
        quantity,
        grossSubtotal,
        validDiscount,
        totalAmount: netAmountPayable,
        clientInfo: {
          clientName: clientName.trim(),
          phone: clientPhone.trim(),
        },
        productName:
          "Roll-Up Standee System (Hardware Machine + Custom Height Banner)",
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      setPdfError("Could not create the PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Plain-text quote the salesperson can paste into WhatsApp / SMS
  const quoteText = useMemo(() => {
    const lines = [
      `*Roll-Up Standee Quotation*`,
      clientName.trim() ? `Client: ${clientName.trim()}` : null,
      `Type: ${modeLabel}`,
      `Size: ${validWidth} ft × ${validHeight} ft (${totalAreaSqFt} sq.ft.)`,
      includeMachine
        ? `Machine: ${activeMachine.short} – ${inr(machineUnitCost)}`
        : null,
      includeBanner
        ? `Banner (${activeMedia.name}): ${totalAreaSqFt} sqft × ₹${flexRate} = ${inr(bannerUnitCost)}`
        : null,
      `Rate per unit: ${inr(unitTotal)}`,
      `Quantity: ${quantity}`,
      validDiscount > 0 ? `Discount: -${inr(validDiscount)}` : null,
      `*Total payable: ${inr(netAmountPayable)}*`,
    ];
    return lines.filter(Boolean).join("\n");
  }, [
    clientName, modeLabel, validWidth, validHeight, totalAreaSqFt,
    includeMachine, includeBanner, activeMachine, activeMedia, machineUnitCost,
    flexRate, bannerUnitCost, unitTotal, quantity, validDiscount, netAmountPayable,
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
    const base = phone.length >= 10 ? `https://wa.me/${phone.length === 10 ? "91" + phone : phone}` : "https://wa.me/";
    window.open(`${base}?text=${encodeURIComponent(quoteText)}`, "_blank", "noopener");
  };

  /* ------------------------------ Step numbers ----------------------------- */

  let step = 0;
  const nextStep = () => ++step;

  /* --------------------------------- Render -------------------------------- */

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start pb-28 xl:pb-0">
      {/* ============================ LEFT: FORM ============================ */}
      <div className="xl:col-span-7 space-y-5">
        {/* Header + mode */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold font-mono">
                #{product?.code || "STD-001"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Ready stock, same-day dispatch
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
            Roll-Up Standee Quote
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pick the width, set the height, and the price updates instantly.
          </p>

          <div
            role="radiogroup"
            aria-label="What is the customer buying?"
            className="mt-4 grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200"
          >
            {ORDER_MODES.map((m) => {
              const active = orderMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setOrderMode(m.id)}
                  className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-bold text-center transition-all ${
                    active
                      ? "bg-white text-blue-700 shadow-sm border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                  <span className="block text-[11px] font-normal text-slate-400">
                    {m.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Width */}
        <Card
          step={nextStep()}
          title="Width"
          hint={
            includeMachine
              ? "Machine and banner share the same width"
              : "Choose the width of the machine this banner fits"
          }
        >
          <div role="radiogroup" aria-label="Standee width" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[2.5, 3].map((w) => {
              const active = fixedWidth === w;
              const price = activeMachine.defaultRates[w];
              return (
                <button
                  key={w}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleWidthChange(w)}
                  className={`text-left rounded-xl p-4 border-2 transition-all ${
                    active
                      ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-lg font-black text-slate-900">
                        {w} ft wide
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {w === 2.5 ? "30 in / 76 cm" : "36 in / 91 cm"}
                        {w === 2.5 ? " · Most popular" : " · Wide display"}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        active
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {active && <FiCheckCircle className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                  {includeMachine && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {activeMachine.short} machine
                      </span>
                      <span className="font-black text-blue-700 font-mono">
                        {inr(price)}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Height */}
        <Card step={nextStep()} title="Height" hint={`Any size from ${MIN_HEIGHT} to ${MAX_HEIGHT} ft`}>
          <div className="flex items-center gap-2">
            <StepperButton
              label="Decrease height by half a foot"
              onClick={() => stepHeight(-0.5)}
              disabled={heightValid && parsedHeight <= MIN_HEIGHT}
            >
              <FiMinus className="w-4 h-4" />
            </StepperButton>

            <div className="relative flex-1">
              <input
                type="text"
                inputMode="decimal"
                value={heightInput}
                onFocus={selectAll}
                onChange={(e) => {
                  const v = e.target.value;
                  if (/^\d*\.?\d{0,2}$/.test(v)) setHeightInput(v);
                }}
                onBlur={handleHeightBlur}
                aria-invalid={!heightValid}
                aria-label="Height in feet"
                className={`w-full h-11 px-4 pr-24 rounded-xl border font-bold text-slate-900 text-lg font-mono outline-hidden focus:ring-2 ${
                  heightValid
                    ? "border-slate-300 focus:border-blue-500 focus:ring-blue-100"
                    : "border-red-400 focus:ring-red-100"
                }`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
                ft ({Math.round(validHeight * 12)} in)
              </span>
            </div>

            <StepperButton
              label="Increase height by half a foot"
              onClick={() => stepHeight(0.5)}
              disabled={heightValid && parsedHeight >= MAX_HEIGHT}
            >
              <FiPlus className="w-4 h-4" />
            </StepperButton>
          </div>

          {!heightValid && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
              <FiAlertCircle className="w-4 h-4 shrink-0" />
              Enter a height between {MIN_HEIGHT} and {MAX_HEIGHT} ft to see the price.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 mr-1">Common sizes:</span>
            {HEIGHT_PRESETS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHeightInput(String(h))}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold border transition-colors ${
                  heightValid && parsedHeight === h
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {h} ft{h === 6 ? " (standard)" : ""}
              </button>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-slate-700">
              <FiMaximize2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-mono font-bold text-slate-900">
                {validWidth} × {validHeight} ft
              </span>
            </span>
            <span className="font-black text-blue-700 font-mono bg-white px-2.5 py-0.5 rounded border border-blue-200">
              {totalAreaSqFt} sq.ft.
            </span>
          </div>
        </Card>

        {/* Machine model */}
        {includeMachine && (
          <Card step={nextStep()} title="Machine model">
            <div role="radiogroup" aria-label="Machine model" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(MACHINE_OPTIONS).map((m) => {
                const active = machineType === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleMachineTypeChange(m.id)}
                    className={`text-left rounded-xl p-4 border-2 transition-all ${
                      active
                        ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-slate-900">{m.short}</span>
                      <span className="font-black text-blue-700 font-mono text-sm">
                        {inr(m.defaultRates[validWidth])}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {m.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        {/* Banner info + rate editing */}
        <Card
          title="Pricing"
          hint={includeBanner ? `${activeMedia.name} @ ${inr(flexRate)} / sq.ft.` : undefined}
        >
          {includeBanner && (
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {activeMedia.name} banner ({activeMedia.tag})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {totalAreaSqFt} sq.ft. × {inr(flexRate)}
                </p>
              </div>
              <span className="text-lg font-black text-blue-700 font-mono">
                {inr(bannerUnitCost)}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowRates((s) => !s)}
            aria-expanded={showRates}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            {showRates ? "Hide rate editor" : "Change rates for this customer"}
            {(machineRateOverridden || flexRateOverridden) && " (custom rates in use)"}
          </button>

          {showRates && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-amber-50/60 border border-amber-200">
              {includeMachine && (
                <label className="block text-xs font-semibold text-slate-700">
                  Machine price (₹)
                  <input
                    type="text"
                    inputMode="numeric"
                    value={machineRateOverridden ? machineRateOverride : String(defaultMachineRate)}
                    onFocus={selectAll}
                    onChange={(e) =>
                      /^\d*\.?\d{0,2}$/.test(e.target.value) &&
                      setMachineRateOverride(e.target.value)
                    }
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 font-mono font-bold outline-hidden focus:border-blue-500"
                  />
                  <span className="block mt-1 font-normal text-slate-500">
                    Price list: {inr(defaultMachineRate)}
                    {machineRateOverridden && (
                      <button
                        type="button"
                        onClick={() => setMachineRateOverride("")}
                        className="ml-2 font-semibold text-blue-600"
                      >
                        Reset
                      </button>
                    )}
                  </span>
                </label>
              )}
              {includeBanner && (
                <label className="block text-xs font-semibold text-slate-700">
                  Banner rate (₹ per sq.ft.)
                  <input
                    type="text"
                    inputMode="decimal"
                    value={flexRateOverridden ? flexRateOverride : String(defaultFlexRate)}
                    onFocus={selectAll}
                    onChange={(e) =>
                      /^\d*\.?\d{0,2}$/.test(e.target.value) &&
                      setFlexRateOverride(e.target.value)
                    }
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-slate-300 font-mono font-bold outline-hidden focus:border-blue-500"
                  />
                  <span className="block mt-1 font-normal text-slate-500">
                    Price list: {inr(defaultFlexRate)}
                    {flexRateOverridden && (
                      <button
                        type="button"
                        onClick={() => setFlexRateOverride("")}
                        className="ml-2 font-semibold text-blue-600"
                      >
                        Reset
                      </button>
                    )}
                  </span>
                </label>
              )}
            </div>
          )}
        </Card>

        {/* Quantity & discount */}
        <Card
          step={nextStep()}
          title="Quantity and discount"
          hint={`Per unit: ${inr(unitTotal)}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Quantity
              </label>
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
                  onChange={(e) =>
                    /^\d{0,4}$/.test(e.target.value) && setQuantityInput(e.target.value)
                  }
                  onBlur={() => setQuantityInput(String(quantity))}
                  aria-label="Quantity"
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl border border-slate-300 font-black text-slate-900 text-center text-lg font-mono outline-hidden focus:border-blue-500"
                />
                <StepperButton
                  label="Increase quantity"
                  onClick={() => setQuantityInput(String(quantity + 1))}
                >
                  <FiPlus className="w-4 h-4" />
                </StepperButton>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Discount <span className="font-normal text-slate-400">(optional)</span>
                </label>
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
                onChange={(e) =>
                  /^\d*\.?\d{0,2}$/.test(e.target.value) && setDiscountInput(e.target.value)
                }
                placeholder={discountType === "percent" ? "e.g. 10" : "e.g. 500"}
                aria-label="Discount"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 font-bold text-slate-900 text-lg font-mono outline-hidden focus:border-blue-500"
              />
              {discountTooHigh ? (
                <p className="mt-1 text-xs text-amber-700 font-medium">
                  Discount can't be more than the total, so it was capped at{" "}
                  {inr(validDiscount)}.
                </p>
              ) : (
                discountType === "percent" &&
                validDiscount > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    = {inr(validDiscount)} off
                  </p>
                )
              )}
            </div>
          </div>
        </Card>

        {/* Client + actions */}
        <Card title="Customer details" hint="Optional · shown on the quotation">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-slate-600">
              Name / company
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Acme Media Corp"
                className="mt-1 w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:border-blue-500 outline-hidden"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Phone / email
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="e.g. 98765 43210"
                className="mt-1 w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:border-blue-500 outline-hidden"
              />
            </label>
          </div>

          <div className="hidden xl:grid grid-cols-2 gap-3 pt-1">
            <AddButton
              added={addedSuccess}
              disabled={!formReady}
              total={netAmountPayable}
              onClick={handleAddToQuote}
            />
            <PdfButton
              loading={isGeneratingPdf}
              disabled={!formReady}
              onClick={handleDownloadPdf}
            />
          </div>
          {pdfError && (
            <p className="text-xs font-medium text-red-600">{pdfError}</p>
          )}
        </Card>
      </div>

      {/* ========================= RIGHT: PREVIEW + TOTAL ========================= */}
      <div className="xl:col-span-5 space-y-5 xl:sticky xl:top-6">
        <RollUpStandiePreview
          machineWidth={validWidth}
          customHeight={validHeight}
          machineType={machineType}
          includeMachine={includeMachine}
          includeBanner={includeBanner}
          mediaName={activeMedia.name}
          flexRate={flexRate}
          machineCost={machineUnitCost}
          flexCost={bannerUnitCost}
          totalAreaSqFt={totalAreaSqFt}
          totalPrice={unitTotal}
        />

        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">Price summary</h3>
            <span className="text-xs font-mono font-semibold text-slate-600">
              {validWidth} × {validHeight} ft · Qty {quantity}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            {includeMachine && (
              <Row
                label={`Machine (${activeMachine.short}) ${quantity > 1 ? `× ${quantity}` : ""}`}
                value={inr(machineUnitCost * quantity)}
                custom={machineRateOverridden}
              />
            )}
            {includeBanner && (
              <Row
                label={`Banner ${totalAreaSqFt} sq.ft. @ ${inr(flexRate)} ${quantity > 1 ? `× ${quantity}` : ""}`}
                value={inr(bannerUnitCost * quantity)}
                custom={flexRateOverridden}
              />
            )}
            {includeMachine && (
              <>
                <FreeRow label="Fitting and assembly" value="Free" />
                <FreeRow label="Padded shoulder bag" value="Free" />
              </>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between font-bold text-slate-700">
              <span>Subtotal</span>
              <span className="font-mono">{inr(grossSubtotal)}</span>
            </div>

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
              <span className="text-xs text-slate-300 block font-semibold">
                Total payable
              </span>
              <span className="text-[11px] text-blue-300">
                {modeLabel}
                {quantity > 1 && ` · ${inr(netAmountPayable / quantity)} each`}
              </span>
            </div>
            <span className="text-2xl font-black text-amber-400 font-mono">
              {inr(netAmountPayable)}
            </span>
          </div>

          {/* Share row */}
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
            <span className="block text-[11px] font-semibold text-slate-500">
              Total
            </span>
            <span className="block text-lg font-black text-slate-900 font-mono leading-tight">
              {inr(netAmountPayable)}
            </span>
          </div>
          <div className="flex-1 grid grid-cols-[1fr_auto] gap-2">
            <AddButton
              compact
              added={addedSuccess}
              disabled={!formReady}
              total={netAmountPayable}
              onClick={handleAddToQuote}
            />
            <button
              type="button"
              aria-label="Download quotation PDF"
              disabled={!formReady || isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="w-12 h-12 rounded-xl border-2 border-slate-300 bg-white flex items-center justify-center disabled:opacity-50"
            >
              <FiDownload className="w-5 h-5 text-blue-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- Presentational ----------------------------- */

function Row({ label, value, custom }) {
  return (
    <div className="flex items-center justify-between gap-3 text-slate-600">
      <span>
        {label}
        {custom && (
          <span className="ml-1.5 text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
            Custom rate
          </span>
        )}
      </span>
      <span className="font-mono font-semibold text-slate-900 shrink-0">{value}</span>
    </div>
  );
}

function FreeRow({ label, value }) {
  return (
    <div className="flex items-center justify-between text-slate-600">
      <span>{label}</span>
      <span className="font-bold text-emerald-600 text-xs">{value}</span>
    </div>
  );
}

function AddButton({ added, disabled, total, onClick, compact }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full ${compact ? "h-12" : "py-3"} px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
        added
          ? "bg-emerald-600 text-white"
          : "bg-blue-600 hover:bg-blue-700 text-white active:scale-[0.99]"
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
      className="w-full py-3 px-4 rounded-xl font-bold text-sm border-2 border-slate-300 hover:border-slate-800 text-slate-800 bg-white hover:bg-slate-50 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <FiDownload className="w-5 h-5 text-blue-600" />
      {loading ? "Creating PDF…" : "Download quotation PDF"}
    </button>
  );
}