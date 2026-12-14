import React, { useState, useMemo, useEffect } from "react";
import {
  FiPlus,
  FiMinus,
  FiCheckCircle,
  FiDownload,
  FiTrash2,
  FiRepeat,
  FiRotateCcw,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import FlexFramePreview from "./FlexFramePreview";
import { generateFlexQuotationPdf } from "@/lib/generateQuotationPdf";

/* -------------------------------------------------------------------------- */
/*  Rates                                                                     */
/* -------------------------------------------------------------------------- */

const FLEX_MATERIALS = [
  { label: "Normal Flex - ₹15 / sqft", name: "Normal Flex", pricePerSqFt: 15 },
  { label: "Star Flex - ₹25 / sqft", name: "Star Flex", pricePerSqFt: 25 },
  {
    label: "Mini Star Flex - ₹17 / sqft",
    name: "Mini Star Flex",
    pricePerSqFt: 17,
  },
  {
    label: "Black Out Flex - ₹18 / sqft",
    name: "Black Out Flex",
    pricePerSqFt: 18,
  },
  {
    label: "Custom Flex (Manual Price)",
    name: "Custom Flex",
    pricePerSqFt: 15,
  },
];

const BOARD_TYPES = [
  { label: "Not Required", name: "None", ratePerFt: 0 },
  { label: "Iron Board - ₹35 / running ft", name: "Iron Board", ratePerFt: 35 },
  {
    label: "Wooden Board - ₹25 / running ft",
    name: "Wooden Board",
    ratePerFt: 25,
  },
];

const ANGLE_RATE = 450; // per angle unit, per board
const PATTI_RATE = 100; // per patti unit, per board

const rupee = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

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
      aria-labelledby={`flex-step-${step}`}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h3
        id={`flex-step-${step}`}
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
      className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${ring} ${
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
            className={`rounded-md px-2.5 py-2 text-center text-sm font-medium transition-colors ${ring} ${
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

/** Number input with big − / + buttons. Empty while typing, clamped on blur. */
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
  suffix,
}) {
  const parse = integer ? (v) => parseInt(v, 10) : (v) => parseFloat(v);
  const current = parse(value);
  const clamp = (n) => Math.max(min, Math.min(max, Number(n.toFixed(3))));
  const nudge = (d) =>
    onChange(clamp((Number.isNaN(current) ? min : current) + d));

  const btn =
    "flex h-11 w-11 shrink-0 items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-30";

  return (
    <div>
      <FieldLabel htmlFor={id} aside={aside}>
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

/** One optional add-on: title + Not required / Required toggle, details when required. */
function ExtraRow({ title, help, value, onChange, children }) {
  return (
    <div className="space-y-4 border-t border-slate-200 pt-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-900">{title}</p>
          {help && <p className="text-xs text-slate-500">{help}</p>}
        </div>
        <Segmented
          label={title}
          value={value}
          onChange={onChange}
          className="w-52"
          options={[
            { value: "No", label: "Not needed" },
            { value: "Yes", label: "Required" },
          ]}
        />
      </div>
      {value === "Yes" && children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Form                                                                      */
/* -------------------------------------------------------------------------- */

export default function FlexBoardOrderForm({ product, onVariantSelect }) {
  const { addToQuote, clientInfo, updateClientInfo } = useQuote();

  // State
  const [clientName, setClientName] = useState(clientInfo?.clientName || "");
  const [clientPhone, setClientPhone] = useState(clientInfo?.phone || "");

  useEffect(() => {
    if (clientInfo?.clientName && !clientName) {
      setClientName(clientInfo.clientName);
    }
    if (clientInfo?.phone && !clientPhone) {
      setClientPhone(clientInfo.phone);
    }
  }, [clientInfo]);

  const [selectedMaterialLabel, setSelectedMaterialLabel] = useState(
    FLEX_MATERIALS[0].label,
  );
  const [flexRatePerSqFt, setFlexRatePerSqFt] = useState(
    FLEX_MATERIALS[0].pricePerSqFt,
  );
  const [height, setHeight] = useState(9);
  const [width, setWidth] = useState(18);
  const [boardType, setBoardType] = useState("None");
  const [boardRatePerFt, setBoardRatePerFt] = useState(35);
  const [hasSupportRod, setHasSupportRod] = useState("No");
  const [supportRodType, setSupportRodType] = useState("Horizontal");
  const [supportRodCount, setSupportRodCount] = useState(1);
  const [customRodLength, setCustomRodLength] = useState(3);

  const [hasFitting, setHasFitting] = useState("No");
  const [manualFittingPrice, setManualFittingPrice] = useState(0);
  const [hasAngle, setHasAngle] = useState("No");
  const [angleCount, setAngleCount] = useState(1);
  const [hasAnglePatti, setHasAnglePatti] = useState("No");
  const [anglePattiCount, setAnglePattiCount] = useState(1);
  const [customHardwareList, setCustomHardwareList] = useState([]);
  const [newHardwareName, setNewHardwareName] = useState("");
  const [newHardwarePrice, setNewHardwarePrice] = useState("");
  const [discount, setDiscount] = useState(0);

  const [quantity, setQuantity] = useState(1);
  const [downloadPdfOnAdd, setDownloadPdfOnAdd] = useState(true);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfGeneratedSuccess, setPdfGeneratedSuccess] = useState(false);

  const resetAll = () => {
    setSelectedMaterialLabel(FLEX_MATERIALS[0].label);
    setFlexRatePerSqFt(FLEX_MATERIALS[0].pricePerSqFt);
    setHeight(9);
    setWidth(18);
    setBoardType("None");
    setBoardRatePerFt(35);
    setHasSupportRod("No");
    setSupportRodType("Horizontal");
    setSupportRodCount(1);
    setCustomRodLength(3);
    setHasFitting("No");
    setManualFittingPrice(0);
    setHasAngle("No");
    setAngleCount(1);
    setHasAnglePatti("No");
    setAnglePattiCount(1);
    setCustomHardwareList([]);
    setNewHardwareName("");
    setNewHardwarePrice("");
    setDiscount(0);
    setQuantity(1);
  };

  const handleAddCustomHardware = () => {
    const trimmedName = newHardwareName.trim();
    if (!trimmedName) return;

    const priceNum = parseFloat(newHardwarePrice);
    const validPrice = isNaN(priceNum) ? 0 : Math.max(0, priceNum);

    const newItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
      name: trimmedName,
      price: validPrice,
    };

    setCustomHardwareList((prev) => [...prev, newItem]);
    setNewHardwareName("");
    setNewHardwarePrice("");
  };

  const handleRemoveCustomHardware = (id) => {
    setCustomHardwareList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateCustomHardware = (id, field, value) => {
    setCustomHardwareList((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            [field]:
              field === "price" ? Math.max(0, parseFloat(value) || 0) : value,
          };
        }
        return item;
      }),
    );
  };

  const handleMaterialChange = (newLabel) => {
    setSelectedMaterialLabel(newLabel);
    const matched = FLEX_MATERIALS.find((m) => m.label === newLabel);
    if (matched) {
      setFlexRatePerSqFt(matched.pricePerSqFt);
    }
    if (onVariantSelect) onVariantSelect(newLabel);
  };

  const handleBoardTypeChange = (newType) => {
    setBoardType(newType);
    const matched = BOARD_TYPES.find((b) => b.name === newType);
    if (matched && matched.ratePerFt > 0) {
      setBoardRatePerFt(matched.ratePerFt);
    }
  };

  // Safe numeric values (inputs can be empty while typing)
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const rodCount = Math.max(1, parseInt(supportRodCount, 10) || 1);
  const validFlexRate = Math.max(0.1, Number(flexRatePerSqFt) || 0);

  // Active flex material details with dynamic manual price
  const activeMaterial = useMemo(() => {
    const base =
      FLEX_MATERIALS.find((m) => m.label === selectedMaterialLabel) ||
      FLEX_MATERIALS[0];
    return {
      ...base,
      pricePerSqFt: validFlexRate,
      defaultRate: base.pricePerSqFt,
      isCustomPrice: validFlexRate !== base.pricePerSqFt,
    };
  }, [selectedMaterialLabel, validFlexRate]);

  const validBoardRate =
    boardType === "None" ? 0 : Math.max(0, Number(boardRatePerFt) || 0);

  // Active board type details with dynamic manual price
  const activeBoard = useMemo(() => {
    const base =
      BOARD_TYPES.find((b) => b.name === boardType) || BOARD_TYPES[0];
    return {
      ...base,
      ratePerFt: validBoardRate,
      defaultRate: base.ratePerFt,
      isCustomPrice: base.name !== "None" && validBoardRate !== base.ratePerFt,
    };
  }, [boardType, validBoardRate]);

  // Height & width
  const validHeight = Math.max(0.1, Number(height) || 0);
  const validWidth = Math.max(0.1, Number(width) || 0);
  const flexAreaSqFt = Math.round(validHeight * validWidth * 100) / 100;
  const flexPrintingPricePerUnit =
    Math.round(flexAreaSqFt * validFlexRate * 100) / 100;

  // Rods only count when a board frame is selected
  const rodsApplied = boardType !== "None" && hasSupportRod === "Yes";

  // Running feet for the board
  const runningFeetDetails = useMemo(() => {
    if (boardType === "None") {
      return {
        totalRunningFeet: 0,
        formula: "0 ft",
        outerPerimeter: 0,
        supportRunningFeet: 0,
      };
    }

    const outerPerimeter = validHeight + validWidth + validHeight + validWidth;
    let supportRunningFeet = 0;
    let rodLenText = "";

    if (hasSupportRod === "Yes" && rodCount > 0) {
      if (supportRodType === "Horizontal") {
        supportRunningFeet = validWidth * rodCount;
        rodLenText = `${validWidth} ft`;
      } else if (supportRodType === "Vertical") {
        supportRunningFeet = validHeight * rodCount;
        rodLenText = `${validHeight} ft`;
      } else if (supportRodType === "Custom") {
        const len = Number(customRodLength) || 0;
        supportRunningFeet = len * rodCount;
        rodLenText = `${len} ft`;
      }
    }

    const totalRunningFeet = outerPerimeter + supportRunningFeet;

    // Formula text matching the handwritten workings (e.g. 8 + 3 + 8 + 3 + 3)
    const formulaParts = [validHeight, validWidth, validHeight, validWidth];
    if (hasSupportRod === "Yes" && rodCount > 0) {
      for (let i = 0; i < rodCount; i++) {
        formulaParts.push(rodLenText);
      }
    }
    const formula = formulaParts.join(" + ");

    return {
      outerPerimeter,
      supportRunningFeet,
      totalRunningFeet: Math.round(totalRunningFeet * 100) / 100,
      formula,
    };
  }, [
    boardType,
    validHeight,
    validWidth,
    hasSupportRod,
    rodCount,
    supportRodType,
    customRodLength,
  ]);

  const boardCostPerUnit =
    Math.round(
      runningFeetDetails.totalRunningFeet * activeBoard.ratePerFt * 100,
    ) / 100;

  // Fitting charges (one-time, manual)
  const fittingChargesTotal = useMemo(() => {
    if (hasFitting !== "Yes") return 0;
    return Math.max(0, Number(manualFittingPrice) || 0);
  }, [hasFitting, manualFittingPrice]);

  // Angle (per board)
  const angleUnits =
    hasAngle === "Yes" ? Math.max(1, Number(angleCount) || 1) : 0;
  const angleCostPerUnit = angleUnits * ANGLE_RATE;

  // Angle patti (per board)
  const pattiUnits =
    hasAnglePatti === "Yes" ? Math.max(1, Number(anglePattiCount) || 1) : 0;
  const anglePattiCostPerUnit = pattiUnits * PATTI_RATE;

  // Custom hardware (one-time)
  const customHardwareTotal = useMemo(() => {
    return customHardwareList.reduce(
      (sum, item) => sum + Math.max(0, Number(item.price) || 0),
      0,
    );
  }, [customHardwareList]);

  // Totals
  const singleUnitCost =
    flexPrintingPricePerUnit +
    boardCostPerUnit +
    angleCostPerUnit +
    anglePattiCostPerUnit;
  const grossSubtotal =
    Math.round(
      (singleUnitCost * qty + fittingChargesTotal + customHardwareTotal) * 100,
    ) / 100;
  const discountAmount = Math.max(0, Number(discount) || 0);
  const validDiscount = Math.min(grossSubtotal, discountAmount);
  const totalAmount = Math.max(
    0,
    Math.round((grossSubtotal - validDiscount) * 100) / 100,
  );
  const perBoardFinal = Math.round((totalAmount / qty) * 100) / 100;

  const swapSize = () => {
    setHeight(width);
    setWidth(height);
  };

  const handleGeneratePdf = () => {
    setIsGeneratingPdf(true);
    try {
      if (clientName || clientPhone) {
        updateClientInfo({ clientName, phone: clientPhone });
      }

      generateFlexQuotationPdf({
        activeMaterial,
        validHeight,
        validWidth,
        flexAreaSqFt,
        flexPrintingPricePerUnit,
        activeBoard,
        runningFeetDetails,
        boardCostPerUnit,
        hasSupportRod: rodsApplied ? "Yes" : "No",
        supportRodCount: rodCount,
        supportRodType,
        customRodLength,
        hasFitting,
        fittingChargesTotal,
        hasAngle,
        angleUnits,
        angleCostPerUnit,
        hasAnglePatti,
        pattiUnits,
        anglePattiCostPerUnit,
        customHardwareList,
        customHardwareTotal,
        quantity: qty,
        grossSubtotal,
        validDiscount,
        totalAmount,
        clientInfo: {
          clientName:
            clientName.trim() || clientInfo?.clientName || "Walk-in Client",
          phone: clientPhone.trim() || clientInfo?.phone || "",
        },
      });
      setPdfGeneratedSuccess(true);
      setTimeout(() => setPdfGeneratedSuccess(false), 3000);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleAddOrder = (e) => {
    e.preventDefault();

    const selectedOptionsSummary = {
      "Flex Subcategory": `${activeMaterial.name} (₹${activeMaterial.pricePerSqFt}/sqft)${activeMaterial.isCustomPrice ? " [Manual Rate]" : ""}`,
      Dimensions: `${validHeight} ft × ${validWidth} ft (${flexAreaSqFt} sqft)`,
      "Flex Printing Price": `Rs. ${flexPrintingPricePerUnit.toLocaleString()}/-`,
      "Board Structure":
        activeBoard.name !== "None"
          ? `${activeBoard.name} (${runningFeetDetails.totalRunningFeet} Running Ft @ ₹${activeBoard.ratePerFt}/ft)${activeBoard.isCustomPrice ? " [Manual Rate]" : ""}`
          : "Not Required",
      "Support Rods": rodsApplied
        ? `${rodCount} Rod(s) [${supportRodType}]`
        : "Not Required",
      "Fitting Charges":
        hasFitting === "Yes"
          ? `Rs. ${fittingChargesTotal}/- (Manual Price)`
          : "Not Required",
      Angle:
        hasAngle === "Yes"
          ? `${angleUnits} unit(s) (Rs. ${(angleCostPerUnit * qty).toLocaleString()}/-)`
          : "Not Required",
      "Angle Patti":
        hasAnglePatti === "Yes"
          ? `${pattiUnits} unit(s) (Rs. ${anglePattiCostPerUnit * qty}/-)`
          : "Not Required",
      ...(customHardwareList.length > 0
        ? customHardwareList.reduce((acc, item) => {
            acc[`Custom Hardware: ${item.name}`] =
              `Rs. ${Number(item.price || 0).toLocaleString()}/-`;
            return acc;
          }, {})
        : {}),
      ...(validDiscount > 0
        ? { "Discount Applied": `- Rs. ${validDiscount.toLocaleString()}/-` }
        : {}),
    };

    const calculation = {
      quantity: qty,
      baseUnitPrice: singleUnitCost,
      optionsTotal: 0,
      subtotal: grossSubtotal,
      discount: validDiscount,
      gstRate: 0,
      gstAmount: 0,
      totalAmount,
      perUnitFinal: perBoardFinal,
      details: {
        flexPrintingPricePerUnit,
        boardCostPerUnit,
        fittingChargesTotal,
        hasFitting,
        angleCostPerUnit,
        angleUnits,
        anglePattiCostPerUnit,
        customHardwareTotal,
        customHardwareList,
        runningFeetDetails,
        grossSubtotal,
        discount: validDiscount,
      },
    };

    const activeProduct = {
      ...product,
      name: `Flex Board (${activeMaterial.name} ${validHeight}x${validWidth} ft)`,
      code:
        activeMaterial.name === "Star Flex"
          ? "FB-102"
          : activeMaterial.name === "Mini Star Flex"
            ? "FB-103"
            : activeMaterial.name === "Black Out Flex"
              ? "FB-104"
              : "FB-101",
    };

    addToQuote(activeProduct, selectedOptionsSummary, qty, calculation);
    setAddedSuccess(true);

    if (downloadPdfOnAdd) {
      try {
        handleGeneratePdf();
      } catch (err) {
        console.warn(
          "Could not generate PDF quotation on order submission:",
          err,
        );
      }
    }

    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const hardwareLabel = (item) => item.name || "Custom item";

  return (
    <form
      onSubmit={handleAddOrder}
      // Pressing Enter in a number field must not add the order by accident
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target.tagName === "INPUT")
          e.preventDefault();
      }}
      className="space-y-6 pb-24 text-slate-800 lg:pb-0"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Flex board quote
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose the flex and size, add the frame and extras, then add the
            price to a quote. The total updates as you go.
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

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ------------------------------------------------------------------ */}
        {/*  Inputs                                                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Flex + size */}
          <Section step={1} title="Flex, size and quantity">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">
                Flex type
              </p>
              <div className="flex flex-wrap gap-2">
                {FLEX_MATERIALS.map((m) => (
                  <Chip
                    key={m.label}
                    active={selectedMaterialLabel === m.label}
                    onClick={() => handleMaterialChange(m.label)}
                  >
                    {m.name === "Custom Flex"
                      ? "Custom (manual rate)"
                      : `${m.name} · ₹${m.pricePerSqFt}`}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <Stepper
                id="flex-rate"
                label="Rate per sq ft"
                aside="Edit to override the preset"
                value={flexRatePerSqFt}
                onChange={setFlexRatePerSqFt}
                step={1}
                min={0.5}
                prefix="₹"
              />
              {activeMaterial.isCustomPrice && (
                <button
                  type="button"
                  onClick={() => setFlexRatePerSqFt(activeMaterial.defaultRate)}
                  className={`mt-2 rounded-sm text-sm font-semibold text-orange-800 underline underline-offset-2 hover:text-orange-950 ${ring}`}
                >
                  Reset to ₹{activeMaterial.defaultRate} per sq ft
                </button>
              )}
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3">
              <Stepper
                id="flex-height"
                label="Height"
                aside="feet"
                value={height}
                onChange={setHeight}
                step={0.5}
                min={0.5}
              />
              <button
                type="button"
                onClick={swapSize}
                aria-label="Swap height and width"
                title="Swap height and width"
                className={`flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 ${ring}`}
              >
                <FiRepeat className="h-4 w-4" />
              </button>
              <Stepper
                id="flex-width"
                label="Width"
                aside="feet"
                value={width}
                onChange={setWidth}
                step={0.5}
                min={0.5}
              />
            </div>

            <Stepper
              id="board-quantity"
              label="Number of boards"
              value={quantity}
              onChange={setQuantity}
              step={1}
              min={1}
              integer
            />

            <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {validHeight} × {validWidth} ft ={" "}
              <strong className="font-semibold">{flexAreaSqFt} sq ft</strong> ×
              ₹{validFlexRate} ={" "}
              <strong className="font-semibold">
                {rupee(flexPrintingPricePerUnit)}
              </strong>{" "}
              flex printing per board.
            </p>
          </Section>

          {/* 2. Frame */}
          <Section step={2} title="Board frame">
            <Segmented
              label="Board type"
              value={boardType}
              onChange={handleBoardTypeChange}
              options={BOARD_TYPES.map((b) => ({
                value: b.name,
                label: b.name === "None" ? "No frame" : b.name,
                sub: b.ratePerFt > 0 ? `₹${b.ratePerFt}/ft` : undefined,
              }))}
            />

            {boardType !== "None" && (
              <>
                <div>
                  <Stepper
                    id="board-rate"
                    label={`${activeBoard.name} rate per running foot`}
                    aside="Edit to override the preset"
                    value={boardRatePerFt}
                    onChange={setBoardRatePerFt}
                    step={1}
                    min={1}
                    prefix="₹"
                    suffix="/ft"
                  />
                  {activeBoard.isCustomPrice && (
                    <button
                      type="button"
                      onClick={() => setBoardRatePerFt(activeBoard.defaultRate)}
                      className={`mt-2 rounded-sm text-sm font-semibold text-orange-800 underline underline-offset-2 hover:text-orange-950 ${ring}`}
                    >
                      Reset to ₹{activeBoard.defaultRate} per ft
                    </button>
                  )}
                </div>

                <ExtraRow
                  title="Support rod (mid stick)"
                  help="Adds running feet to the frame"
                  value={hasSupportRod}
                  onChange={setHasSupportRod}
                >
                  <Segmented
                    label="Rod direction"
                    value={supportRodType}
                    onChange={setSupportRodType}
                    options={[
                      {
                        value: "Horizontal",
                        label: "Horizontal",
                        sub: `${validWidth} ft`,
                      },
                      {
                        value: "Vertical",
                        label: "Vertical",
                        sub: `${validHeight} ft`,
                      },
                      { value: "Custom", label: "Custom length" },
                    ]}
                  />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Stepper
                      id="rod-count"
                      label="Number of rods"
                      value={supportRodCount}
                      onChange={setSupportRodCount}
                      step={1}
                      min={1}
                      max={10}
                      integer
                    />
                    {supportRodType === "Custom" && (
                      <Stepper
                        id="rod-length"
                        label="Rod length"
                        aside="feet"
                        value={customRodLength}
                        onChange={setCustomRodLength}
                        step={0.5}
                        min={0.5}
                      />
                    )}
                  </div>
                </ExtraRow>

                <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  Frame length:{" "}
                  <span className="tabular-nums">
                    {runningFeetDetails.formula}
                  </span>{" "}
                  ={" "}
                  <strong className="font-semibold">
                    {runningFeetDetails.totalRunningFeet} running ft
                  </strong>{" "}
                  × ₹{validBoardRate} ={" "}
                  <strong className="font-semibold">
                    {rupee(boardCostPerUnit)}
                  </strong>{" "}
                  per board.
                </p>
              </>
            )}
          </Section>

          {/* 3. Extras */}
          <Section step={3} title="Extras">
            <ExtraRow
              title="Fitting charges"
              help="One-time installation charge for the whole order"
              value={hasFitting}
              onChange={setHasFitting}
            >
              <Stepper
                id="fitting-price"
                label="Fitting amount"
                value={manualFittingPrice}
                onChange={setManualFittingPrice}
                step={50}
                min={0}
                prefix="₹"
              />
            </ExtraRow>

            <ExtraRow
              title="Angle"
              help={`₹${ANGLE_RATE} per unit, for each board`}
              value={hasAngle}
              onChange={setHasAngle}
            >
              <Stepper
                id="angle-count"
                label="Angle units"
                aside={`${rupee(angleUnits * ANGLE_RATE)} per board`}
                value={angleCount}
                onChange={setAngleCount}
                step={1}
                min={1}
                max={50}
                integer
              />
            </ExtraRow>

            <ExtraRow
              title="Angle patti"
              help={`₹${PATTI_RATE} per unit, for each board`}
              value={hasAnglePatti}
              onChange={setHasAnglePatti}
            >
              <Stepper
                id="patti-count"
                label="Patti units"
                aside={`${rupee(pattiUnits * PATTI_RATE)} per board`}
                value={anglePattiCount}
                onChange={setAnglePattiCount}
                step={1}
                min={1}
                max={50}
                integer
              />
            </ExtraRow>

            {/* Custom items */}
            <div className="space-y-3 border-t border-slate-200 pt-5">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Other items
                </p>
                <p className="text-xs text-slate-500">
                  Scaffolding, clamps, lighting or any other charge. Each is a
                  one-time amount for the whole order.
                </p>
              </div>

              {customHardwareList.length > 0 && (
                <ul className="space-y-2">
                  {customHardwareList.map((item) => (
                    <li key={item.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          handleUpdateCustomHardware(
                            item.id,
                            "name",
                            e.target.value,
                          )
                        }
                        aria-label="Item name"
                        placeholder="Item name"
                        className={`${inputClass} flex-1`}
                      />
                      <div className="relative w-28 shrink-0">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          inputMode="numeric"
                          value={item.price}
                          onChange={(e) =>
                            handleUpdateCustomHardware(
                              item.id,
                              "price",
                              e.target.value,
                            )
                          }
                          aria-label={`Price for ${hardwareLabel(item)}`}
                          className={`${inputClass} pl-7 text-right`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomHardware(item.id)}
                        aria-label={`Remove ${hardwareLabel(item)}`}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 ${ring}`}
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={newHardwareName}
                  onChange={(e) => setNewHardwareName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomHardware();
                    }
                  }}
                  aria-label="New item name"
                  placeholder="Item name, e.g. Scaffolding"
                  className={`${inputClass} flex-1`}
                />
                <div className="relative sm:w-28">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={newHardwarePrice}
                    onChange={(e) => setNewHardwarePrice(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomHardware();
                      }
                    }}
                    aria-label="New item price"
                    placeholder="Price"
                    className={`${inputClass} pl-7 text-right`}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddCustomHardware}
                  disabled={!newHardwareName.trim()}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:border-slate-400 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 ${ring}`}
                >
                  <FiPlus className="h-4 w-4" />
                  Add item
                </button>
              </div>
            </div>
          </Section>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/*  Live preview + quote                                               */}
        {/* ------------------------------------------------------------------ */}
        <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-5 lg:overflow-y-auto lg:pr-1">
          <FlexFramePreview
            height={validHeight}
            width={validWidth}
            boardType={boardType}
            supportRodType={supportRodType}
            supportRodCount={rodsApplied ? rodCount : 0}
            customRodLength={customRodLength}
            runningFeetDetails={runningFeetDetails}
          />

          <div
            id="flex-quote"
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <h3 className="text-sm font-semibold text-slate-900">Quote</h3>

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
                    {rupee(perBoardFinal)}
                  </span>
                  per board
                </p>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {qty} {qty === 1 ? "board" : "boards"} · {validHeight} ×{" "}
              {validWidth} ft · {activeMaterial.name}
              {boardType !== "None" ? ` · ${activeBoard.name}` : " · no frame"}
            </p>

            <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-600">
                  Flex printing
                  <span className="block text-xs text-slate-400">
                    {flexAreaSqFt} sq ft @ ₹{activeMaterial.pricePerSqFt}
                    {qty > 1 ? ` × ${qty}` : ""}
                  </span>
                </dt>
                <dd className="text-right tabular-nums text-slate-900">
                  {rupee(flexPrintingPricePerUnit * qty)}
                </dd>
              </div>

              {boardType !== "None" && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    {activeBoard.name}
                    <span className="block text-xs text-slate-400">
                      {runningFeetDetails.totalRunningFeet} ft @ ₹
                      {activeBoard.ratePerFt}
                      {qty > 1 ? ` × ${qty}` : ""}
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    {rupee(boardCostPerUnit * qty)}
                  </dd>
                </div>
              )}

              {hasAngle === "Yes" && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    Angle
                    <span className="block text-xs text-slate-400">
                      {angleUnits} unit{angleUnits > 1 ? "s" : ""} @ ₹
                      {ANGLE_RATE}
                      {qty > 1 ? ` × ${qty}` : ""}
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    {rupee(angleCostPerUnit * qty)}
                  </dd>
                </div>
              )}

              {hasAnglePatti === "Yes" && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    Angle patti
                    <span className="block text-xs text-slate-400">
                      {pattiUnits} unit{pattiUnits > 1 ? "s" : ""} @ ₹
                      {PATTI_RATE}
                      {qty > 1 ? ` × ${qty}` : ""}
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    {rupee(anglePattiCostPerUnit * qty)}
                  </dd>
                </div>
              )}

              {hasFitting === "Yes" && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">
                    Fitting
                    <span className="block text-xs text-slate-400">
                      One-time
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    {rupee(fittingChargesTotal)}
                  </dd>
                </div>
              )}

              {customHardwareList.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 py-2.5"
                >
                  <dt className="text-slate-600">
                    {hardwareLabel(item)}
                    <span className="block text-xs text-slate-400">
                      One-time
                    </span>
                  </dt>
                  <dd className="text-right tabular-nums text-slate-900">
                    {rupee(Number(item.price || 0))}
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

            {/* Discount */}
            <div className="mt-5">
              <Stepper
                id="flex-discount"
                label="Discount"
                aside="Flat amount off the subtotal"
                value={discount}
                onChange={setDiscount}
                step={50}
                min={0}
                max={grossSubtotal}
                prefix="₹"
              />
              {validDiscount > 0 && (
                <button
                  type="button"
                  onClick={() => setDiscount(0)}
                  className={`mt-2 rounded-sm text-sm font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900 ${ring}`}
                >
                  Clear discount
                </button>
              )}
            </div>

            {/* Client */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-sm font-medium text-slate-700">
                Client (shown on the quotation PDF)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="flex-client-name"
                    className="mb-1 block text-xs text-slate-500"
                  >
                    Name or company
                  </label>
                  <input
                    id="flex-client-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Walk-in client"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="flex-client-phone"
                    className="mb-1 block text-xs text-slate-500"
                  >
                    Phone
                  </label>
                  <input
                    id="flex-client-phone"
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={downloadPdfOnAdd}
                  onChange={(e) => setDownloadPdfOnAdd(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-orange-600"
                />
                Also download the quotation PDF when adding
              </label>

              <button
                type="submit"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 ${ring}`}
              >
                {addedSuccess ? (
                  <>
                    <FiCheckCircle className="h-4 w-4" />
                    Added to quote{downloadPdfOnAdd ? " · PDF downloaded" : ""}
                  </>
                ) : (
                  <>
                    <FiPlus className="h-4 w-4" />
                    Add to quote · {rupee(totalAmount)}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleGeneratePdf}
                disabled={isGeneratingPdf}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 ${ring}`}
              >
                {pdfGeneratedSuccess ? (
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
                    Download quotation (PDF) only
                  </>
                )}
              </button>

              <p role="status" aria-live="polite" className="sr-only">
                {addedSuccess ? "Added to quote." : ""}
                {pdfGeneratedSuccess ? "Quotation downloaded." : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phone / tablet: keep the total in view */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900">
            {rupee(totalAmount)}
          </p>
          <p className="text-xs text-slate-500">
            {qty} {qty === 1 ? "board" : "boards"} · {flexAreaSqFt} sq ft each
          </p>
        </div>
        <a
          href="#flex-quote"
          className={`rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 ${ring}`}
        >
          Review quote
        </a>
      </div>
    </form>
  );
}
