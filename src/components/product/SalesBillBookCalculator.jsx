import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  FiCheck,
  FiCheckCircle,
  FiCopy,
  FiDownload,
  FiShield,
  FiChevronDown,
  FiTruck,
  FiPlus,
  FiMinus,
  FiRotateCcw,
  FiAlertTriangle,
  FiRefreshCw,
  FiArrowRight,
  FiArrowLeft,
  FiLock,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import {
  fetchPaperMastersApi,
  fetchPrintingRatesApi,
  fetchBindingRatesApi,
  fetchFinishingRatesApi,
  fetchBookSizesApi,
} from "@/services/api";
import {
  SALES_BOOK_SIZE_RULES,
  SALES_BINDING_OPTIONS,
  getPapersForSizeRule,
  getAvailablePaperTypes,
  getAvailableGsms,
  getAvailableColours,
  selectLeastWastageSheetFromDb,
  resolveBindingRateForSizeAndPly,
  calculateSalesBillBookQuote,
} from "@/utils/salesBillBookEngine";
import { generateGeneralProductQuotationPdf } from "@/lib/generateQuotationPdf";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const PLY_OPTIONS = [
  {
    value: 1,
    label: "1-Ply",
    sub: "Single",
    sheets: [{ label: "White", bg: "#ffffff", border: "#cbd5e1" }],
  },
  {
    value: 2,
    label: "2-Ply",
    sub: "Duplicate",
    sheets: [
      { label: "White", bg: "#ffffff", border: "#cbd5e1" },
      { label: "Yellow", bg: "#fef08a", border: "#eab308" },
    ],
  },
  {
    value: 3,
    label: "3-Ply",
    sub: "Triplicate",
    sheets: [
      { label: "White", bg: "#ffffff", border: "#cbd5e1" },
      { label: "Yellow", bg: "#fef08a", border: "#eab308" },
      { label: "Pink", bg: "#fbcfe8", border: "#ec4899" },
    ],
  },
  {
    value: 4,
    label: "4-Ply",
    sub: "Quadruplicate",
    sheets: [
      { label: "White", bg: "#ffffff", border: "#cbd5e1" },
      { label: "Yellow", bg: "#fef08a", border: "#eab308" },
      { label: "Pink", bg: "#fbcfe8", border: "#ec4899" },
      { label: "Green", bg: "#bbf7d0", border: "#22c55e" },
    ],
  },
];

const SHEET_FILL_MAP = {
  white: { bg: "#ffffff", border: "#cbd5e1", line: "#e2e8f0" },
  yellow: { bg: "#fef08a", border: "#eab308", line: "#facc15" },
  pink: { bg: "#fbcfe8", border: "#ec4899", line: "#f472b6" },
  green: { bg: "#bbf7d0", border: "#22c55e", line: "#86efac" },
  blue: { bg: "#bfdbfe", border: "#3b82f6", line: "#93c5fd" },
  gray: { bg: "#e2e8f0", border: "#94a3b8", line: "#cbd5e1" },
  grey: { bg: "#e2e8f0", border: "#94a3b8", line: "#cbd5e1" },
  cream: { bg: "#fef3c7", border: "#d97706", line: "#fde68a" },
  orange: { bg: "#fed7aa", border: "#f97316", line: "#fdba74" },
};

const INK_HEX_MAP = {
  Black: "#0f172a",
  Red: "#dc2626",
  Blue: "#2563eb",
  Green: "#16a34a",
};

function CopySheetPreview({ colour, paperType, gsm, printing, inkColours, printSides }) {
  const key = String(colour || "white").toLowerCase().trim();
  const sheet = SHEET_FILL_MAP[key] || SHEET_FILL_MAP.white;
  const primaryInk = INK_HEX_MAP[inkColours?.[0]] || "#0f172a";
  const secondaryInk = INK_HEX_MAP[inkColours?.[1]] || primaryInk;
  const isBothSides = printing && printSides === "both";

  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-[#f1f0ec] border border-slate-200/70 p-3 w-full lg:w-44 flex-shrink-0 gap-2">
      <div className="relative w-28 h-32 flex items-center justify-center">
        {/* Back side peeking card when "Both sides" is selected */}
        {isBothSides && (
          <div
            aria-hidden="true"
            className="absolute right-0 top-1 w-20 h-28 rounded-md shadow-xs border"
            style={{
              backgroundColor: sheet.bg,
              borderColor: sheet.border,
              transform: "rotate(7deg)",
            }}
          >
            <div className="p-2 space-y-1.5 opacity-60">
              <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: secondaryInk }} />
              <div className="h-1 w-full rounded-full" style={{ backgroundColor: sheet.line }} />
              <div className="h-1 w-4/5 rounded-full" style={{ backgroundColor: sheet.line }} />
              <div className="h-1 w-full rounded-full" style={{ backgroundColor: sheet.line }} />
              <div className="h-1 w-3/4 rounded-full" style={{ backgroundColor: sheet.line }} />
            </div>
            <span className="absolute bottom-1 right-1 text-[8px] font-bold uppercase px-1 rounded bg-slate-900/70 text-white">
              Back
            </span>
          </div>
        )}

        {/* Main Front Sheet */}
        <div
          className={`relative w-22 h-28 rounded-md shadow-sm border transition-all ${
            isBothSides ? "-translate-x-2 -rotate-3" : ""
          }`}
          style={{
            backgroundColor: sheet.bg,
            borderColor: sheet.border,
            width: "84px",
          }}
        >
          {printing ? (
            <div className="p-2 flex flex-col h-full justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <div className="h-2 w-10 rounded-xs" style={{ backgroundColor: primaryInk }} />
                  <div className="h-2 w-3 rounded-xs" style={{ backgroundColor: secondaryInk }} />
                </div>
                <div className="h-px w-full opacity-50" style={{ backgroundColor: primaryInk }} />
                <div className="space-y-1 pt-0.5">
                  <div className="h-1 w-full rounded-full opacity-70" style={{ backgroundColor: sheet.line }} />
                  <div className="h-1 w-4/5 rounded-full opacity-70" style={{ backgroundColor: sheet.line }} />
                  <div className="h-1 w-full rounded-full opacity-70" style={{ backgroundColor: sheet.line }} />
                  <div className="h-1 w-3/5 rounded-full opacity-70" style={{ backgroundColor: sheet.line }} />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-dashed" style={{ borderColor: sheet.border }}>
                <div className="flex gap-0.5">
                  {(inkColours || ["Black"]).map((ink) => (
                    <span
                      key={ink}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: INK_HEX_MAP[ink] || "#0f172a" }}
                    />
                  ))}
                </div>
                <span className="text-[7px] font-bold uppercase text-slate-600">
                  {isBothSides ? "F+B" : "Front"}
                </span>
              </div>
            </div>
          ) : (
            <div className="h-full w-full flex items-center justify-center p-2 text-center">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 border border-dashed border-slate-400 rounded px-1.5 py-0.5">
                Blank
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="text-center leading-tight">
        <p className="text-[11px] font-bold text-slate-800 truncate max-w-[140px]">
          {colour || "White"} · {gsm} GSM
        </p>
        <p className="text-[10px] text-slate-500 truncate max-w-[140px]">
          {paperType || "Paper"}
        </p>
      </div>
    </div>
  );
}

