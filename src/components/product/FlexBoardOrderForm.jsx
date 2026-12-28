import React, { useState, useMemo, useEffect } from "react";
import {
  FiPlus,
  FiMinus,
  FiCheck,
  FiCheckCircle,
  FiDownload,
  FiTrash2,
  FiRepeat,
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
import FlexFramePreview from "./FlexFramePreview";
import { generateFlexQuotationPdf } from "@/lib/generateQuotationPdf";

/* -------------------------------------------------------------------------- */
/*  Rates & Plain-English Use-Case Presets                                    */
/* -------------------------------------------------------------------------- */

const FLEX_MATERIALS = [
  {
    id: "normal",
    label: "Normal Flex - ₹15 / sqft",
    name: "Normal Flex",
    pricePerSqFt: 15,
    clientTitle: "Indoor / Short-Term Banner",
    clientSub: "Best budget choice for events, indoor walls & short promos",
    image: "/digital-wizard/flex-outdoor-board.jpg",
  },
  {
    id: "mini_star",
    label: "Mini Star Flex - ₹17 / sqft",
    name: "Mini Star Flex",
    pricePerSqFt: 17,
    clientTitle: "Everyday Outdoor Board",
    clientSub: "Balanced strength & price for standard shop fronts",
    image: "/digital-wizard/mini-star-flex.jpg",
  },
  {
    id: "star",
    label: "Star Flex - ₹25 / sqft",
    name: "Star Flex",
    pricePerSqFt: 25,
    clientTitle: "Heavy-Duty Outdoor Board",
    clientSub: "Thick, bright colors, built for long-term sun & rain",
    image: "/digital-wizard/star-flex-banner.webp",
  },
  {
    id: "blackout",
    label: "Black Out Flex - ₹18 / sqft",
    name: "Black Out Flex",
    pricePerSqFt: 18,
    clientTitle: "Sun-Facing / Backlit Safe",
    clientSub: "Blocks light from behind so text stays crisp in bright sun",
    image: "/digital-wizard/blackout-flex.jpg",
  },
  {
    id: "custom",
    label: "Custom Flex (Manual Price)",
    name: "Custom Flex",
    pricePerSqFt: 15,
    adminOnly: true,
  },
];

const FLEX_SIZE_PRESETS = [
  { label: "4 × 2 ft", h: 2, w: 4 },
  { label: "6 × 3 ft", h: 3, w: 6 },
  { label: "8 × 4 ft", h: 4, w: 8 },
  { label: "10 × 4 ft", h: 4, w: 10 },
  { label: "12 × 6 ft", h: 6, w: 12 },
  { label: "18 × 9 ft", h: 9, w: 18 },
];

const BOARD_TYPES = [
  {
    label: "Not Required",
    name: "None",
    clientTitle: "Banner Only (No Frame)",
    clientSub: "Rolled flex sheet to tie with rope or mount on a wall",
    ratePerFt: 0,
  },
  {
    label: "Iron Board - ₹35 / running ft",
    name: "Iron Board",
    clientTitle: "Iron Frame Board",
    clientSub: "Strong welded metal frame for outdoor shop signage",
    ratePerFt: 35,
  },
  {
    label: "Wooden Board - ₹25 / running ft",
    name: "Wooden Board",
    clientTitle: "Wooden Frame Board",
    clientSub: "Lighter frame for indoor walls & semi-outdoor use",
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

function Section({ step, title, subtitle, children }) {
  return (
    <section
      aria-labelledby={`flex-step-${step}`}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
          {step}
        </span>
        <div>
          <h3
            id={`flex-step-${step}`}
            className="text-base font-semibold text-slate-900"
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
    "flex h-11 w-11 shrink-0 items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-30 cursor-pointer";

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
  const { isAdmin } = useAuth();

  // Admin can toggle between Guided Wizard and full single-page calculator
  const [viewMode, setViewMode] = useState("guided"); // "guided" | "quick"
  const isGuided = !isAdmin || viewMode === "guided";

  // Guided step state (starts strictly at Step 1 with nothing selected & price hidden)
  const [currentStep, setCurrentStep] = useState(1); // 1..4, or 5 = Quote revealed
  const [priceRevealed, setPriceRevealed] = useState(false);
  const [materialPicked, setMaterialPicked] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // Client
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

  // Quote inputs
  const [selectedMaterialLabel, setSelectedMaterialLabel] = useState(
    FLEX_MATERIALS[0].label,
  );
  const [flexRatePerSqFt, setFlexRatePerSqFt] = useState(
    FLEX_MATERIALS[0].pricePerSqFt,
  );
  const [height, setHeight] = useState(4);
  const [width, setWidth] = useState(8);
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

  const showPriceNow = !isGuided || priceRevealed;

  const maxUnlockedStep = useMemo(() => {
    if (!materialPicked) return 1;
    return priceRevealed ? 5 : 4;
  }, [materialPicked, priceRevealed]);

  const goToStep = (stepNum) => {
    if (stepNum < 1) return;
    if (stepNum === 5 && !priceRevealed) return;
    if (stepNum > maxUnlockedStep) return;
    setCurrentStep(stepNum);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetAll = () => {
    setCurrentStep(1);
    setPriceRevealed(false);
    setMaterialPicked(false);
    setCopiedWhatsApp(false);
    setSelectedMaterialLabel(FLEX_MATERIALS[0].label);
    setFlexRatePerSqFt(FLEX_MATERIALS[0].pricePerSqFt);
    setHeight(4);
    setWidth(8);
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMaterialSelect = (newLabel, advance = false) => {
    setSelectedMaterialLabel(newLabel);
    setMaterialPicked(true);
    setPriceRevealed(false);
    const matched = FLEX_MATERIALS.find((m) => m.label === newLabel);
    if (matched) {
      setFlexRatePerSqFt(matched.pricePerSqFt);
    }
    if (onVariantSelect) onVariantSelect(newLabel);
    if (advance && isGuided) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBoardTypeChange = (newType) => {
    setBoardType(newType);
    const matched = BOARD_TYPES.find((b) => b.name === newType);
    if (matched && matched.ratePerFt > 0) {
      setBoardRatePerFt(matched.ratePerFt);
    }
  };

  const handleAddCustomHardware = () => {
    const trimmedName = newHardwareName.trim();
    if (!trimmedName) return;
    const priceNum = parseFloat(newHardwarePrice);
    const validPrice = isNaN(priceNum) ? 0 : Math.max(0, priceNum);
    setCustomHardwareList((prev) => [
      ...prev,
      {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
        name: trimmedName,
        price: validPrice,
      },
    ]);
    setNewHardwareName("");
    setNewHardwarePrice("");
  };

  const handleRemoveCustomHardware = (id) => {
    setCustomHardwareList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateCustomHardware = (id, field, value) => {
    setCustomHardwareList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]:
                field === "price" ? Math.max(0, parseFloat(value) || 0) : value,
            }
          : item,
      ),
    );
  };

  // Safe numeric values
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const rodCount = Math.max(1, parseInt(supportRodCount, 10) || 1);
  const validFlexRate = Math.max(0.1, Number(flexRatePerSqFt) || 0);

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

  const validHeight = Math.max(0.1, Number(height) || 0);
  const validWidth = Math.max(0.1, Number(width) || 0);
  const flexAreaSqFt = Math.round(validHeight * validWidth * 100) / 100;
  const flexPrintingPricePerUnit =
    Math.round(flexAreaSqFt * validFlexRate * 100) / 100;

  const rodsApplied = boardType !== "None" && hasSupportRod === "Yes";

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
    const formulaParts = [validHeight, validWidth, validHeight, validWidth];
    if (hasSupportRod === "Yes" && rodCount > 0) {
      for (let i = 0; i < rodCount; i++) {
        formulaParts.push(rodLenText);
      }
    }

    return {
      outerPerimeter,
      supportRunningFeet,
      totalRunningFeet: Math.round(totalRunningFeet * 100) / 100,
      formula: formulaParts.join(" + "),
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

  const fittingChargesTotal =
    hasFitting === "Yes" ? Math.max(0, Number(manualFittingPrice) || 0) : 0;

  const angleUnits =
    hasAngle === "Yes" ? Math.max(1, Number(angleCount) || 1) : 0;
  const angleCostPerUnit = angleUnits * ANGLE_RATE;

  const pattiUnits =
    hasAnglePatti === "Yes" ? Math.max(1, Number(anglePattiCount) || 1) : 0;
  const anglePattiCostPerUnit = pattiUnits * PATTI_RATE;

  const customHardwareTotal = useMemo(
    () =>
      customHardwareList.reduce(
        (sum, item) => sum + Math.max(0, Number(item.price) || 0),
        0,
      ),
    [customHardwareList],
  );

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

  const displayFlexName = isAdmin
    ? activeMaterial.name
    : activeMaterial.clientTitle || activeMaterial.name;

  const handleRevealPrice = () => {
    setPriceRevealed(true);
    setCurrentStep(5);
    setTimeout(() => {
      const el = document.getElementById("flex-quote");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  const handleCopyWhatsApp = async () => {
    const lines = [
      `*A2V Prints — Flex Board Quotation*`,
      clientName.trim() ? `Client: ${clientName.trim()}` : null,
      `Flex Type: ${displayFlexName}`,
      `Size: ${validHeight} ft × ${validWidth} ft (${flexAreaSqFt} sq ft)`,
      `Boards: ${qty}`,
      `Frame: ${activeBoard.name !== "None" ? `${activeBoard.clientTitle} (${runningFeetDetails.totalRunningFeet} ft)` : "Banner Only (No Frame)"}`,
      hasFitting === "Yes" ? `Fitting: Included` : null,
      validDiscount > 0 ? `Discount: -${rupee(validDiscount)}` : null,
      `*Total: ${rupee(totalAmount)}${qty > 1 ? ` (${rupee(perBoardFinal)}/board)` : ""}*`,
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

  const handleGeneratePdf = () => {
    setIsGeneratingPdf(true);
    try {
      if (clientName || clientPhone) {
        updateClientInfo({ clientName, phone: clientPhone });
      }

      generateFlexQuotationPdf({
        activeMaterial: isAdmin
          ? activeMaterial
          : { ...activeMaterial, name: displayFlexName },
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
      "Flex Type": isAdmin
        ? `${activeMaterial.name} (₹${activeMaterial.pricePerSqFt}/sqft)${activeMaterial.isCustomPrice ? " [Manual Rate]" : ""}`
        : displayFlexName,
      Dimensions: `${validHeight} ft × ${validWidth} ft (${flexAreaSqFt} sqft)`,
      "Board Structure":
        activeBoard.name !== "None"
          ? `${activeBoard.name} (${runningFeetDetails.totalRunningFeet} Running Ft)`
          : "Not Required",
      "Support Rods": rodsApplied
        ? `${rodCount} Rod(s) [${supportRodType}]`
        : "Not Required",
      "Fitting Charges":
        hasFitting === "Yes"
          ? `Rs. ${fittingChargesTotal}/-`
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
      name: `Flex Board (${displayFlexName} ${validHeight}×${validWidth} ft)`,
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
        console.warn("Could not generate PDF quotation:", err);
      }
    }
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const hardwareLabel = (item) => item.name || "Custom item";

  const wizardSteps = [
    { num: 1, label: "Usage", done: materialPicked },
    { num: 2, label: "Size & Qty", done: currentStep > 2 || priceRevealed },
    { num: 3, label: "Frame", done: currentStep > 3 || priceRevealed },
    { num: 4, label: "Extras", done: priceRevealed },
  ];

  return (
    <form
      onSubmit={handleAddOrder}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target.tagName === "INPUT")
          e.preventDefault();
      }}
      className="space-y-6 pb-24 text-slate-800 lg:pb-0"
    >
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {isGuided ? "Flex Board — Guided Quote Builder" : "Flex board quote"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {isGuided
              ? "Answer each step for the client — the right flex type and final price appear after Step 4."
              : "Admin quick view: edit rates, frame, extras, and quote directly."}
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
                onClick={() => setViewMode("quick")}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  !isGuided
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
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

      {/* Step Indicator Bar */}
      {isGuided && (
        <nav
          aria-label="Flex quote steps"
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
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${ring} ${
              currentStep === 5 && priceRevealed
                ? "bg-slate-900 text-white cursor-pointer"
                : priceRevealed
                  ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  : "text-slate-400 opacity-55 cursor-not-allowed"
            }`}
          >
            {priceRevealed ? (
              <FiCheckCircle className="h-3.5 w-3.5" />
            ) : (
              <FiLock className="h-3.5 w-3.5" />
            )}
            Quote Price
          </button>
        </nav>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ------------------------------------------------------------------ */}
        {/*  Left Column                                                        */}
        {/* ------------------------------------------------------------------ */}
        <div
          className={`space-y-6 ${
            isGuided && currentStep === 1 ? "lg:col-span-12" : "lg:col-span-7"
          }`}
        >
          {/* STEP 1: Where will the flex be used? */}
          {(!isGuided || currentStep === 1) && (
            <Section
              step={1}
              title={
                isGuided
                  ? "Where will this flex board be used?"
                  : "Flex, size and quantity"
              }
              subtitle={
                isGuided
                  ? "Click the option that matches the client's requirement to continue."
                  : undefined
              }
            >
              {isGuided ? (
                <>
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <FiMessageSquare className="h-3.5 w-3.5 text-orange-600" />
                    Ask:{" "}
                    <span className="font-medium text-slate-700">
                      “Is this for indoor use, a regular outdoor shop board, or heavy sun/rain?”
                    </span>
                  </p>

                  <div
                    role="radiogroup"
                    aria-label="Flex usage type"
                    className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
                  >
                    {FLEX_MATERIALS.filter((m) => !m.adminOnly).map((m) => {
                      const active =
                        materialPicked && selectedMaterialLabel === m.label;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleMaterialSelect(m.label, true)}
                          className={`group relative flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors cursor-pointer ${ring} ${
                            active
                              ? "border-orange-600 ring-1 ring-orange-600"
                              : "border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                            <img
                              src={m.image}
                              alt={m.clientTitle}
                              className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
                            />
                            {active && (
                              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
                                <FiCheck className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <div className="flex-1 p-3.5">
                            <p className="text-sm font-semibold text-slate-900">
                              {m.clientTitle}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {m.clientSub}
                            </p>
                            {isAdmin && (
                              <span className="mt-2 inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                Admin: {m.name}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* Admin Quick View */
                <>
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-700">
                      Flex type
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {FLEX_MATERIALS.map((m) => (
                        <Chip
                          key={m.label}
                          active={selectedMaterialLabel === m.label}
                          onClick={() => handleMaterialSelect(m.label, false)}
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
                        onClick={() =>
                          setFlexRatePerSqFt(activeMaterial.defaultRate)
                        }
                        className={`mt-2 rounded-sm text-sm font-semibold text-orange-800 underline underline-offset-2 hover:text-orange-950 ${ring}`}
                      >
                        Reset to ₹{activeMaterial.defaultRate} per sq ft
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-3">
                    <Stepper
                      id="flex-height-quick"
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
                      className={`flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer ${ring}`}
                    >
                      <FiRepeat className="h-4 w-4" />
                    </button>
                    <Stepper
                      id="flex-width-quick"
                      label="Width"
                      aside="feet"
                      value={width}
                      onChange={setWidth}
                      step={0.5}
                      min={0.5}
                    />
                  </div>
                  <Stepper
                    id="board-quantity-quick"
                    label="Number of boards"
                    value={quantity}
                    onChange={setQuantity}
                    step={1}
                    min={1}
                    integer
                  />
                </>
              )}
            </Section>
          )}

          {/* STEP 2: Size & Quantity */}
          {isGuided && currentStep === 2 && (
            <Section
              step={2}
              title="Board size & quantity"
              subtitle="Pick a common shop board size or enter custom feet."
            >
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">
                  Common sizes
                </p>
                <div className="flex flex-wrap gap-2">
                  {FLEX_SIZE_PRESETS.map((p) => (
                    <Chip
                      key={p.label}
                      active={
                        Number(height) === p.h && Number(width) === p.w
                      }
                      onClick={() => {
                        setHeight(p.h);
                        setWidth(p.w);
                      }}
                    >
                      {p.label}
                    </Chip>
                  ))}
                </div>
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
                  className={`flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer ${ring}`}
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
                Total print area:{" "}
                <strong className="font-semibold text-slate-900">
                  {flexAreaSqFt} sq ft
                </strong>{" "}
                per board ({validHeight} × {validWidth} ft).
              </p>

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
                  Next: Frame & Support
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Section>
          )}

          {/* STEP 3: Frame & Support */}
          {(!isGuided || currentStep === 3) && (
            <Section
              step={isGuided ? 3 : 2}
              title="Board frame & support"
              subtitle={
                isGuided
                  ? "Does the client need a frame, or just the printed flex banner?"
                  : undefined
              }
            >
              <div
                role="radiogroup"
                aria-label="Board frame type"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {BOARD_TYPES.map((b) => {
                  const active = boardType === b.name;
                  return (
                    <button
                      key={b.name}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleBoardTypeChange(b.name)}
                      className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${ring} ${
                        active
                          ? "border-orange-600 bg-orange-50/50 ring-1 ring-orange-600"
                          : "border-slate-200 bg-white hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {b.clientTitle}
                        </p>
                        {active && (
                          <FiCheck className="h-4 w-4 shrink-0 text-orange-600" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {b.clientSub}
                      </p>
                      {showPriceNow && b.ratePerFt > 0 && (
                        <p className="mt-2 text-xs font-semibold text-orange-800">
                          ₹{b.ratePerFt} / running ft
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {boardType !== "None" && (
                <>
                  {isAdmin && !isGuided && (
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
                    </div>
                  )}

                  <ExtraRow
                    title="Support rod (mid stick)"
                    help="Recommended for wider boards so the frame stays rigid"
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
                    Total frame length:{" "}
                    <strong className="font-semibold text-slate-900">
                      {runningFeetDetails.totalRunningFeet} running ft
                    </strong>{" "}
                    per board.
                  </p>
                </>
              )}

              {isGuided && (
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
                    Next: Extras & Fitting
                    <FiArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </Section>
          )}

          {/* STEP 4: Extras & Fitting */}
          {(!isGuided || currentStep === 4) && (
            <Section
              step={isGuided ? 4 : 3}
              title="Extras & installation"
              subtitle={
                isGuided
                  ? "Add fitting or hardware if required, then reveal the quote price."
                  : undefined
              }
            >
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
                help={
                  showPriceNow
                    ? `₹${ANGLE_RATE} per unit, for each board`
                    : "Support brackets for mounting the board"
                }
                value={hasAngle}
                onChange={setHasAngle}
              >
                <Stepper
                  id="angle-count"
                  label="Angle units"
                  aside={
                    showPriceNow
                      ? `${rupee(angleUnits * ANGLE_RATE)} per board`
                      : undefined
                  }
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
                help={
                  showPriceNow
                    ? `₹${PATTI_RATE} per unit, for each board`
                    : "Side finishing strips around the frame"
                }
                value={hasAnglePatti}
                onChange={setHasAnglePatti}
              >
                <Stepper
                  id="patti-count"
                  label="Patti units"
                  aside={
                    showPriceNow
                      ? `${rupee(pattiUnits * PATTI_RATE)} per board`
                      : undefined
                  }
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
                    Scaffolding, clamps, lighting or any extra one-time charge.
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
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer ${ring}`}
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
                      placeholder="Price"
                      className={`${inputClass} pl-7 text-right`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomHardware}
                    disabled={!newHardwareName.trim()}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:border-slate-400 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40 cursor-pointer ${ring}`}
                  >
                    <FiPlus className="h-4 w-4" />
                    Add item
                  </button>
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
                    onClick={handleRevealPrice}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-orange-700 transition-colors cursor-pointer ${ring}`}
                  >
                    Show Quote Price
                    <FiArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </Section>
          )}

          {/* STEP 5: Completed Requirements Summary (after Step 4 reveals quote) */}
          {isGuided && currentStep === 5 && priceRevealed && (
            <Section
              step="✓"
              title="All flex board requirements completed"
              subtitle="Click Edit on any step to update the quote."
            >
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/50">
                {[
                  {
                    step: 1,
                    label: "Flex Type",
                    value: isAdmin
                      ? `${activeMaterial.clientTitle} · [${activeMaterial.name}]`
                      : displayFlexName,
                  },
                  {
                    step: 2,
                    label: "Size & Quantity",
                    value: `${validHeight} × ${validWidth} ft (${flexAreaSqFt} sq ft) · ${qty} ${qty === 1 ? "board" : "boards"}`,
                  },
                  {
                    step: 3,
                    label: "Frame & Support",
                    value:
                      boardType !== "None"
                        ? `${activeBoard.clientTitle} · ${runningFeetDetails.totalRunningFeet} ft${rodsApplied ? ` · ${rodCount} rod(s)` : ""}`
                        : "Banner Only (No Frame)",
                  },
                  {
                    step: 4,
                    label: "Extras",
                    value:
                      [
                        hasFitting === "Yes" ? "Fitting" : null,
                        hasAngle === "Yes" ? `Angle (${angleUnits})` : null,
                        hasAnglePatti === "Yes"
                          ? `Patti (${pattiUnits})`
                          : null,
                        customHardwareList.length > 0
                          ? `${customHardwareList.length} custom item(s)`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "None",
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

        {/* ------------------------------------------------------------------ */}
        {/*  Right Column: Frame preview (Steps 2+) & Quote (after Step 4)      */}
        {/* ------------------------------------------------------------------ */}
        {(!isGuided || currentStep >= 2) && (
          <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-5 lg:pr-1">
            <FlexFramePreview
              height={validHeight}
              width={validWidth}
              boardType={boardType}
              supportRodType={supportRodType}
              supportRodCount={rodsApplied ? rodCount : 0}
              customRodLength={customRodLength}
              runningFeetDetails={runningFeetDetails}
            />

            {showPriceNow && (
              <div
                id="flex-quote"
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
                        {rupee(perBoardFinal)}
                      </span>
                      per board
                    </p>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {qty} {qty === 1 ? "board" : "boards"} · {validHeight} ×{" "}
                  {validWidth} ft · {displayFlexName}
                </p>

                <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">
                      Flex printing
                      <span className="block text-xs text-slate-400">
                        {flexAreaSqFt} sq ft
                        {isAdmin ? ` @ ₹${activeMaterial.pricePerSqFt}` : ""}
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
                        {activeBoard.clientTitle}
                        <span className="block text-xs text-slate-400">
                          {runningFeetDetails.totalRunningFeet} ft
                          {isAdmin ? ` @ ₹${activeBoard.ratePerFt}` : ""}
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
                        Angle ({angleUnits} unit{angleUnits > 1 ? "s" : ""})
                      </dt>
                      <dd className="text-right tabular-nums text-slate-900">
                        {rupee(angleCostPerUnit * qty)}
                      </dd>
                    </div>
                  )}

                  {hasAnglePatti === "Yes" && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-600">
                        Angle patti ({pattiUnits} unit
                        {pattiUnits > 1 ? "s" : ""})
                      </dt>
                      <dd className="text-right tabular-nums text-slate-900">
                        {rupee(anglePattiCostPerUnit * qty)}
                      </dd>
                    </div>
                  )}

                  {hasFitting === "Yes" && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-600">Fitting (one-time)</dt>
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
                      className={`mt-2 rounded-sm text-sm font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900 cursor-pointer ${ring}`}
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
                <div className="mt-6 space-y-2.5">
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
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 cursor-pointer ${ring}`}
                  >
                    {addedSuccess ? (
                      <>
                        <FiCheckCircle className="h-4 w-4" />
                        Added to quote
                        {downloadPdfOnAdd ? " · PDF downloaded" : ""}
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
                      onClick={handleGeneratePdf}
                      disabled={isGeneratingPdf}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${ring}`}
                    >
                      {pdfGeneratedSuccess ? (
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

      {/* Phone / tablet sticky bar (only when price is revealed) */}
      {showPriceNow && (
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
      )}
    </form>
  );
}
