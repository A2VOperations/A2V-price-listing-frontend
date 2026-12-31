import React, { useState, useMemo, useEffect } from "react";
import {
  FiPlus,
  FiMinus,
  FiCheck,
  FiCheckCircle,
  FiDownload,
  FiRotateCcw,
  FiArrowRight,
  FiArrowLeft,
  FiLock,
  FiCopy,
  FiSliders,
  FiMessageSquare,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import RollUpStandiePreview from "./RollUpStandiePreview";
import StandiePreview from "./StandiePreview";
import StandieHutPreview from "./StandieHutPreview";
import RollUpStandieOrderForm from "./RollUpStandieOrderForm";
import StandieOrderForm from "./StandieOrderForm";
import StandieHutOrderForm from "./StandieHutOrderForm";
import {
  generateRollUpStandieQuotationPdf,
  generateStandieQuotationPdf,
  generateStandieHutQuotationPdf,
} from "@/lib/generateQuotationPdf";

/* -------------------------------------------------------------------------- */
/*  Data & Exact Existing Rates                                               */
/* -------------------------------------------------------------------------- */

const STANDEE_MODELS = [
  {
    id: "rollup",
    code: "STD-001",
    name: "Roll-Up Standee",
    clientTitle: "Indoor / Portable Event Standee",
    clientSub: "Easy carry bag, rolls up in 10 seconds — ideal for offices, malls & exhibitions",
    image: "/images/standee/rollup-standee.jpg",
  },
  {
    id: "iron-frame",
    code: "STD-002",
    name: "Iron Frame Standee",
    clientTitle: "Heavy-Duty Outdoor Standee",
    clientSub: "Strong welded frame built for streets, gates, petrol pumps & windy spots",
    image: "/images/standee/iron-frame-standee.jpg",
  },
  {
    id: "hut",
    code: "STD-003",
    name: "Standee Hut (A-Frame)",
    clientTitle: "Shopfront A-Board / Tent Standee",
    clientSub: "Double-sided triangular sidewalk sign for cafes, shops & showrooms",
    image: "/images/standee/hut-aframe-standee.avif",
  },
];

const ROLLUP_MACHINES = {
  standard: {
    id: "standard",
    name: "Standard Aluminium Roll-Up Machine Base",
    clientTitle: "Standard Portable Base",
    clientSub: "Lightweight aluminium stand with carry bag",
    rates: { 2.5: 1250, 3: 1350 },
  },
  luxury: {
    id: "luxury",
    name: "Luxury Broad Base Teardrop Roll-Up Machine",
    clientTitle: "Luxury Wide Base",
    clientSub: "Heavy teardrop wide base with chrome finish",
    rates: { 2.5: 1200, 3: 1500 },
  },
};

const ROLLUP_MODES = [
  { id: "complete", label: "Complete Standee", sub: "Stand + Printed Banner" },
  { id: "machine-only", label: "Stand Only", sub: "Hardware & carry bag" },
  { id: "banner-only", label: "Banner Print Only", sub: "Replacement print" },
];

const HUT_FRAMES = {
  "iron-3kg": {
    id: "iron-3kg",
    name: "Iron Frame - Light (3 kg)",
    clientTitle: "Light Iron Frame",
    clientSub: "Easy to move daily in & out of the shop",
    rate: 35,
    allowedMedia: ["star-flex"],
  },
  "iron-5kg": {
    id: "iron-5kg",
    name: "Iron Frame - Heavy (5 kg)",
    clientTitle: "Heavy Iron Frame",
    clientSub: "Extra stability for windy outdoor fronts",
    rate: 50,
    allowedMedia: ["star-flex"],
  },
  wooden: {
    id: "wooden",
    name: "Wooden Timber Frame",
    clientTitle: "Classic Wooden Frame",
    clientSub: "Traditional easel look for cafes & boutiques",
    rate: 20,
    allowedMedia: ["normal-flex", "star-flex"],
  },
};

const HUT_MEDIA = {
  "normal-flex": {
    id: "normal-flex",
    name: "Normal Frontlit Flex",
    clientTitle: "Standard Print",
    rate: 20,
  },
  "star-flex": {
    id: "star-flex",
    name: "Star Flex - High Gloss Finish",
    clientTitle: "Premium High Gloss",
    rate: 30,
  },
};

const IRON_SIZE_PRESETS = [
  { label: "2 × 5 ft", w: 2, h: 5 },
  { label: "3 × 5 ft", w: 3, h: 5 },
  { label: "3 × 6 ft", w: 3, h: 6 },
  { label: "4 × 6 ft", w: 4, h: 6 },
];

const HUT_SIZE_PRESETS = [
  { label: "2 × 3 ft", w: 2, h: 3 },
  { label: "2.5 × 3 ft", w: 2.5, h: 3 },
  { label: "3 × 4 ft", w: 3, h: 4 },
  { label: "3 × 5 ft", w: 3, h: 5 },
  { label: "3 × 6 ft", w: 3, h: 6 },
];

const ROLLUP_FLEX_RATE = 30;
const IRON_FLEX_RATE = 30;
const IRON_PIPE_RATE = 35;
const ANGLE_LEG_RATE = 50;
const SUPPORT_ROD_RATE = 80;
const HINGE_RATE = 15;

const rupee = (n) => `₹${Math.round(n || 0).toLocaleString("en-IN")}`;

/* -------------------------------------------------------------------------- */
/*  Small UI building blocks                                                  */
/* -------------------------------------------------------------------------- */

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/25";

function Section({ step, title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
          {step}
        </span>
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function FieldLabel({ children, aside }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <span className="text-sm font-medium text-slate-700">{children}</span>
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
      className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${ring} ${
        active
          ? "border-orange-600 bg-orange-50 text-orange-900"
          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
      }`}
    >
      {children}
    </button>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div
      role="radiogroup"
      className="grid gap-1 rounded-lg bg-slate-100 p-1"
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

function Stepper({
  id,
  label,
  aside,
  value,
  onChange,
  step,
  min,
  max = Infinity,
  integer = false,
  prefix,
}) {
  const parse = integer ? (v) => parseInt(v, 10) : (v) => parseFloat(v);
  const current = parse(value);
  const clamp = (n) => Math.max(min, Math.min(max, Number(n.toFixed(2))));
  const nudge = (d) =>
    onChange(clamp((Number.isNaN(current) ? min : current) + d));

  const btn =
    "flex h-11 w-11 shrink-0 items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-30 cursor-pointer";

  return (
    <div>
      <FieldLabel aside={aside}>{label}</FieldLabel>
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
        {prefix && (
          <span className="pointer-events-none flex items-center pl-2 text-sm text-slate-400">
            {prefix}
          </span>
        )}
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

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export default function StandeeGuidedWizard({
  initialModel = null,
  rollupProduct,
  ironStandieProduct,
  hutStandieProduct,
}) {
  const { addToQuote, clientInfo, updateClientInfo } = useQuote();
  const { isAdmin } = useAuth();

  // Admin toggle between Guided Wizard and full technical forms
  const [viewMode, setViewMode] = useState("guided"); // "guided" | "quick"
  const isGuided = !isAdmin || viewMode === "guided";

  // Wizard progress state
  const [currentStep, setCurrentStep] = useState(1); // 1..4, 5 = Quote revealed
  const [priceRevealed, setPriceRevealed] = useState(false);
  const [modelId, setModelId] = useState(initialModel || null);

  // Roll-Up state
  const [rollupMode, setRollupMode] = useState("complete");
  const [rollupMachine, setRollupMachine] = useState("standard");
  const [rollupWidth, setRollupWidth] = useState(2.5);
  const [rollupHeight, setRollupHeight] = useState(6);

  // Iron Frame state
  const [ironWidth, setIronWidth] = useState(3);
  const [ironHeight, setIronHeight] = useState(5);
  const [ironLegs, setIronLegs] = useState(1);
  const [ironDoubleSided, setIronDoubleSided] = useState(true);
  const [ironAngleFt, setIronAngleFt] = useState(2);
  const [ironSupports, setIronSupports] = useState(4);

  // Hut A-Frame state
  const [hutFrame, setHutFrame] = useState("iron-3kg");
  const [hutMedia, setHutMedia] = useState("star-flex");
  const [hutWidth, setHutWidth] = useState(3);
  const [hutHeight, setHutHeight] = useState(4);
  const [hutLegs, setHutLegs] = useState(1);
  const [hutDoubleSided, setHutDoubleSided] = useState(true);
  const [hutHinges, setHutHinges] = useState(2);

  // Shared quote state
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [clientName, setClientName] = useState(clientInfo?.clientName || "");
  const [clientPhone, setClientPhone] = useState(clientInfo?.phone || "");
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  useEffect(() => {
    if (clientInfo?.clientName && !clientName) setClientName(clientInfo.clientName);
    if (clientInfo?.phone && !clientPhone) setClientPhone(clientInfo.phone);
  }, [clientInfo]);

  const activeModel =
    STANDEE_MODELS.find((m) => m.id === modelId) || STANDEE_MODELS[0];
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  const maxUnlockedStep = useMemo(() => {
    if (!modelId) return 1;
    return priceRevealed ? 5 : 4;
  }, [modelId, priceRevealed]);

  const goToStep = (stepNum) => {
    if (stepNum < 1) return;
    if (stepNum === 5 && !priceRevealed) return;
    if (stepNum > maxUnlockedStep) return;
    setCurrentStep(stepNum);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectModel = (id) => {
    setModelId(id);
    setPriceRevealed(false);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetAll = () => {
    setCurrentStep(1);
    setPriceRevealed(false);
    setModelId(null);
    setQuantity(1);
    setDiscount(0);
    setCopiedWhatsApp(false);
    setAddedSuccess(false);
    setPdfSuccess(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* -------------------- Exact Pricing Calculations -------------------- */

  const calc = useMemo(() => {
    if (modelId === "rollup") {
      const m = ROLLUP_MACHINES[rollupMachine];
      const includeMachine = rollupMode !== "banner-only";
      const includeBanner = rollupMode !== "machine-only";
      const w = Number(rollupWidth) || 2.5;
      const h = Math.max(1, Math.min(6, Number(rollupHeight) || 6));
      const area = parseFloat((w * h).toFixed(2));
      const machineCost = includeMachine ? m.rates[w] || 1250 : 0;
      const bannerCost = includeBanner ? Math.round(area * ROLLUP_FLEX_RATE) : 0;
      const unitTotal = machineCost + bannerCost;
      const rows = [
        includeMachine
          ? { label: m.clientTitle, value: machineCost * qty }
          : null,
        includeBanner
          ? { label: `Printed Banner (${area} sq ft)`, value: bannerCost * qty }
          : null,
      ].filter(Boolean);
      return {
        sizeLabel: `${w} × ${h} ft`,
        area,
        unitTotal,
        machineCost,
        bannerCost,
        includeMachine,
        includeBanner,
        rows,
      };
    }

    if (modelId === "iron-frame") {
      const w = Math.max(0.5, Number(ironWidth) || 3);
      const h = Math.max(1, Number(ironHeight) || 5);
      const leg = Math.max(0, Number(ironLegs) || 0);
      const totalH = parseFloat((h + leg).toFixed(2));
      const area = parseFloat((w * h).toFixed(2));
      const sides = ironDoubleSided ? 2 : 1;
      const flexCost = Math.round(area * IRON_FLEX_RATE) * sides;
      const ironRunningFt = parseFloat((totalH * 2 + w * 2).toFixed(2));
      const ironCost = Math.round(ironRunningFt * IRON_PIPE_RATE);
      const angleFt = Math.max(0, Number(ironAngleFt) || 0);
      const angleCost = Math.round(angleFt * ANGLE_LEG_RATE);
      const supports = Math.max(0, parseInt(ironSupports, 10) || 0);
      const supportCost = Math.round(supports * SUPPORT_ROD_RATE);
      const unitTotal = flexCost + ironCost + angleCost + supportCost;
      return {
        sizeLabel: `${w} × ${h} ft (+${leg} ft legs)`,
        totalH,
        area,
        sides,
        ironRunningFt,
        flexCost,
        ironCost,
        angleFt,
        angleCost,
        supports,
        supportCost,
        unitTotal,
        rows: [
          {
            label: `Flex Printing (${ironDoubleSided ? "Both sides" : "Single side"})`,
            value: flexCost * qty,
          },
          { label: `Iron Frame (${ironRunningFt} ft)`, value: ironCost * qty },
          angleCost > 0
            ? { label: `Angle Legs (${angleFt} ft)`, value: angleCost * qty }
            : null,
          supportCost > 0
            ? { label: `Support Rods (${supports})`, value: supportCost * qty }
            : null,
        ].filter(Boolean),
      };
    }

    // Hut A-Frame
    const f = HUT_FRAMES[hutFrame];
    const effectiveMediaId = f.allowedMedia.includes(hutMedia)
      ? hutMedia
      : "star-flex";
    const media = HUT_MEDIA[effectiveMediaId];
    const w = Math.max(1, Number(hutWidth) || 3);
    const h = Math.max(1.5, Number(hutHeight) || 4);
    const leg = Math.max(0, Number(hutLegs) || 0);
    const totalH = parseFloat((h + leg).toFixed(2));
    const area = parseFloat((w * h).toFixed(2));
    const sides = hutDoubleSided ? 2 : 1;
    const runningFt = parseFloat((totalH * 4 + w * 4).toFixed(2));
    const frameCost = Math.round(runningFt * f.rate);
    const flexCost = Math.round(area * media.rate) * sides;
    const hinges = Math.max(1, parseInt(hutHinges, 10) || 2);
    const hingeCost = Math.round(hinges * HINGE_RATE);
    const unitTotal = frameCost + flexCost + hingeCost;
    return {
      frame: f,
      media,
      sizeLabel: `${w} × ${h} ft (+${leg} ft legs)`,
      totalH,
      area,
      sides,
      runningFt,
      frameCost,
      flexCost,
      hinges,
      hingeCost,
      unitTotal,
      rows: [
        { label: `${f.clientTitle} (${runningFt} ft)`, value: frameCost * qty },
        {
          label: `Flex Print (${hutDoubleSided ? "Both sides" : "Single side"})`,
          value: flexCost * qty,
        },
        { label: `Hinges (${hinges} pcs)`, value: hingeCost * qty },
      ],
    };
  }, [
    modelId,
    rollupMode,
    rollupMachine,
    rollupWidth,
    rollupHeight,
    ironWidth,
    ironHeight,
    ironLegs,
    ironDoubleSided,
    ironAngleFt,
    ironSupports,
    hutFrame,
    hutMedia,
    hutWidth,
    hutHeight,
    hutLegs,
    hutDoubleSided,
    hutHinges,
    qty,
  ]);

  const grossSubtotal = Math.round(calc.unitTotal * qty);
  const validDiscount = Math.max(
    0,
    Math.min(grossSubtotal, parseFloat(discount) || 0),
  );
  const totalAmount = Math.max(0, grossSubtotal - validDiscount);
  const perUnitFinal = Math.round(totalAmount / qty);

  const handleRevealPrice = () => {
    setPriceRevealed(true);
    setCurrentStep(5);
    setTimeout(() => {
      const el = document.getElementById("standee-quote");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  const handleCopyWhatsApp = async () => {
    const title = isAdmin ? activeModel.name : activeModel.clientTitle;
    const lines = [
      `*A2V Prints — Standee Quotation*`,
      clientName.trim() ? `Client: ${clientName.trim()}` : null,
      `Standee: ${title}`,
      `Size: ${calc.sizeLabel}`,
      `Quantity: ${qty}`,
      validDiscount > 0 ? `Discount: -${rupee(validDiscount)}` : null,
      `*Total: ${rupee(totalAmount)}${qty > 1 ? ` (${rupee(perUnitFinal)}/unit)` : ""}*`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
    } catch {
      const ta = document.createElement("textarea");
      ta.value = lines.join("\n");
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  };

  const handleAddToQuote = () => {
    const baseProd =
      modelId === "rollup"
        ? rollupProduct
        : modelId === "iron-frame"
          ? ironStandieProduct
          : hutStandieProduct;

    const prod = {
      id: baseProd?.id || activeModel.code,
      code: baseProd?.code || activeModel.code,
      name: `${isAdmin ? activeModel.name : activeModel.clientTitle} (${calc.sizeLabel})`,
      slug: baseProd?.slug || `standee-${modelId}`,
      unitName: "Unit",
    };

    const opts = {
      Model: isAdmin ? activeModel.name : activeModel.clientTitle,
      Size: calc.sizeLabel,
      Quantity: `${qty}`,
      ...(validDiscount > 0
        ? { Discount: `- ${rupee(validDiscount)}` }
        : {}),
    };

    const calcPayload = {
      subtotal: grossSubtotal,
      discount: validDiscount,
      baseAmount: totalAmount,
      totalAmount,
      quantity: qty,
      unitPrice: perUnitFinal,
      optionsAdjustments: [],
      gstRate: 0,
      gstAmount: 0,
    };

    addToQuote(prod, opts, qty, calcPayload);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      if (clientName || clientPhone) {
        updateClientInfo({ clientName, phone: clientPhone });
      }
      const cInfo = {
        clientName:
          clientName.trim() || clientInfo?.clientName || "Walk-in Client",
        phone: clientPhone.trim() || clientInfo?.phone || "",
      };

      if (modelId === "rollup") {
        const m = ROLLUP_MACHINES[rollupMachine];
        generateRollUpStandieQuotationPdf({
          orderMode: rollupMode,
          standeeSize: calc.sizeLabel,
          validWidth: rollupWidth,
          validHeight: rollupHeight,
          totalArea: calc.area,
          machineName: isAdmin ? m.name : m.clientTitle,
          machineRate: calc.machineCost,
          mediaName: "Printed Banner",
          flexRate: ROLLUP_FLEX_RATE,
          flexCost: calc.bannerCost,
          quantity: qty,
          unitTotal: calc.unitTotal,
          grossSubtotal,
          validDiscount,
          totalAmount,
          clientInfo: cInfo,
          productName: "Roll-Up Standee",
        });
      } else if (modelId === "iron-frame") {
        generateStandieQuotationPdf({
          standeeSize: `${ironWidth} × ${calc.totalH} Ft`,
          validWidth: ironWidth,
          validHeight: ironHeight,
          totalStandeeHeight: calc.totalH,
          legClearance: ironLegs,
          flexHeight: ironHeight,
          flexWidth: ironWidth,
          flexArea: calc.area,
          isDoubleSided: ironDoubleSided,
          mediaName: isAdmin ? "Star Flex - High Gloss Finish" : "Outdoor Flex Print",
          flexRate: IRON_FLEX_RATE,
          flexCost: calc.flexCost,
          ironRunningFt: calc.ironRunningFt,
          ironRate: IRON_PIPE_RATE,
          ironCost: calc.ironCost,
          angleBaseFt: calc.angleFt,
          angleRate: ANGLE_LEG_RATE,
          angleCost: calc.angleCost,
          supportCount: calc.supports,
          supportRate: SUPPORT_ROD_RATE,
          supportCost: calc.supportCost,
          quantity: qty,
          unitTotal: calc.unitTotal,
          grossSubtotal,
          validDiscount,
          totalAmount,
          clientInfo: cInfo,
          productName: "Heavy-Duty Standee Display",
        });
      } else {
        generateStandieHutQuotationPdf({
          standeeSize: `${hutWidth} × ${calc.totalH} Ft`,
          validWidth: hutWidth,
          validHeight: hutHeight,
          totalStandeeHeight: calc.totalH,
          legClearance: hutLegs,
          flexArea: calc.area,
          isDoubleSided: hutDoubleSided,
          frameName: isAdmin ? calc.frame.name : calc.frame.clientTitle,
          frameRunningFt: calc.runningFt,
          frameRate: calc.frame.rate,
          frameCost: calc.frameCost,
          mediaName: isAdmin ? calc.media.name : calc.media.clientTitle,
          flexRate: calc.media.rate,
          flexCost: calc.flexCost,
          hingesCount: calc.hinges,
          hingeRate: HINGE_RATE,
          hingesCost: calc.hingeCost,
          quantity: qty,
          unitTotal: calc.unitTotal,
          grossSubtotal,
          validDiscount,
          totalAmount,
          clientInfo: cInfo,
          productName: "A-Frame Tent Standee",
        });
      }
      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 3000);
    } catch (err) {
      console.error("Standee PDF generation failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  /* -------------------- Render -------------------- */

  // Admin Quick View falls back to the original detailed standalone forms
  if (!isGuided) {
    const activeQuick = modelId || initialModel || "rollup";
    return (
      <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Standee Calculators (Admin Quick Edit)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Direct access to full hardware rates and specs.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("guided")}
              className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Guided Wizard
            </button>
            <button
              type="button"
              onClick={() => setViewMode("quick")}
              className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm cursor-pointer"
            >
              <FiSliders className="h-3 w-3" />
              Quick Edit
            </button>
          </div>
        </header>

        <div className="flex flex-wrap gap-2">
          {STANDEE_MODELS.map((m) => (
            <Chip
              key={m.id}
              active={activeQuick === m.id}
              onClick={() => setModelId(m.id)}
            >
              {m.name}
            </Chip>
          ))}
        </div>

        {activeQuick === "rollup" && (
          <RollUpStandieOrderForm product={rollupProduct} />
        )}
        {activeQuick === "iron-frame" && (
          <StandieOrderForm product={ironStandieProduct} />
        )}
        {activeQuick === "hut" && (
          <StandieHutOrderForm product={hutStandieProduct} />
        )}
      </div>
    );
  }

  const wizardSteps = [
    { num: 1, label: "Usage", done: Boolean(modelId) },
    { num: 2, label: "Style", done: currentStep > 2 || priceRevealed },
    { num: 3, label: "Size & Qty", done: currentStep > 3 || priceRevealed },
    { num: 4, label: "Details", done: priceRevealed },
  ];

  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-white/88 backdrop-blur-xl border border-white/70 px-5 py-4 shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Standee — Guided Quote Builder
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pick where the standee will be used — the best standee type and final price are built step by step.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("guided")}
                className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm cursor-pointer"
              >
                Guided Wizard
              </button>
              <button
                type="button"
                onClick={() => setViewMode("quick")}
                className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <FiSliders className="h-3 w-3" />
                Quick Edit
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

      {/* Step Bar */}
      <nav
        aria-label="Standee quote steps"
        className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2"
      >
        {wizardSteps.map((s, idx) => {
          const unlocked = s.num <= maxUnlockedStep;
          const active = currentStep === s.num;
          return (
            <React.Fragment key={s.num}>
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => goToStep(s.num)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${ring} ${
                  active
                    ? "bg-orange-600 text-white cursor-pointer"
                    : s.done
                      ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                      : unlocked
                        ? "text-slate-700 hover:bg-slate-100 cursor-pointer"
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
          onClick={() => goToStep(5)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${ring} ${
            currentStep === 5 && priceRevealed
              ? "bg-slate-900 text-white cursor-pointer"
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

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column */}
        <div
          className={`space-y-6 ${
            currentStep === 1 ? "lg:col-span-12" : "lg:col-span-7"
          }`}
        >
          {/* STEP 1: Choose Standee by Use Case */}
          {currentStep === 1 && (
            <Section
              step={1}
              title="Where will the standee be placed?"
              subtitle="Click the matching option — the right standee model is selected automatically."
            >
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <FiMessageSquare className="h-3.5 w-3.5 text-orange-600" />
                Ask:{" "}
                <span className="font-medium text-slate-700">
                  “Is this for an indoor event/office, or outside a shop on the road?”
                </span>
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {STANDEE_MODELS.map((m) => {
                  const active = modelId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectModel(m.id)}
                      className={`group relative flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors cursor-pointer ${ring} ${
                        active
                          ? "border-orange-600 ring-1 ring-orange-600"
                          : "border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white p-3">
                        <img
                          src={m.image}
                          alt={m.clientTitle}
                          className="h-full w-full object-contain object-center transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                        {active && (
                          <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
                            <FiCheck className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <div className="flex-1 p-4">
                        <p className="text-sm font-semibold text-slate-900">
                          {m.clientTitle}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {m.clientSub}
                        </p>
                        {isAdmin && (
                          <span className="mt-2 inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            Admin: {m.name} (#{m.code})
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          {/* STEP 2: Style & Package */}
          {currentStep === 2 && modelId && (
            <Section
              step={2}
              title={`Configure ${isAdmin ? activeModel.name : activeModel.clientTitle}`}
              subtitle="Choose the package and print style."
            >
              {modelId === "rollup" && (
                <>
                  <div>
                    <FieldLabel>What does the client need?</FieldLabel>
                    <Segmented
                      value={rollupMode}
                      onChange={setRollupMode}
                      options={ROLLUP_MODES.map((o) => ({
                        value: o.id,
                        label: o.label,
                        sub: o.sub,
                      }))}
                    />
                  </div>

                  {rollupMode !== "banner-only" && (
                    <div>
                      <FieldLabel>Base quality</FieldLabel>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {Object.values(ROLLUP_MACHINES).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setRollupMachine(m.id)}
                            className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${ring} ${
                              rollupMachine === m.id
                                ? "border-orange-600 bg-orange-50/50 ring-1 ring-orange-600"
                                : "border-slate-200 bg-white hover:border-slate-400"
                            }`}
                          >
                            <p className="text-sm font-semibold text-slate-900">
                              {m.clientTitle}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {m.clientSub}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {modelId === "iron-frame" && (
                <div>
                  <FieldLabel>Print sides</FieldLabel>
                  <Segmented
                    value={ironDoubleSided ? "double" : "single"}
                    onChange={(v) => setIronDoubleSided(v === "double")}
                    options={[
                      { value: "double", label: "Both Sides", sub: "Visible front & back" },
                      { value: "single", label: "Single Side", sub: "Facing one direction" },
                    ]}
                  />
                </div>
              )}

              {modelId === "hut" && (
                <>
                  <div>
                    <FieldLabel>Frame strength</FieldLabel>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {Object.values(HUT_FRAMES).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setHutFrame(f.id);
                            if (!f.allowedMedia.includes(hutMedia)) {
                              setHutMedia("star-flex");
                            }
                          }}
                          className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${ring} ${
                            hutFrame === f.id
                              ? "border-orange-600 bg-orange-50/50 ring-1 ring-orange-600"
                              : "border-slate-200 bg-white hover:border-slate-400"
                          }`}
                        >
                          <p className="text-sm font-semibold text-slate-900">
                            {f.clientTitle}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {f.clientSub}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <FieldLabel>Print sides</FieldLabel>
                    <Segmented
                      value={hutDoubleSided ? "double" : "single"}
                      onChange={(v) => setHutDoubleSided(v === "double")}
                      options={[
                        { value: "double", label: "Both Sides", sub: "Double A-frame display" },
                        { value: "single", label: "Single Side", sub: "Front only" },
                      ]}
                    />
                  </div>
                </>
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
                  onClick={() => goToStep(3)}
                  className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 cursor-pointer ${ring}`}
                >
                  Next: Size & Quantity
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Section>
          )}

          {/* STEP 3: Size & Quantity */}
          {currentStep === 3 && modelId && (
            <Section
              step={3}
              title="Standee size & quantity"
              subtitle="Pick a standard size or enter custom dimensions."
            >
              {modelId === "rollup" && (
                <>
                  <div>
                    <FieldLabel>Width</FieldLabel>
                    <Segmented
                      value={rollupWidth}
                      onChange={setRollupWidth}
                      options={[
                        { value: 2.5, label: "2.5 ft", sub: "Standard width" },
                        { value: 3, label: "3 ft", sub: "Wide display" },
                      ]}
                    />
                  </div>
                  <div>
                    <FieldLabel>Height presets</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {[3, 4, 5, 6].map((h) => (
                        <Chip
                          key={h}
                          active={Number(rollupHeight) === h}
                          onClick={() => setRollupHeight(h)}
                        >
                          {h} ft tall
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <Stepper
                    id="rollup-height"
                    label="Custom height"
                    aside="feet (1–6 ft)"
                    value={rollupHeight}
                    onChange={setRollupHeight}
                    step={0.5}
                    min={1}
                    max={6}
                  />
                </>
              )}

              {modelId === "iron-frame" && (
                <>
                  <div>
                    <FieldLabel>Common sizes</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {IRON_SIZE_PRESETS.map((p) => (
                        <Chip
                          key={p.label}
                          active={Number(ironWidth) === p.w && Number(ironHeight) === p.h}
                          onClick={() => {
                            setIronWidth(p.w);
                            setIronHeight(p.h);
                          }}
                        >
                          {p.label}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Stepper
                      id="iron-w"
                      label="Width"
                      aside="feet"
                      value={ironWidth}
                      onChange={setIronWidth}
                      step={0.5}
                      min={1}
                      max={15}
                    />
                    <Stepper
                      id="iron-h"
                      label="Display Height"
                      aside="feet"
                      value={ironHeight}
                      onChange={setIronHeight}
                      step={0.5}
                      min={2}
                      max={15}
                    />
                    <Stepper
                      id="iron-legs"
                      label="Bottom Legs"
                      aside="feet"
                      value={ironLegs}
                      onChange={setIronLegs}
                      step={0.5}
                      min={0}
                      max={6}
                    />
                  </div>
                </>
              )}

              {modelId === "hut" && (
                <>
                  <div>
                    <FieldLabel>Common sizes</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {HUT_SIZE_PRESETS.map((p) => (
                        <Chip
                          key={p.label}
                          active={Number(hutWidth) === p.w && Number(hutHeight) === p.h}
                          onClick={() => {
                            setHutWidth(p.w);
                            setHutHeight(p.h);
                          }}
                        >
                          {p.label}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Stepper
                      id="hut-w"
                      label="Width"
                      aside="feet"
                      value={hutWidth}
                      onChange={setHutWidth}
                      step={0.5}
                      min={1}
                      max={10}
                    />
                    <Stepper
                      id="hut-h"
                      label="Display Height"
                      aside="feet"
                      value={hutHeight}
                      onChange={setHutHeight}
                      step={0.5}
                      min={1.5}
                      max={12}
                    />
                    <Stepper
                      id="hut-legs"
                      label="Bottom Legs"
                      aside="feet"
                      value={hutLegs}
                      onChange={setHutLegs}
                      step={0.5}
                      min={0}
                      max={2}
                    />
                  </div>
                </>
              )}

              <Stepper
                id="standee-qty"
                label="Quantity"
                value={quantity}
                onChange={setQuantity}
                step={1}
                min={1}
                integer
              />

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
                  onClick={() => goToStep(4)}
                  className={`inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 cursor-pointer ${ring}`}
                >
                  Next: Final Details
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Section>
          )}

          {/* STEP 4: Final Hardware Details */}
          {currentStep === 4 && modelId && (
            <Section
              step={4}
              title="Hardware details"
              subtitle="Confirm final build options, then reveal the quote price."
            >
              {modelId === "rollup" && (
                <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  Everything is ready for your{" "}
                  <strong>{ROLLUP_MACHINES[rollupMachine].clientTitle}</strong>{" "}
                  ({rollupWidth} × {rollupHeight} ft). Click below to see the final quote price.
                </p>
              )}

              {modelId === "iron-frame" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Stepper
                    id="iron-angle-ft"
                    label="Angle legs base"
                    aside="feet (standard: 2 ft)"
                    value={ironAngleFt}
                    onChange={setIronAngleFt}
                    step={0.5}
                    min={0}
                    max={10}
                  />
                  <Stepper
                    id="iron-supports"
                    label="Support rods"
                    aside="pieces (standard: 4)"
                    value={ironSupports}
                    onChange={setIronSupports}
                    step={1}
                    min={0}
                    max={12}
                    integer
                  />
                </div>
              )}

              {modelId === "hut" && (
                <div>
                  <FieldLabel>Top hinges</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {[2, 3, 4, 6].map((h) => (
                      <Chip
                        key={h}
                        active={Number(hutHinges) === h}
                        onClick={() => setHutHinges(h)}
                      >
                        {h} hinges
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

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
                  onClick={handleRevealPrice}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-orange-700 transition-colors cursor-pointer ${ring}`}
                >
                  Show Quote Price
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Section>
          )}

          {/* STEP 5: Completed Summary */}
          {currentStep === 5 && priceRevealed && (
            <Section
              step="✓"
              title="Standee requirements completed"
              subtitle="Click Edit on any step to update the quote."
            >
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/50">
                {[
                  {
                    step: 1,
                    label: "Standee Type",
                    value: isAdmin ? activeModel.name : activeModel.clientTitle,
                  },
                  {
                    step: 2,
                    label: "Style & Sides",
                    value:
                      modelId === "rollup"
                        ? `${ROLLUP_MODES.find((o) => o.id === rollupMode)?.label} · ${ROLLUP_MACHINES[rollupMachine].clientTitle}`
                        : modelId === "iron-frame"
                          ? ironDoubleSided
                            ? "Double-Sided"
                            : "Single-Sided"
                          : `${HUT_FRAMES[hutFrame].clientTitle} · ${hutDoubleSided ? "Both Sides" : "Single Side"}`,
                  },
                  {
                    step: 3,
                    label: "Size & Quantity",
                    value: `${calc.sizeLabel} · ${qty} unit${qty > 1 ? "s" : ""}`,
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
        </div>

        {/* Right Column: Preview (Steps 2+) & Quote (after Step 4) */}
        {currentStep >= 2 && modelId && (
          <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-5 lg:pr-1">
            {modelId === "rollup" && (
              <RollUpStandiePreview
                width={rollupWidth}
                height={rollupHeight}
                machineType={rollupMachine}
                orderMode={rollupMode}
              />
            )}
            {modelId === "iron-frame" && (
              <StandiePreview
                standeeHeight={ironHeight}
                standeeWidth={ironWidth}
                legClearance={ironLegs}
                isDoubleSided={ironDoubleSided}
                supportCount={ironSupports}
                angleBaseTotalFt={ironAngleFt}
              />
            )}
            {modelId === "hut" && (
              <StandieHutPreview
                width={hutWidth}
                height={hutHeight}
                legClearance={hutLegs}
                frameType={hutFrame}
                isDoubleSided={hutDoubleSided}
                hingesCount={hutHinges}
              />
            )}

            {priceRevealed && (
              <div
                id="standee-quote"
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <h3 className="text-sm font-semibold text-slate-900">
                  Quote Summary
                </h3>

                <div className="mt-3 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-4xl font-bold tabular-nums tracking-tight text-slate-900">
                      {rupee(totalAmount)}
                    </p>
                    {validDiscount > 0 && (
                      <p className="mt-0.5 text-sm tabular-nums text-slate-500 line-through">
                        {rupee(grossSubtotal)}
                      </p>
                    )}
                  </div>
                  {qty > 1 && (
                    <p className="pb-1 text-right text-sm text-slate-600">
                      <span className="block text-base font-semibold tabular-nums text-slate-900">
                        {rupee(perUnitFinal)}
                      </span>
                      per unit
                    </p>
                  )}
                </div>

                <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                  {calc.rows.map((r) => (
                    <div
                      key={r.label}
                      className="flex justify-between gap-4 py-2.5"
                    >
                      <dt className="text-slate-600">{r.label}</dt>
                      <dd className="text-right tabular-nums text-slate-900">
                        {rupee(r.value)}
                      </dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-medium text-slate-900">Subtotal</dt>
                    <dd className="text-right font-medium tabular-nums text-slate-900">
                      {rupee(grossSubtotal)}
                    </dd>
                  </div>
                  {validDiscount > 0 && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-600">Discount</dt>
                      <dd className="text-right tabular-nums text-emerald-700">
                        − {rupee(validDiscount)}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-5">
                  <Stepper
                    id="standee-discount"
                    label="Discount"
                    aside="Flat amount off"
                    value={discount}
                    onChange={setDiscount}
                    step={50}
                    min={0}
                    max={grossSubtotal}
                    prefix="₹"
                  />
                </div>

                <div className="mt-5 border-t border-slate-200 pt-5">
                  <p className="text-sm font-medium text-slate-700">
                    Client (shown on PDF)
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Walk-in client"
                      className={inputClass}
                    />
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Phone"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleAddToQuote}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 cursor-pointer ${ring}`}
                  >
                    {addedSuccess ? (
                      <>
                        <FiCheckCircle className="h-4 w-4" />
                        Added to quote
                      </>
                    ) : (
                      <>
                        <FiPlus className="h-4 w-4" />
                        Add to quote · {rupee(totalAmount)}
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handleCopyWhatsApp}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 cursor-pointer ${ring}`}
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
                      disabled={isGeneratingPdf}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:opacity-50 cursor-pointer ${ring}`}
                    >
                      {pdfSuccess ? (
                        <>
                          <FiCheckCircle className="h-4 w-4 text-emerald-600" />
                          Downloaded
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
    </div>
  );
}