function PlyVisual({ sheets }) {
  const count = sheets.length;
  // Render back sheets first so White (original) sits cleanly on top
  const reversed = [...sheets].reverse();
  const baseOffset = (count - 1) * 9;

  return (
    <div className="w-full h-24 rounded-lg bg-[#f1f0ec] border border-slate-200/70 flex items-center justify-center p-2 overflow-hidden">
      <svg viewBox="0 0 150 92" className="w-full h-full" aria-hidden="true">
        {reversed.map((sheet, revIdx) => {
          const origIdx = count - 1 - revIdx;
          const dx = origIdx * 10 - baseOffset / 2;
          const dy = origIdx * 4 - (count - 1) * 1.5;
          const x = 44 + dx;
          const y = 10 + dy;
          const isTop = origIdx === 0;
          return (
            <g key={sheet.label}>
              <rect
                x={x}
                y={y}
                width="62"
                height="68"
                rx="4"
                fill={sheet.bg}
                stroke={sheet.border}
                strokeWidth="1.5"
                filter="drop-shadow(0 2px 3px rgba(15,23,42,0.12))"
              />
              {isTop && (
                <>
                  <rect x={x + 7} y={y + 8} width="32" height="5" rx="2" fill="#0f172a" />
                  <rect x={x + 44} y={y + 8} width="11" height="5" rx="2" fill="#f97316" />
                  <line x1={x + 7} y1={y + 20} x2={x + 55} y2={y + 20} stroke="#cbd5e1" strokeWidth="1.2" />
                  <line x1={x + 7} y1={y + 29} x2={x + 55} y2={y + 29} stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1={x + 7} y1={y + 38} x2={x + 55} y2={y + 38} stroke="#e2e8f0" strokeWidth="1.2" />
                  <line x1={x + 7} y1={y + 47} x2={x + 55} y2={y + 47} stroke="#e2e8f0" strokeWidth="1.2" />
                  <rect x={x + 34} y={y + 54} width="21" height="6" rx="2" fill="#e2e8f0" />
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const LAYER_NAMES = [
  "Original (top copy)",
  "Duplicate carbon copy",
  "Triplicate carbon copy",
  "Quadruplicate carbon copy",
];

const INK_COLOURS = [
  { name: "Black", swatch: "bg-slate-900" },
  { name: "Red", swatch: "bg-red-600" },
  { name: "Blue", swatch: "bg-blue-600" },
  { name: "Green", swatch: "bg-green-600" },
];

const SHEET_DOT = {
  Yellow: "bg-amber-300 border-amber-400",
  Pink: "bg-pink-300 border-pink-400",
  Blue: "bg-sky-300 border-sky-400",
};

const SIZE_GROUP_LABELS = {
  "ISO A-Series": "ISO standard A-series",
  "Office & Letter": "Office and US letter sizes",
  "Fractional Demy": "Fractional demy press cuts",
  Specialty: "Specialty sizes",
};

const QUANTITY_PRESETS = [5, 10, 20, 50, 100, 200];
const SETS_PRESETS = [50, 100];

// Print process / ink are decided per layer below; these are the engine's global defaults.
const PRINT_PROCESS = "single_color_offset";
const INK_COLOUR = "Black";

const makeInitialPlies = () =>
  Array.from({ length: 4 }, (_, idx) => ({
    paperType: "",
    gsm: "",
    colour: "",
    inkColour: "Black",
    inkColours: ["Black"],
    printSides: "single",
    masterSource: idx === 0 ? "self" : "layer_1",
    printRequired: true,
  }));

const rupee = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const inkText = (ply) =>
  (Array.isArray(ply.inkColours) && ply.inkColours.length > 0 ? ply.inkColours : [ply.inkColour || "Black"]).join(" + ");

const plyPrintText = (ply) =>
  ply.printRequired === false
    ? "No print"
    : `${inkText(ply)}, ${ply.printSides === "both" ? "both sides" : "front only"}`;

/* -------------------------------------------------------------------------- */
/*  Small UI building blocks                                                  */
/* -------------------------------------------------------------------------- */

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/25";

function Section({ step, title, children }) {
  return (
    <section aria-labelledby={`bb-step-${step}`} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 id={`bb-step-${step}`} className="flex items-center gap-3 text-base font-semibold text-slate-900">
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

function Chip({ active, onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${ring} ${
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
        active ? "border-orange-600 bg-orange-50/60 ring-1 ring-orange-600" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

function Switch({ checked, onChange, label, help }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 text-left transition-colors hover:border-slate-300 ${ring}`}
    >
      <span>
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        {help && <span className="block text-xs text-slate-500">{help}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition-colors ${
          checked ? "justify-end bg-orange-600" : "justify-start bg-slate-300"
        }`}
      >
        <span className="h-4 w-4 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}

function SelectField({ id, label, value, onChange, disabled, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-slate-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-600/25 disabled:bg-slate-50 disabled:text-slate-400"
        >
          {children}
        </select>
        <FiChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        />
      </div>
    </div>
  );
}

/** Number input with big − / + buttons. Empty while typing, clamped on blur. */
function Stepper({ id, label, aside, value, onChange, step, min, max = Infinity, suffix }) {
  const current = parseInt(value, 10);
  const clamp = (n) => Math.max(min, Math.min(max, n));
  const nudge = (d) => onChange(clamp((Number.isNaN(current) ? min : current) + d));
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
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          value={value}
          onChange={(e) => onChange(e.target.value === "" ? "" : parseInt(e.target.value, 10))}
          onBlur={() => onChange(Number.isNaN(current) ? min : clamp(current))}
          className="w-full min-w-0 bg-transparent text-center text-base font-semibold tabular-nums text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {suffix && <span className="pointer-events-none flex items-center pr-2 text-sm text-slate-400">{suffix}</span>}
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

function BindingVisual({ name, image }) {
  if (image) {
    return (
      <div className="w-24 h-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 border border-slate-200/70">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover object-center"
        />
      </div>
    );
  }

  const key = String(name || "").toLowerCase();

  let accent = "#475569";
  let spine = "#1e293b";
  let tag = "BOOK";
  let style = "normal";

  if (key.includes("glue")) {
    accent = "#0ea5e9";
    spine = "#0369a1";
    tag = "GLUE";
    style = "glue";
  } else if (key.includes("gum")) {
    accent = "#f59e0b";
    spine = "#d97706";
    tag = "PAD";
    style = "gumming";
  } else if (key.includes("premium") || key.includes("hard")) {
    accent = "#b45309";
    spine = "#18181b";
    tag = "HARD";
    style = "premium";
  } else if (key.includes("staple") || key.includes("pin")) {
    accent = "#10b981";
    spine = "#047857";
    tag = "PIN";
    style = "stapler";
  } else if (key.includes("normal")) {
    accent = "#f97316";
    spine = "#1e293b";
    tag = "STD";
    style = "normal";
  }

  return (
    <div className="w-24 h-20 flex-shrink-0 overflow-hidden rounded-lg bg-[#f1f0ec] border border-slate-200/70 flex items-center justify-center p-1.5">
      <svg viewBox="0 0 110 86" className="w-full h-full" aria-hidden="true">
        {style === "gumming" ? (
          <g>
            <rect x="20" y="14" width="70" height="60" rx="3" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
            <rect x="20" y="14" width="70" height="11" rx="2" fill={spine} />
            <line x1="28" y1="36" x2="82" y2="36" stroke="#cbd5e1" strokeWidth="1.4" />
            <line x1="28" y1="47" x2="82" y2="47" stroke="#e2e8f0" strokeWidth="1.4" />
            <line x1="28" y1="58" x2="72" y2="58" stroke="#e2e8f0" strokeWidth="1.4" />
            <rect x="24" y="68" width="62" height="5" rx="1" fill="#e2e8f0" />
          </g>
        ) : style === "stapler" ? (
          <g>
            <rect x="18" y="12" width="74" height="62" rx="3" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5" />
            <rect x="18" y="12" width="10" height="62" rx="2" fill={spine} />
            <rect x="20" y="24" width="6" height="12" rx="1" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
            <rect x="20" y="50" width="6" height="12" rx="1" fill="#e2e8f0" stroke="#475569" strokeWidth="1" />
            <line x1="36" y1="30" x2="82" y2="30" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="36" y1="44" x2="82" y2="44" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="36" y1="58" x2="70" y2="58" stroke="#e2e8f0" strokeWidth="1.5" />
          </g>
        ) : (
          <g>
            <rect x="22" y="16" width="70" height="60" rx="3" fill="#d6c3a5" stroke="#a68a64" strokeWidth="1" />
            <rect x="20" y="13" width="70" height="60" rx="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
            <rect x="18" y="10" width="70" height="60" rx="3" fill={style === "premium" ? "#1f2937" : "#ffffff"} stroke={style === "premium" ? "#0f172a" : "#cbd5e1"} strokeWidth="1.4" />
            <rect x="18" y="10" width="14" height="60" rx="2" fill={spine} />
            {style === "premium" && (
              <>
                <polygon points="88,10 76,10 88,22" fill={accent} />
                <polygon points="88,70 76,70 88,58" fill={accent} />
              </>
            )}
            <rect x="38" y="24" width="38" height="6" rx="2" fill={style === "premium" ? "#fef3c7" : accent} />
            <rect x="38" y="36" width="30" height="4" rx="2" fill={style === "premium" ? "#6b7280" : "#cbd5e1"} />
            <rect x="38" y="46" width="34" height="4" rx="2" fill={style === "premium" ? "#4b5563" : "#e2e8f0"} />
            <text x="58" y="62" fontFamily="Arial,sans-serif" fontSize="8" fontWeight="800" fill={style === "premium" ? "#fcd34d" : "#64748b"} textAnchor="middle">
              {tag}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Calculator                                                                */
/* -------------------------------------------------------------------------- */

export default function SalesBillBookCalculator() {
  const { addToQuote } = useQuote();
  const { isManagerOrAdmin } = useAuth();

  // ---------------------------------------------------------------------------
  // 1. MASTER DATA STATE (Fetched from Admin Master Collections)
  // ---------------------------------------------------------------------------
  const [papers, setPapers] = useState([]);
  const [printingRates, setPrintingRates] = useState([]);
  const [bindingRates, setBindingRates] = useState([]);
  const [finishingRates, setFinishingRates] = useState([]);
  const [bookSizes, setBookSizes] = useState([]);
  const [loadingMasters, setLoadingMasters] = useState(true);
  const [masterIssues, setMasterIssues] = useState([]); // names of masters that failed to load

  // Load live admin rates
  const loadAdminMasters = useCallback(async () => {
    try {
      setLoadingMasters(true);
      const [papersRes, printRes, bindRes, finishRes, sizesRes] = await Promise.allSettled([
        fetchPaperMastersApi(),
        fetchPrintingRatesApi(),
        fetchBindingRatesApi(),
        fetchFinishingRatesApi(),
        fetchBookSizesApi(),
      ]);

      const failed = [];
      const take = (res, name, setter) => {
        if (res.status === "fulfilled" && Array.isArray(res.value)) setter(res.value);
        else failed.push(name);
      };
      take(papersRes, "paper", setPapers);
      take(printRes, "printing", setPrintingRates);
      take(bindRes, "binding", setBindingRates);
      take(finishRes, "finishing", setFinishingRates);
      take(sizesRes, "book size", setBookSizes);
      setMasterIssues(failed);
    } catch (err) {
      console.warn("Could not fetch some master rates, using calibrated defaults:", err);
      setMasterIssues(["rates"]);
    } finally {
      setLoadingMasters(false);
    }
  }, []);

  useEffect(() => {
    loadAdminMasters();
  }, [loadAdminMasters]);

  // ---------------------------------------------------------------------------
  // 2. SALESPERSON ORDER REQUIREMENTS STATE
  // ---------------------------------------------------------------------------
  const [selectedSizeId, setSelectedSizeId] = useState("a4");
  const [quantity, setQuantity] = useState(10);
  const [setsPerBook, setSetsPerBook] = useState(100);
  const [plyCount, setPlyCount] = useState(2); // Default Duplicate (2-ply)

  // Configuration for each ply (populated dynamically from PaperMaster)
  const [pliesConfig, setPliesConfig] = useState(makeInitialPlies);

  // Binding
  const [bindingType, setBindingType] = useState("normal");

  const dynamicBindingOptions = useMemo(() => {
    if (Array.isArray(bindingRates) && bindingRates.length > 0) {
      return bindingRates.map((b) => ({
        id: b.bindingCode,
        name: b.bindingType || b.name || b.bindingCode,
        description: b.description || "",
        image: b.image || "",
        ratePerBook: resolveBindingRateForSizeAndPly(b, selectedSizeId, plyCount),
      }));
    }
    return SALES_BINDING_OPTIONS;
  }, [bindingRates, selectedSizeId, plyCount]);

  useEffect(() => {
    if (dynamicBindingOptions.length === 0) return;
    const exists = dynamicBindingOptions.some((opt) => opt.id === bindingType);
    if (!exists) {
      const preferred =
        dynamicBindingOptions.find(
          (opt) => opt.id === "BIND_NORMAL_A4" || opt.name.toLowerCase().includes("normal"),
        ) || dynamicBindingOptions[0];
      if (preferred) setBindingType(preferred.id);
    }
  }, [dynamicBindingOptions, bindingType]);

  // Serial Numbering & Punching
  const [numbering, setNumbering] = useState(false);
  const [startNumber, setStartNumber] = useState("0001");
  const [punching, setPunching] = useState(false);

  // Sales margin (50% by default, managers only) & GST
  const [salesMarginPercent, setSalesMarginPercent] = useState(50);
  const [includeGst, setIncludeGst] = useState(false);

  // Customer contact for quotation
  const [clientInfo, setClientInfo] = useState({ name: "", phone: "", company: "" });

  // UI feedback
  const [copyState, setCopyState] = useState("idle"); // 'idle' | 'ok' | 'error'
  const [cartSuccess, setCartSuccess] = useState(false);

  // Guided step-by-step wizard state (1..4 inputs, 5 = Quote revealed)
  const [wizardMode, setWizardMode] = useState(true);
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);

  const WIZARD_STEPS = [
    { num: 1, label: "Size" },
    { num: 2, label: "Qty & Copies" },
    { num: 3, label: "Paper & Print" },
    { num: 4, label: "Binding" },
    { num: 5, label: "Quote Price" },
  ];

  const goToStep = (target) => {
    setStep(target);
    if (target > maxStep) setMaxStep(target);
  };

  const resetAll = () => {
    setSelectedSizeId("a4");
    setQuantity(10);
    setSetsPerBook(100);
    setPlyCount(2);
    setPliesConfig(makeInitialPlies());
    setBindingType("normal");
    setNumbering(false);
    setStartNumber("0001");
    setPunching(false);
    setIncludeGst(false);
    setStep(1);
    setMaxStep(1);
  };

  // ---------------------------------------------------------------------------
  // 3. DYNAMIC OPTIONS RESOLUTION FOR SELECTED SIZE RULE
  // ---------------------------------------------------------------------------
  const activeSizeRules = useMemo(() => {
    return Array.isArray(bookSizes) && bookSizes.length > 0 ? bookSizes : SALES_BOOK_SIZE_RULES;
  }, [bookSizes]);

  const sizeGroups = useMemo(() => {
    const groupsMap = new Map();
    activeSizeRules.forEach((rule) => {
      const grp = rule.group || "Other Sizes";
      if (!groupsMap.has(grp)) groupsMap.set(grp, []);
      groupsMap.get(grp).push(rule);
    });
    return Array.from(groupsMap.entries());
  }, [activeSizeRules]);

  const currentSizeRule = useMemo(() => {
    return activeSizeRules.find((r) => (r.sizeId || r.id) === selectedSizeId) || activeSizeRules[0];
  }, [activeSizeRules, selectedSizeId]);

  // Auto-select the least-wastage raw sheet from backend PaperMaster using finished width & height
  const optimalSheet = useMemo(() => {
    return selectLeastWastageSheetFromDb(papers, currentSizeRule.widthInch, currentSizeRule.heightInch, currentSizeRule);
  }, [papers, currentSizeRule]);

  // Papers matching the auto-selected least-wastage raw sheet (e.g. 18x22 or 23x36)
  const sizePapers = useMemo(() => {
    return getPapersForSizeRule(papers, {
      ...currentSizeRule,
      rawSheetWidth: optimalSheet.rawWidthInch,
      rawSheetHeight: optimalSheet.rawHeightInch,
    });
  }, [papers, currentSizeRule, optimalSheet]);

  // Dynamic dropdown options for plies
  const availablePaperTypes = useMemo(() => {
    return getAvailablePaperTypes(sizePapers);
  }, [sizePapers]);

  // Auto-sync ply configs to valid backend PaperMaster entries when DB papers load or size changes
  useEffect(() => {
    if (!Array.isArray(papers) || papers.length === 0 || sizePapers.length === 0) return;
    setPliesConfig((prev) =>
      prev.map((ply, idx) => {
        const plyNumber = idx + 1;
        const defaultSheet = !ply.paperType
          ? sizePapers.find((p) => Array.isArray(p.defaultPlies) && p.defaultPlies.includes(plyNumber)) ||
            papers.find((p) => Array.isArray(p.defaultPlies) && p.defaultPlies.includes(plyNumber))
          : null;

        const targetType = defaultSheet?.paperType || ply.paperType;
        const targetGsm = defaultSheet?.gsm || ply.gsm;
        const targetColour = defaultSheet?.colour || ply.colour;

        const validType = availablePaperTypes.includes(targetType) ? targetType : availablePaperTypes[0] || targetType;
        const validGsms = getAvailableGsms(sizePapers, validType);
        const validGsm = validGsms.includes(Number(targetGsm)) ? Number(targetGsm) : validGsms[0] || targetGsm;
        const validColours = getAvailableColours(sizePapers, validType, validGsm);
        const validColour = validColours.includes(targetColour) ? targetColour : validColours[0] || targetColour;
        if (validType === ply.paperType && validGsm === Number(ply.gsm) && validColour === ply.colour) {
          return ply;
        }
        return { ...ply, paperType: validType, gsm: validGsm, colour: validColour };
      }),
    );
  }, [papers, sizePapers, availablePaperTypes]);

  // Toggle an ink colour (1 to 4 colours) independently on any layer
  const handleTogglePlyInk = (index, colour) => {
    setPliesConfig((prev) => {
      const updated = [...prev];
      const ply = updated[index];
      const current =
        Array.isArray(ply?.inkColours) && ply.inkColours.length > 0 ? ply.inkColours : [ply?.inkColour || "Black"];
      let nextInks;
      if (current.includes(colour)) {
        if (current.length === 1) return prev;
        nextInks = current.filter((c) => c !== colour);
      } else {
        nextInks = [...current, colour];
      }
      updated[index] = { ...ply, inkColours: nextInks, inkColour: nextInks.join(" + ") };
      return updated;
    });
  };

  // Handle ply field update & auto-sync valid GSM / Colour from backend PaperMaster
  const handlePlyChange = (index, field, value) => {
    setPliesConfig((prev) => {
      const updated = [...prev];
      const nextPly = { ...updated[index], [field]: value };

      if (field === "paperType") {
        const validGsms = getAvailableGsms(sizePapers, value);
        if (validGsms.length > 0 && !validGsms.includes(Number(nextPly.gsm))) {
          nextPly.gsm = validGsms[0];
        }
        const validColours = getAvailableColours(sizePapers, value, nextPly.gsm);
        if (validColours.length > 0 && !validColours.includes(nextPly.colour)) {
          nextPly.colour = validColours[0];
        }
      } else if (field === "gsm") {
        const validColours = getAvailableColours(sizePapers, nextPly.paperType, Number(value));
        if (validColours.length > 0 && !validColours.includes(nextPly.colour)) {
          nextPly.colour = validColours[0];
        }
      }

      updated[index] = nextPly;
      return updated;
    });
  };

  // ---------------------------------------------------------------------------
  // 4. PRICE QUOTATION CALCULATION
  // ---------------------------------------------------------------------------
  const activePlies = useMemo(() => pliesConfig.slice(0, plyCount), [pliesConfig, plyCount]);

  const activeQuantity = Math.max(1, parseInt(quantity, 10) || 1);
  const activeSets = Math.max(1, parseInt(setsPerBook, 10) || 100);

  const quote = useMemo(() => {
    return calculateSalesBillBookQuote(
      {
        sizeId: selectedSizeId,
        quantity: activeQuantity,
        setsPerBook: activeSets,
        plies: activePlies,
        printProcess: PRINT_PROCESS,
        inkColour: INK_COLOUR,
        numbering,
        punching,
        bindingType,
        includeGst,
        salesMarginPercent: Number(salesMarginPercent ?? 0),
      },
      { papers, printingRates, bindingRates, finishingRates, bookSizes },
    );
  }, [
    selectedSizeId,
    activeQuantity,
    activeSets,
    activePlies,
    numbering,
    punching,
    bindingType,
    includeGst,
    salesMarginPercent,
    papers,
    printingRates,
    bindingRates,
    finishingRates,
    bookSizes,
  ]);

  const displayTotal = includeGst ? quote.grandTotalWithGst : quote.finalOrderPrice;
  const gstAmount = Math.max(0, quote.grandTotalWithGst - quote.finalOrderPrice);
  const printSummaryLines = activePlies.map((ply, i) => `Layer ${i + 1}: ${plyPrintText(ply)}`);
  const printSummary = printSummaryLines.join("; ");

  // ---------------------------------------------------------------------------
  // 5. ACTIONS: WHATSAPP QUOTE, ADD TO QUOTE, PDF QUOTATION
  // ---------------------------------------------------------------------------
  const handleCopyWhatsApp = async () => {
    const plySummary = quote.plyBreakdown
      .map((p) => `${p.layerName}: ${p.colour} ${p.paperType} ${p.gsm} GSM`)
      .join("\n• ");

    const text = `*A2V PRINTS - BILL BOOK QUOTATION*
📄 *Book Size:* ${quote.finishedSizeName} (${quote.finishedDimensions})
📦 *Quantity:* ${quote.numBooks} Books (${quote.numSets} Sets / Book)
📑 *Copy Type:* ${quote.numPlies}-Ply
• ${plySummary}
🎨 *Print:*
• ${printSummaryLines.join("\n• ")}
📚 *Binding:* ${quote.bindingName}
🔢 *Numbering:* ${numbering ? `Yes (Starting ${startNumber})` : "No"}
----------------------------------------
💰 *Price Per Book:* ₹${quote.pricePerBook.toFixed(2)}
💵 *Total Amount:* ₹${displayTotal.toLocaleString("en-IN")} ${includeGst ? "(Incl. 18% GST)" : "(Excl. GST)"}
🚚 *Turnaround:* ${quote.turnaroundDays}
----------------------------------------
_A2V Commercial Printing & Design Hub_`;

    try {
      await navigator.clipboard.writeText(text);
      setCopyState("ok");
    } catch (err) {
      console.warn("Clipboard copy failed:", err);
      setCopyState("error");
    }
    setTimeout(() => setCopyState("idle"), 2500);
  };

  const handleAddToCart = () => {
    const product = {
      id: `sales-bill-book-${selectedSizeId}`,
      code: `BB-${selectedSizeId.toUpperCase()}-${activeQuantity}`,
      name: `Bill Book (${quote.finishedSizeName} - ${quote.numPlies}-Ply)`,
      slug: "sales-bill-book",
      unitName: "Books",
      image: "/images/mini-offset/bill-book.jpg",
    };

    const selectedOptions = {
      Size: `${quote.finishedSizeName} (${quote.finishedDimensions})`,
      "Copies (Ply)": `${quote.numPlies}-Ply (${quote.numSets} Sets/Book)`,
      Paper: quote.plyBreakdown.map((p) => `${p.layerName}: ${p.paperType} ${p.gsm} GSM (${p.colour})`).join(" | "),
      Printing: printSummary,
      Binding: quote.bindingName,
      Numbering: numbering ? `Yes (${startNumber}+)` : "No",
    };

    const calculation = {
      pricePerUnit: quote.pricePerBook,
      totalAmount: displayTotal,
      isGstIncluded: includeGst,
    };

    addToQuote(product, selectedOptions, activeQuantity, calculation);
    setCartSuccess(true);
    setTimeout(() => setCartSuccess(false), 2500);
  };

  const handleDownloadPdf = () => {
    const specDetails = {
      "Finished Size": `${quote.finishedSizeName} (${quote.finishedDimensions})`,
      "Quantity Ordered": `${quote.numBooks} Books`,
      "Sets per Book": `${quote.numSets} Sets (${quote.numSets * quote.numPlies} Leaves per Book)`,
      "Copies / Ply Count": `${quote.numPlies}-Ply`,
      "Paper Specifications": quote.plyBreakdown
        .map((p) => `${p.layerName}: ${p.paperType} ${p.gsm} GSM ${p.colour}`)
        .join("; "),
      "Printing Ink": printSummary,
      "Book Binding": quote.bindingName,
      "Serial Numbering": numbering ? `Consecutive (${startNumber} onwards)` : "Not Included",
      "Production Turnaround": quote.turnaroundDays,
    };

    const pdfData = {
      productName: `Bill Book Printing (${quote.finishedSizeName} - ${quote.numPlies} Ply)`,
      productCode: `A2V-BB-${selectedSizeId.toUpperCase()}`,
      selectedVariant: `${quote.finishedSizeName} | ${quote.numSets} Sets | ${quote.numPlies}-Ply`,
      selectedOptions: specDetails,
      quantity: quote.numBooks,
      unitName: "Books",
      applicableCost: quote.pricePerBook,
      totalAmount: displayTotal,
      clientInfo: {
        clientName: clientInfo.name || "Valued Customer",
        phone: clientInfo.phone || "",
        companyName: clientInfo.company || "",
      },
      specifications: specDetails,
    };

    const pdfUrl = generateGeneralProductQuotationPdf(pdfData);
    if (pdfUrl) {
      const a = document.createElement("a");
      a.href = pdfUrl;
      a.download = `A2V_BillBook_Quote_${selectedSizeId.toUpperCase()}_${quote.numBooks}Books.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6 pb-24 lg:pb-0">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-white/88 backdrop-blur-xl border border-white/70 px-5 py-4 shadow-[0_8px_28px_rgba(0,0,0,0.18)]">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {wizardMode ? "Bill Book — Guided Quote Builder" : "Bill book quote calculator"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {wizardMode
              ? "Enter the client's requirement step by step — sheet size, cutting and rates are calculated automatically."
              : "For invoices, receipts, challans and pads. Pick the size, copies and paper. Sheet size and cutting are worked out for you from the live admin rates."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isManagerOrAdmin && (
            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setWizardMode(true)}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  wizardMode ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Guided Wizard
              </button>
              <button
                type="button"
                onClick={() => setWizardMode(false)}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  !wizardMode ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Quick Edit
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={resetAll}
            className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50 ${ring}`}
          >
            <FiRotateCcw className="h-4 w-4" />
            Start over
          </button>
        </div>
      </header>

      {wizardMode && (
        <nav
          aria-label="Bill book quote steps"
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 sm:px-5"
        >
          <ol className="flex flex-wrap items-center gap-2 sm:gap-3">
            {WIZARD_STEPS.map((s, idx) => {
              const isCurrent = step === s.num;
              const isDone = step > s.num || (s.num < step && maxStep >= s.num);
              const unlocked = s.num <= maxStep;
              return (
                <React.Fragment key={s.num}>
                  <li>
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => unlocked && setStep(s.num)}
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${ring} ${
                        isCurrent
                          ? "bg-orange-600 text-white shadow-sm"
                          : isDone
                            ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-400"
                      } disabled:cursor-not-allowed`}
                    >
                      {isDone && !isCurrent ? (
                        <FiCheck className="h-3.5 w-3.5" />
                      ) : s.num === 5 && !unlocked ? (
                        <FiLock className="h-3 w-3" />
                      ) : (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/10 text-[11px]">
                          {s.num}
                        </span>
                      )}
                      {s.label}
                    </button>
                  </li>
                  {idx < WIZARD_STEPS.length - 1 && (
                    <span aria-hidden="true" className="hidden h-px w-4 bg-slate-200 sm:block" />
                  )}
                </React.Fragment>
              );
            })}
          </ol>
        </nav>
      )}

      {loadingMasters && (
        <p role="status" className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          Loading the latest rates…
        </p>
      )}

      {!loadingMasters && masterIssues.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="flex items-start gap-3">
            <FiAlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong className="font-semibold">Couldn’t load live {masterIssues.join(", ")} rates.</strong> Prices may use
              built-in defaults. Retry, or check with a manager before quoting a customer.
            </span>
          </p>
          <button
            type="button"
            onClick={loadAdminMasters}
            className={`inline-flex items-center gap-2 rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-950 hover:bg-amber-100 ${ring}`}
          >
            <FiRefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ------------------------------------------------------------------ */}
        {/*  Inputs                                                             */}
        {/* ------------------------------------------------------------------ */}
        {(!wizardMode || step < 5) && (
        <div className={`space-y-6 ${wizardMode ? "lg:col-span-12" : "lg:col-span-7"}`}>
          {/* 1. Size */}
          {(!wizardMode || step === 1) && (
          <Section step={1} title="Finished book size">
            <div>
              <SelectField
                id="bb-size"
                label="Size"
                value={selectedSizeId}
                onChange={(e) => setSelectedSizeId(e.target.value)}
              >
                {sizeGroups.map(([groupName, rules]) => (
                  <optgroup key={groupName} label={SIZE_GROUP_LABELS[groupName] || groupName}>
                    {rules.map((rule) => {
                      const rId = rule.sizeId || rule.id;
                      return (
                        <option key={rId} value={rId}>
                          {rule.name} — {rule.dimensions}
                          {rule.tag ? ` (${rule.tag})` : ""}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </SelectField>
              <p className="mt-2 text-sm text-slate-600">
                {currentSizeRule.name} · {currentSizeRule.dimensions}
                {isManagerOrAdmin && (
                  <>
                    . Printed on{" "}
                    <strong className="font-semibold text-slate-900">{quote.rawSheetDimensions}</strong> sheets,{" "}
                    {quote.yieldPerSheet} per sheet, {quote.wastePercent}% waste.
                  </>
                )}
              </p>
            </div>
            {wizardMode && (
              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className={`inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 ${ring}`}
                >
                  Next: Qty & Copies
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </Section>
          )}

          {/* 2. Quantity & copies */}
          {(!wizardMode || step === 2) && (
          <Section step={2} title="Quantity, sets and copies">
            <div className="space-y-3">
              <Stepper
                id="bb-quantity"
                label="Number of books"
                value={quantity}
                onChange={setQuantity}
                step={5}
                min={1}
                suffix="books"
              />
              <div className="flex flex-wrap gap-2">
                {QUANTITY_PRESETS.map((q) => (
                  <Chip key={q} active={activeQuantity === q} onClick={() => setQuantity(q)}>
                    {q}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Stepper
                id="bb-sets"
                label="Sets (pages) per book"
                value={setsPerBook}
                onChange={setSetsPerBook}
                step={10}
                min={1}
                suffix="sets"
              />
              <div className="flex flex-wrap gap-2">
                {SETS_PRESETS.map((s) => (
                  <Chip key={s} active={activeSets === s} onClick={() => setSetsPerBook(s)}>
                    {s} sets
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Copies per set</p>
              <div
                role="radiogroup"
                aria-label="Number of copies (plies)"
                className="grid grid-cols-2 sm:grid-cols-4 gap-3"
              >
                {PLY_OPTIONS.map((opt) => {
                  const active = plyCount === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPlyCount(opt.value)}
                      className={`group flex flex-col gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${ring} ${
                        active
                          ? "border-orange-600 bg-orange-50/70 ring-1 ring-orange-600 shadow-xs"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <PlyVisual sheets={opt.sheets} />
                      <div className="px-0.5 leading-tight">
                        <div className="flex items-baseline justify-between gap-1">
                          <span className="text-sm font-bold text-slate-900">
                            {opt.label}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500">
                            {opt.sub}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1 flex-wrap">
                          {opt.sheets.map((s) => (
                            <span
                              key={s.label}
                              className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              <span
                                className="w-2 h-2 rounded-full border border-slate-300"
                                style={{ backgroundColor: s.bg }}
                              />
                              {s.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {activeQuantity} books × {activeSets} sets × {plyCount}-ply ={" "}
              <strong className="font-semibold">{quote.totalFinishedPages?.toLocaleString("en-IN")} leaves</strong> in
              the order.
            </p>
            {wizardMode && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 ${ring}`}
                >
                  <FiArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className={`inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 ${ring}`}
                >
                  Next: Paper & Print
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </Section>
          )}

          {/* 3. Paper + print per layer */}
          {(!wizardMode || step === 3) && (
          <Section step={3} title="Paper and printing for each copy">
            {availablePaperTypes.length === 0 && !loadingMasters && (
              <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-950">
                No paper options were found for this size. Try another size, or ask a manager to check the paper masters.
              </p>
            )}

            <div className="space-y-4">
              {activePlies.map((ply, idx) => {
                const layerAvailableGsms = getAvailableGsms(sizePapers, ply.paperType);
                const layerAvailableColours = getAvailableColours(sizePapers, ply.paperType, ply.gsm);
                const printing = ply.printRequired !== false;
                const selectedInks =
                  Array.isArray(ply.inkColours) && ply.inkColours.length > 0
                    ? ply.inkColours
                    : [ply.inkColour || "Black"];

                return (
                  <div key={idx} className="rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row gap-4">
                    {/* Live Visual Sheet Preview */}
                    <CopySheetPreview
                      colour={ply.colour}
                      paperType={ply.paperType}
                      gsm={ply.gsm}
                      printing={printing}
                      inkColours={selectedInks}
                      printSides={ply.printSides || "single"}
                    />

                    {/* Controls */}
                    <div className="flex-1 space-y-4 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 rounded-full border ${SHEET_DOT[ply.colour] || "border-slate-300 bg-white"}`}
                      />
                      <h4 className="text-sm font-semibold text-slate-900">
                        Copy {idx + 1} · {LAYER_NAMES[idx]}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <SelectField
                        id={`bb-type-${idx}`}
                        label="Paper type"
                        value={ply.paperType}
                        onChange={(e) => handlePlyChange(idx, "paperType", e.target.value)}
                      >
                        {availablePaperTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </SelectField>
                      <SelectField
                        id={`bb-gsm-${idx}`}
                        label="GSM"
                        value={ply.gsm}
                        onChange={(e) => handlePlyChange(idx, "gsm", Number(e.target.value))}
                      >
                        {layerAvailableGsms.map((g) => (
                          <option key={g} value={g}>
                            {g} GSM
                          </option>
                        ))}
                      </SelectField>
                      <SelectField
                        id={`bb-colour-${idx}`}
                        label="Sheet colour"
                        value={ply.colour}
                        onChange={(e) => handlePlyChange(idx, "colour", e.target.value)}
                      >
                        {layerAvailableColours.map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </SelectField>
                    </div>

                    <Switch
                      checked={printing}
                      onChange={(on) => handlePlyChange(idx, "printRequired", on)}
                      label="Print on this copy"
                      help={printing ? undefined : "This copy will be left blank"}
                    />

                    {printing && (
                      <div className="space-y-4">
                        <div>
                          <p className="mb-2 text-sm font-medium text-slate-700">
                            Ink colours <span className="font-normal text-slate-400">(pick one or more)</span>
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {INK_COLOURS.map((c) => (
                              <Chip
                                key={c.name}
                                active={selectedInks.includes(c.name)}
                                onClick={() => handleTogglePlyInk(idx, c.name)}
                              >
                                <span aria-hidden="true" className={`h-3 w-3 rounded-full ${c.swatch}`} />
                                {c.name}
                              </Chip>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <p className="mb-1.5 text-sm font-medium text-slate-700">Print sides</p>
                            <Segmented
                              label={`Print sides for copy ${idx + 1}`}
                              value={ply.printSides || "single"}
                              onChange={(v) => handlePlyChange(idx, "printSides", v)}
                              options={[
                                { value: "single", label: "Front only" },
                                { value: "both", label: "Both sides" },
                              ]}
                            />
                          </div>

                          {idx > 0 && (
                            <SelectField
                              id={`bb-master-${idx}`}
                              label="Master plate (design)"
                              value={ply.masterSource || "layer_1"}
                              onChange={(e) => handlePlyChange(idx, "masterSource", e.target.value)}
                            >
                              {Array.from({ length: idx }, (_, prevIdx) => prevIdx)
                                .filter((prevIdx) => pliesConfig[prevIdx]?.printRequired !== false)
                                .map((prevIdx) => (
                                  <option key={prevIdx} value={`layer_${prevIdx + 1}`}>
                                    Same as copy {prevIdx + 1}
                                  </option>
                                ))}
                              <option value="new">Different master</option>
                            </SelectField>
                          )}
                        </div>
                      </div>
                    )}
                    </div>
                  </div>
                );
              })}
            </div>
            {wizardMode && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 ${ring}`}
                >
                  <FiArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className={`inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 ${ring}`}
                >
                  Next: Binding
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </Section>
          )}

          {/* 4. Binding & finishing */}
          {(!wizardMode || step === 4) && (
          <Section step={4} title="Binding and finishing">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Binding style</p>
              <div role="radiogroup" aria-label="Binding style" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {dynamicBindingOptions.map((opt) => (
                  <RadioCard key={opt.id} active={bindingType === opt.id} onClick={() => setBindingType(opt.id)}>
                    <div className="flex items-center gap-3">
                      <BindingVisual name={opt.name} image={opt.image} />
                      <div className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">{opt.name}</span>
                          {(!wizardMode || step === 5) && (
                            <span className="shrink-0 text-sm font-medium tabular-nums text-orange-800">
                              ₹{opt.ratePerBook}/book
                            </span>
                          )}
                        </span>
                        {opt.description && <span className="mt-1 block text-xs text-slate-500">{opt.description}</span>}
                      </div>
                    </div>
                  </RadioCard>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Switch
                checked={numbering}
                onChange={setNumbering}
                label="Consecutive serial numbering"
                help="Numbers every set in order"
              />
              {numbering && (
                <div className="max-w-xs">
                  <label htmlFor="bb-start-number" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Starting number
                  </label>
                  <input
                    id="bb-start-number"
                    type="text"
                    value={startNumber}
                    onChange={(e) => setStartNumber(e.target.value)}
                    placeholder="0001"
                    className={`${inputClass} font-mono font-semibold`}
                  />
                </div>
              )}
            </div>

            <Switch checked={punching} onChange={setPunching} label="Punching / perforation" help="Hole punch & easy tear-off dashed line" />
            {wizardMode && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 ${ring}`}
                >
                  <FiArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(5)}
                  className={`inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 ${ring}`}
                >
                  Show Quote Price
                  <FiArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </Section>
          )}
        </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/*  Quote                                                              */}
        {/* ------------------------------------------------------------------ */}
        {(!wizardMode || step === 5) && (
        <div className={`space-y-4 ${wizardMode ? "lg:col-span-8 lg:col-start-3" : "lg:sticky lg:top-4 lg:col-span-5 lg:overflow-y-auto lg:pr-1"}`}>
          {wizardMode && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => goToStep(4)}
                className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 ${ring}`}
              >
                <FiArrowLeft className="h-4 w-4" />
                Edit selections
              </button>
              <span className="text-xs font-medium text-emerald-700">✓ Quote ready</span>
            </div>
          )}
          <div id="bb-quote" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900">Quote</h3>
              <span className="text-sm text-slate-500">
                {quote.numBooks} {quote.numBooks === 1 ? "book" : "books"}
              </span>
            </div>

            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-4xl font-bold tabular-nums tracking-tight text-slate-900">
                  {rupee(displayTotal)}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">{includeGst ? "Including 18% GST" : "Excluding GST"}</p>
              </div>
              <p className="pb-5 text-right text-sm text-slate-600">
                <span className="block text-base font-semibold tabular-nums text-slate-900">
                  ₹{quote.pricePerBook.toFixed(2)}
                </span>
                per book
              </p>
            </div>

            <div className="mt-4">
              <Segmented
                label="GST"
                value={includeGst ? "gst" : "nogst"}
                onChange={(v) => setIncludeGst(v === "gst")}
                options={[
                  { value: "nogst", label: "Excl. GST" },
                  { value: "gst", label: "Incl. 18% GST" },
                ]}
              />
            </div>

            {includeGst && (
              <dl className="mt-4 divide-y divide-slate-200 border-y border-slate-200 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">Subtotal</dt>
                  <dd className="tabular-nums text-slate-900">{rupee(quote.finalOrderPrice)}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-600">GST (18%)</dt>
                  <dd className="tabular-nums text-slate-900">{rupee(gstAmount)}</dd>
                </div>
              </dl>
            )}

            <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-sm">
              {[
                ["Size", `${quote.finishedSizeName} (${quote.finishedDimensions})`],
                ["Sets and copies", `${quote.numSets} sets · ${quote.numPlies}-ply`],
                ["Binding", quote.bindingName],
                ["Numbering", numbering ? `Yes, from ${startNumber}` : "No"],
                ["Punching", punching ? "Yes" : "No"],
                ["Turnaround", quote.turnaroundDays],
              ].map(([term, detail]) => (
                <div key={term} className="flex justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-slate-600">{term}</dt>
                  <dd className="text-right font-medium text-slate-900">{detail}</dd>
                </div>
              ))}
              <div className="py-2.5">
                <dt className="mb-1 text-slate-600">Paper</dt>
                <dd className="space-y-0.5 text-slate-900">
                  {quote.plyBreakdown.map((p, i) => (
                    <p key={i} className="flex justify-between gap-4">
                      <span className="text-slate-500">{p.layerName}</span>
                      <span className="text-right font-medium">
                        {p.colour} {p.paperType} {p.gsm} GSM
                      </span>
                    </p>
                  ))}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="mb-1 text-slate-600">Printing</dt>
                <dd className="space-y-0.5 text-slate-900">
                  {activePlies.map((ply, i) => (
                    <p key={i} className="flex justify-between gap-4">
                      <span className="text-slate-500">Copy {i + 1}</span>
                      <span className="text-right font-medium">{plyPrintText(ply)}</span>
                    </p>
                  ))}
                </dd>
              </div>
            </dl>

            {/* Client */}
            <div className="mt-6">
              <p className="text-sm font-medium text-slate-700">Client (shown on the quotation PDF)</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="bb-client-name" className="mb-1 block text-xs text-slate-500">
                    Name
                  </label>
                  <input
                    id="bb-client-name"
                    type="text"
                    value={clientInfo.name}
                    onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })}
                    placeholder="Valued customer"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="bb-client-phone" className="mb-1 block text-xs text-slate-500">
                    Phone
                  </label>
                  <input
                    id="bb-client-phone"
                    type="tel"
                    value={clientInfo.phone}
                    onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="bb-client-company" className="mb-1 block text-xs text-slate-500">
                    Company (optional)
                  </label>
                  <input
                    id="bb-client-company"
                    type="text"
                    value={clientInfo.company}
                    onChange={(e) => setClientInfo({ ...clientInfo, company: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 ${ring}`}
              >
                {cartSuccess ? (
                  <>
                    <FiCheckCircle className="h-4 w-4" />
                    Added to quote
                  </>
                ) : (
                  <>
                    <FiPlus className="h-4 w-4" />
                    Add to quote · {rupee(displayTotal)}
                  </>
                )}
              </button>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 ${ring}`}
                >
                  {copyState === "ok" ? (
                    <>
                      <FiCheck className="h-4 w-4 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <FiCopy className="h-4 w-4" />
                      Copy for WhatsApp
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 ${ring}`}
                >
                  <FiDownload className="h-4 w-4" />
                  Download PDF
                </button>
              </div>

              {copyState === "error" && (
                <p role="alert" className="text-sm text-rose-700">
                  Couldn’t copy automatically. Use Download PDF, or try again on a secure (https) page.
                </p>
              )}
              <p role="status" aria-live="polite" className="sr-only">
                {cartSuccess ? "Added to quote." : ""}
                {copyState === "ok" ? "Quotation copied to clipboard." : ""}
              </p>
            </div>
          </div>

          {/* Manager / admin production audit (confidential) */}
          {isManagerOrAdmin && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-semibold text-amber-950">
                  <FiShield className="h-4 w-4" />
                  Manager audit (confidential)
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-amber-950 ring-1 ring-inset ring-amber-300">
                  {salesMarginPercent}% margin
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-slate-900">
                <div>
                  <dt className="text-xs text-slate-600">Total paper cost</dt>
                  <dd className="font-semibold tabular-nums">{rupee(Math.round(quote.totalPaperCost))}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-600">
                    Master plates ({quote.numMasters} × ₹{quote.masterRate})
                  </dt>
                  <dd className="font-semibold tabular-nums">{rupee(Math.round(quote.masterCost))}</dd>
                  <dd className="text-xs text-slate-600">
                    {quote.numMasters <= 1
                      ? `Same ink across copies (1 master ₹${quote.masterRate})`
                      : `${quote.numMasters} unique ink masters`}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-600">
                    Offset runs ({quote.totalRuns} × {quote.slabCount} slab × ₹{quote.runRatePer1000})
                  </dt>
                  <dd className="font-semibold tabular-nums">{rupee(Math.round(quote.runCost))}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-600">Binding and finishing</dt>
                  <dd className="font-semibold tabular-nums">
                    {rupee(
                      Math.round(
                        quote.bindingCost + quote.numberingCost + (quote.punchingCost || 0) + quote.coverGattaCost,
                      ),
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs text-slate-600">
                    <FiTruck className="h-3 w-3" />
                    Transportation
                  </dt>
                  <dd className="font-semibold tabular-nums">{rupee(Math.round(quote.transportationCost))}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-600">Total vendor cost</dt>
                  <dd className="font-semibold tabular-nums">{rupee(Math.round(quote.totalProductionCost))}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between border-t border-amber-300 pt-3">
                <span className="font-semibold text-slate-900">Net company profit</span>
                <span className="font-bold tabular-nums text-emerald-800">
                  {rupee(Math.round(quote.finalOrderPrice - quote.totalProductionCost))}
                </span>
              </div>

              <div className="mt-4">
                <Stepper
                  id="bb-margin"
                  label="Sales margin"
                  aside="Managers only"
                  value={salesMarginPercent}
                  onChange={setSalesMarginPercent}
                  step={5}
                  min={0}
                  max={300}
                  suffix="%"
                />
              </div>
            </div>
          )}
        </div>
        )}
      </div>

      {/* Phone / tablet: keep the total in view */}
      {(!wizardMode || step === 5) && (
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xl font-bold tabular-nums text-slate-900">{rupee(displayTotal)}</p>
          <p className="text-xs text-slate-500">
            ₹{quote.pricePerBook.toFixed(2)} per book · {quote.numBooks} books
          </p>
        </div>
        <a
          href="#bb-quote"
          className={`rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 ${ring}`}
        >
          Review quote
        </a>
      </div>
      )}
    </div>
  );
}