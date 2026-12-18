import React, { useState, useMemo, useEffect } from "react";
import {
  FiBookOpen,
  FiLayers,
  FiTag,
  FiGrid,
  FiDownload,
  FiUser,
  FiPhone,
  FiScissors,
  FiShield,
  FiCheck,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertCircle,
  FiPlus,
  FiMinus,
  FiTruck,
  FiRotateCcw,
  FiShoppingBag,
  FiChevronDown,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import {
  fetchPaperMastersApi,
  fetchPrintingRatesApi,
  fetchBindingRatesApi,
  fetchFinishingRatesApi,
} from "@/services/api";
import {
  generateGeneralProductQuotationPdf,
  generateVendorJobCardPdf,
} from "@/lib/generateQuotationPdf";
import { resolveBindingRateForSizeAndPly } from "@/utils/salesBillBookEngine";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

// Business rule switch: when false, salespeople cannot add / download a quote
// whose final price is below the approved minimum (managers and admins can).
const ALLOW_BELOW_MINIMUM_FOR_SALES = false;

const PRODUCT_TYPES = [
  "Bill Book",
  "Receipt Book",
  "Cash Memo",
  "Delivery Challan",
  "Bilty Book",
  "Order Book",
  "Writing Pad",
  "Gumming Pad",
  "Donation Receipt",
  "Jagran Slip",
];

// Standard commercial finished sizes (calibrated for Indian commercial print shops)
const PRESET_SIZES = [
  {
    id: "4.5x11",
    name: '4.5" × 11" (Standard Bill Book - 8 Out of 18×22)',
    short: '4.5" × 11"',
    w: 4.5,
    h: 11,
    popular: true,
  },
  {
    id: "a4",
    name: 'A4 (8.27" × 11.69" - 4 Out of 18×22)',
    short: "A4",
    w: 8.27,
    h: 11.69,
    popular: true,
  },
  {
    id: "a5",
    name: 'A5 / A4 Half (5.83" × 8.27" - 8 Out of 18×22)',
    short: "A5",
    w: 5.83,
    h: 8.27,
    popular: true,
  },
  { id: "legal", name: 'Legal (8.5" × 14.0")', short: "Legal", w: 8.5, h: 14.0 },
  {
    id: "1/4-demy",
    name: '1/4 Demy (9" × 11" - 4 Out of 18×22)',
    short: "1/4 Demy",
    w: 9,
    h: 11,
  },
  {
    id: "1/8-demy",
    name: '1/8 Demy (4.5" × 11" - 8 Out of 18×22)',
    short: "1/8 Demy",
    w: 4.5,
    h: 11,
  },
  {
    id: "1/6-demy",
    name: '1/6 Demy (5.5" × 6.0" - 6 Out)',
    short: "1/6 Demy",
    w: 5.5,
    h: 6.0,
  },
  { id: "custom", name: "Custom Dimensions", short: "Custom", w: 4.5, h: 11 },
];

const BINDING_OPTIONS = [
  {
    id: "normal",
    name: "Normal Binding (Includes Cover, Gatta & Finishing)",
    rate: 25,
    tag: "Standard Popular",
  },
  {
    id: "stapler",
    name: "Stapler / Wire Stitch Binding",
    rate: 12,
    tag: "Economy",
  },
  {
    id: "gumming",
    name: "Top Gumming Pad (Writing / Memo)",
    rate: 10,
    tag: "Pads",
  },
  { id: "glue", name: "Hot Melt Glue Spine Binding", rate: 20, tag: "Books" },
  {
    id: "premium",
    name: "Premium Hardbound with Rexine",
    rate: 35,
    tag: "Luxury",
  },
];

const PLY_OPTIONS = [
  { ply: 1, label: "1-Ply", desc: "Single" },
  { ply: 2, label: "2-Ply", desc: "Duplicate" },
  { ply: 3, label: "3-Ply", desc: "Triplicate" },
  { ply: 4, label: "4-Ply", desc: "Quadruplicate" },
];

const LAYER_NAMES = ["Original", "Duplicate", "Triplicate", "Quadruplicate"];
const INK_OPTIONS = [
  { name: "Black", dot: "bg-slate-900" },
  { name: "Red", dot: "bg-red-500" },
  { name: "Blue", dot: "bg-blue-600" },
  { name: "Green", dot: "bg-emerald-600" },
];
const PAGE_OPTIONS = Array.from({ length: 20 }, (_, i) => (i + 1) * 50);
const MAX_PAGES = PAGE_OPTIONS[PAGE_OPTIONS.length - 1];

const DECIMAL_RE = /^\d*\.?\d{0,2}$/;
const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
const selectAll = (e) => e.target.select();

const colourDot = (colour = "") => {
  const c = colour.toLowerCase();
  if (c === "white") return "bg-white border-slate-400";
  if (c === "yellow") return "bg-amber-300 border-amber-400";
  if (c === "pink") return "bg-pink-300 border-pink-400";
  if (c === "green") return "bg-emerald-300 border-emerald-400";
  if (c === "blue") return "bg-sky-300 border-sky-400";
  return "bg-slate-200 border-slate-400";
};

/**
 * Maximized Guillotine Combination Cutting Optimizer
 * Computes the maximum possible pieces from a raw sheet by testing:
 * 1. Pure vertical layout
 * 2. Pure horizontal layout
 * 3. Horizontal primary split with combination orientations
 * 4. Vertical primary split with combination orientations
 */
function calculateSheetCuttingLayout(rawW, rawH, finishedW, finishedH) {
  const sW = Number(rawW);
  const sH = Number(rawH);
  const pW = Number(finishedW);
  const pH = Number(finishedH);

  if (!sW || !sH || !pW || !pH || sW <= 0 || sH <= 0 || pW <= 0 || pH <= 0) {
    return {
      bestYield: 1,
      selectedLayout: "vertical",
      cutType: "single-grid",
      grid: { cols: 1, rows: 1 },
      blocks: [],
      cards: [],
      efficiency: 0,
      cuttingSheetDimensions: { width: sW || 18, height: sH || 22 },
    };
  }

  const eps = 0.001;

  // 1. Pure Vertical Layout on given sheet (sW x sH)
  const vCols = Math.floor((sW + eps) / pW);
  const vRows = Math.floor((sH + eps) / pH);
  const verticalYield = vCols * vRows;

  // 2. Pure Horizontal Layout on given sheet (sW x sH)
  const hCols = Math.floor((sW + eps) / pH);
  const hRows = Math.floor((sH + eps) / pW);
  const horizontalYield = hCols * hRows;

  // Commercial Print Shop Standard Rule: A4 (8.27" x 11.69" ± 0.3") on 18" x 22" quarters into 4 pieces
  const isA4 =
    (Math.abs(pW - 8.27) <= 0.3 && Math.abs(pH - 11.69) <= 0.3) ||
    (Math.abs(pH - 8.27) <= 0.3 && Math.abs(pW - 11.69) <= 0.3);

  // Commercial Print Shop Standard Rule: A5 (5.83" x 8.27" ± 0.3") on 18" x 22" divides into 8 pieces
  const isA5 =
    (Math.abs(pW - 5.83) <= 0.3 && Math.abs(pH - 8.27) <= 0.3) ||
    (Math.abs(pH - 5.83) <= 0.3 && Math.abs(pW - 8.27) <= 0.3);

  const is18x22 = (sW === 18 && sH === 22) || (sW === 22 && sH === 18);

  if (isA4 && is18x22 && 4 * pW * pH <= sW * sH) {
    const cards = [];
    let cNum = 1;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        cards.push({
          num: cNum++,
          dims: `${pW}" × ${pH}"`,
          xPct: ((c * 9) / 18) * 100,
          yPct: ((r * 11) / 22) * 100,
          wPct: (9 / 18) * 100,
          hPct: (11 / 22) * 100,
          orientation: "vertical",
        });
      }
    }
    return {
      bestYield: 4,
      selectedLayout: "vertical",
      cutType: "single-grid",
      grid: { cols: 2, rows: 2 },
      blocks: [
        {
          id: "Block 1",
          label: "A4 Standard Cut (4-Out)",
          count: 4,
          cols: 2,
          rows: 2,
          itemW: 9,
          itemH: 11,
          orientation: "vertical",
          x: 0,
          y: 0,
          width: 18,
          height: 22,
        },
      ],
      cards,
      efficiency: Math.round(((4 * pW * pH) / (sW * sH)) * 1000) / 10,
      cuttingSheetDimensions: { width: 18, height: 22 },
    };
  }

  if (isA5 && is18x22 && 8 * pW * pH <= sW * sH) {
    const isV = pW === 4.5 || pH === 4.5;
    const cols = isV ? 4 : 2;
    const rows = isV ? 2 : 4;
    const itemW = isV ? 4.5 : 5.5;
    const itemH = isV ? 11 : 9;
    const cards = [];
    let cNum = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cards.push({
          num: cNum++,
          dims: `${pW}" × ${pH}"`,
          xPct: ((c * itemW) / 18) * 100,
          yPct: ((r * itemH) / 22) * 100,
          wPct: (itemW / 18) * 100,
          hPct: (itemH / 22) * 100,
          orientation: isV ? "vertical" : "horizontal",
        });
      }
    }
    return {
      bestYield: 8,
      selectedLayout: isV ? "vertical" : "horizontal",
      cutType: "single-grid",
      grid: { cols, rows },
      blocks: [
        {
          id: "Block 1",
          label: "A5 Standard Cut (8-Out)",
          count: 8,
          cols,
          rows,
          itemW,
          itemH,
          orientation: isV ? "vertical" : "horizontal",
          x: 0,
          y: 0,
          width: 18,
          height: 22,
        },
      ],
      cards,
      efficiency: Math.round(((8 * pW * pH) / (sW * sH)) * 1000) / 10,
      cuttingSheetDimensions: { width: 18, height: 22 },
    };
  }

  // 3. Maximized Guillotine Combination Cutting Optimizer
  const isHorizBetter = horizontalYield > verticalYield;
  let best = {
    yield: isHorizBetter ? horizontalYield : verticalYield,
    selectedLayout: isHorizBetter ? "horizontal" : "vertical",
    cutType: "single-grid",
    grid: isHorizBetter
      ? { cols: hCols, rows: hRows }
      : { cols: vCols, rows: vRows },
    sheetW: sW,
    sheetH: sH,
    blocks: [
      {
        id: "Block 1",
        label: isHorizBetter ? "Horizontal Grid" : "Vertical Grid",
        count: isHorizBetter ? horizontalYield : verticalYield,
        cols: isHorizBetter ? hCols : vCols,
        rows: isHorizBetter ? hRows : vRows,
        itemW: isHorizBetter ? pH : pW,
        itemH: isHorizBetter ? pW : pH,
        orientation: isHorizBetter ? "horizontal" : "vertical",
        x: 0,
        y: 0,
        width: isHorizBetter ? hCols * pH : vCols * pW,
        height: isHorizBetter ? hRows * pW : vRows * pH,
      },
    ],
  };

  const sheetOrientations = [
    { w: Math.max(sW, sH), h: Math.min(sW, sH) },
    { w: Math.min(sW, sH), h: Math.max(sW, sH) },
  ];

  for (const s of sheetOrientations) {
    const W = s.w;
    const H = s.h;

    for (let orient = 0; orient < 2; orient++) {
      const wA = orient === 0 ? pW : pH;
      const hA = orient === 0 ? pH : pW;
      const wB = hA;
      const hB = wA;

      // Pattern A: Horizontal Primary Cut across W at y = H1
      const maxR1 = Math.floor((H + eps) / hA);
      for (let r1 = 1; r1 <= maxR1; r1++) {
        const H1 = r1 * hA;
        const c1 = Math.floor((W + eps) / wA);
        const count1 = r1 * c1;

        const remH = H - H1;
        const r2 = Math.floor((remH + eps) / hB);
        const c2 = Math.floor((W + eps) / wB);
        const count2 = r2 * c2;

        const total = count1 + count2;
        if (total > best.yield) {
          best = {
            yield: total,
            selectedLayout:
              count2 > 0
                ? "combination"
                : orient === 0
                  ? "vertical"
                  : "horizontal",
            cutType: count2 > 0 ? "horizontal-split" : "single-grid",
            grid: { cols: Math.max(c1, c2), rows: r1 + r2 },
            sheetW: W,
            sheetH: H,
            blocks: [
              {
                id: "Block 1 (Top)",
                label: `Top: ${count1} Pcs (${orient === 0 ? "Vertical" : "Horizontal"} ${wA}×${hA}")`,
                count: count1,
                cols: c1,
                rows: r1,
                itemW: wA,
                itemH: hA,
                orientation: orient === 0 ? "vertical" : "horizontal",
                x: 0,
                y: 0,
                width: c1 * wA,
                height: H1,
              },
              ...(count2 > 0
                ? [
                    {
                      id: "Block 2 (Bottom)",
                      label: `Bottom: ${count2} Pcs (${orient === 0 ? "Horizontal" : "Vertical"} ${wB}×${hB}")`,
                      count: count2,
                      cols: c2,
                      rows: r2,
                      itemW: wB,
                      itemH: hB,
                      orientation: orient === 0 ? "horizontal" : "vertical",
                      x: 0,
                      y: H1,
                      width: c2 * wB,
                      height: r2 * hB,
                    },
                  ]
                : []),
            ],
          };
        }
      }

      // Pattern B: Vertical Primary Cut down H at x = W1
      const maxC1 = Math.floor((W + eps) / wA);
      for (let c1 = 1; c1 <= maxC1; c1++) {
        const W1 = c1 * wA;
        const r1 = Math.floor((H + eps) / hA);
        const count1 = c1 * r1;

        const remW = W - W1;
        const c2 = Math.floor((remW + eps) / wB);
        const r2 = Math.floor((H + eps) / hB);
        const count2 = c2 * r2;

        const total = count1 + count2;
        if (total > best.yield) {
          best = {
            yield: total,
            selectedLayout:
              count2 > 0
                ? "combination"
                : orient === 0
                  ? "vertical"
                  : "horizontal",
            cutType: count2 > 0 ? "vertical-split" : "single-grid",
            grid: { cols: c1 + c2, rows: Math.max(r1, r2) },
            sheetW: W,
            sheetH: H,
            blocks: [
              {
                id: "Block 1 (Left)",
                label: `Left: ${count1} Pcs (${orient === 0 ? "Vertical" : "Horizontal"} ${wA}×${hA}")`,
                count: count1,
                cols: c1,
                rows: r1,
                itemW: wA,
                itemH: hA,
                orientation: orient === 0 ? "vertical" : "horizontal",
                x: 0,
                y: 0,
                width: W1,
                height: r1 * hA,
              },
              ...(count2 > 0
                ? [
                    {
                      id: "Block 2 (Right)",
                      label: `Right: ${count2} Pcs (${orient === 0 ? "Horizontal" : "Vertical"} ${wB}×${hB}")`,
                      count: count2,
                      cols: c2,
                      rows: r2,
                      itemW: wB,
                      itemH: hB,
                      orientation: orient === 0 ? "horizontal" : "vertical",
                      x: W1,
                      y: 0,
                      width: c2 * wB,
                      height: r2 * hB,
                    },
                  ]
                : []),
            ],
          };
        }
      }
    }
  }

  // Generate discrete card positions
  const cards = [];
  let cardNum = 1;
  const sheetW = best.sheetW;
  const sheetH = best.sheetH;

  (best.blocks || []).forEach((block) => {
    for (let r = 0; r < block.rows; r++) {
      for (let c = 0; c < block.cols; c++) {
        const x = block.x + c * block.itemW;
        const y = block.y + r * block.itemH;
        cards.push({
          num: cardNum++,
          dims: `${block.itemW}" × ${block.itemH}"`,
          xPct: (x / sheetW) * 100,
          yPct: (y / sheetH) * 100,
          wPct: (block.itemW / sheetW) * 100,
          hPct: (block.itemH / sheetH) * 100,
          orientation: block.orientation,
        });
      }
    }
  });

  const efficiency =
    Math.round(((best.yield * pW * pH) / (sW * sH)) * 1000) / 10;

  return {
    bestYield: best.yield,
    selectedLayout: best.selectedLayout,
    cutType: best.cutType,
    grid: best.grid,
    blocks: best.blocks,
    cards,
    efficiency,
    cuttingSheetDimensions: {
      width: best.sheetW,
      height: best.sheetH,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Small UI pieces                                                     */
/* ------------------------------------------------------------------ */

function Card({ step, icon: Icon, title, hint, children }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-orange-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center text-xs font-black shrink-0">
            {step}
          </span>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
            {Icon && <Icon className="text-orange-600 w-4 h-4 shrink-0" />}
            {title}
          </h2>
        </div>
        {hint && (
          <span className="text-xs text-slate-500 text-right hidden sm:block">
            {hint}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

function StepBtn({ onClick, label, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="w-11 h-11 rounded-xl bg-orange-50 hover:bg-orange-100 active:bg-orange-200 border border-orange-200 text-orange-800 flex items-center justify-center transition-colors disabled:opacity-40 shrink-0"
    >
      {children}
    </button>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1 ${
        checked ? "bg-orange-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function Pill({ active, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`px-3 py-2 text-sm font-bold rounded-lg border transition-all ${
        active
          ? "bg-orange-600 text-white border-orange-600"
          : "bg-white hover:bg-orange-50 text-slate-700 border-slate-200"
      } ${className}`}
    >
      {children}
    </button>
  );
}

const selectCls =
  "w-full h-11 text-sm bg-white border border-slate-300 rounded-xl px-3 font-medium text-slate-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-hidden";

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function CommercialPrintCalculator({
  product,
  onVariantSelect,
}) {
  const { addToQuote, clientInfo, updateClientInfo } = useQuote();
  const { isManagerOrAdmin } = useAuth();

  // Backend Paper Inventory & Master Rates
  const [backendSheets, setBackendSheets] = useState([]);
  const [printingRates, setPrintingRates] = useState([]);
  const [bindingRates, setBindingRates] = useState([]);
  const [finishingRates, setFinishingRates] = useState([]);
  const [isLoadingPapers, setIsLoadingPapers] = useState(true);
  const [ratesFailed, setRatesFailed] = useState(false);

  useEffect(() => {
    async function loadBackendMasters() {
      try {
        setIsLoadingPapers(true);
        const [papersRes, printRes, bindRes, finishRes] =
          await Promise.allSettled([
            fetchPaperMastersApi(),
            fetchPrintingRatesApi(),
            fetchBindingRatesApi(),
            fetchFinishingRatesApi(),
          ]);

        if (
          papersRes.status === "fulfilled" &&
          Array.isArray(papersRes.value) &&
          papersRes.value.length > 0
        ) {
          setBackendSheets(papersRes.value);
        } else {
          setRatesFailed(true);
        }
        if (printRes.status === "fulfilled" && Array.isArray(printRes.value)) {
          setPrintingRates(printRes.value);
        }
        if (bindRes.status === "fulfilled" && Array.isArray(bindRes.value)) {
          setBindingRates(bindRes.value);
        }
        if (
          finishRes.status === "fulfilled" &&
          Array.isArray(finishRes.value)
        ) {
          setFinishingRates(finishRes.value);
        }
      } catch (err) {
        console.warn("Could not fetch master rates from backend:", err);
        setRatesFailed(true);
      } finally {
        setIsLoadingPapers(false);
      }
    }
    loadBackendMasters();
  }, []);

  // Master Raw Sheet Size - Dictated by Layer 1 (Layers 2, 3, 4 are strictly locked to this size)
  const [layer1SheetSize, setLayer1SheetSize] = useState({
    width: 18,
    height: 22,
  });
  const hasAppliedDefaultPliesRef = React.useRef(false);

  // Unique raw sheet sizes available in backend database
  const availableSheetSizes = useMemo(() => {
    if (!backendSheets || backendSheets.length === 0) {
      return [{ width: 18, height: 22, label: '18" × 22"', key: "18x22" }];
    }
    const map = new Map();
    backendSheets.forEach((s) => {
      const w = Number(s.rawWidthInch) || 18;
      const h = Number(s.rawHeightInch) || 22;
      const key = `${w}x${h}`;
      if (!map.has(key)) {
        map.set(key, {
          width: w,
          height: h,
          label: `${w}" × ${h}"`,
          key,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.width - b.width);
  }, [backendSheets]);

  // Extract unique Paper Types directly from backend sheets
  const backendPaperTypes = useMemo(() => {
    if (!backendSheets || backendSheets.length === 0) {
      return ["Newsprint", "Maplitho", "Art Paper", "Bond Paper"];
    }
    const types = new Set();
    backendSheets.forEach((p) => {
      if (p.paperType) types.add(p.paperType.trim());
    });
    return Array.from(types).sort();
  }, [backendSheets]);

  // All layers strictly show only DB sheets matching Layer 1's selected sheet size.
  const getSheetsForLayer = (_layerIndex) => {
    if (!backendSheets || backendSheets.length === 0) return [];
    const targetW = Number(layer1SheetSize.width);
    const targetH = Number(layer1SheetSize.height);
    return backendSheets.filter(
      (b) =>
        (Number(b.rawWidthInch) === targetW &&
          Number(b.rawHeightInch) === targetH) ||
        (Number(b.rawWidthInch) === targetH &&
          Number(b.rawHeightInch) === targetW),
    );
  };

  const getPaperTypesForLayer = (layerIndex) => {
    const sheets = getSheetsForLayer(layerIndex);
    if (!sheets || sheets.length === 0) return backendPaperTypes;
    const types = new Set();
    sheets.forEach((p) => {
      if (p.paperType) types.add(p.paperType.trim());
    });
    return Array.from(types).sort();
  };

  const getGSMsForLayerAndType = (layerIndex, type) => {
    const sheets = getSheetsForLayer(layerIndex);
    if (!sheets || sheets.length === 0)
      return [49, 58, 64, 70, 80, 90, 100, 115];
    const filtered = sheets.filter(
      (p) =>
        !type ||
        (p.paperType || "").trim().toLowerCase() ===
          (type || "").trim().toLowerCase() ||
        (/news/i.test(p.paperType) && /news/i.test(type)),
    );
    const gsms = new Set(filtered.map((p) => Number(p.gsm)).filter(Boolean));
    if (gsms.size === 0) {
      sheets.forEach((p) => {
        if (p.gsm) gsms.add(Number(p.gsm));
      });
    }
    return Array.from(gsms).sort((a, b) => a - b);
  };

  const getColoursForLayerTypeAndGsm = (layerIndex, type, gsm) => {
    const sheets = getSheetsForLayer(layerIndex);
    if (!sheets || sheets.length === 0)
      return ["Yellow", "Pink", "Green", "White"];
    const filtered = sheets.filter((p) => {
      const typeMatch =
        !type ||
        (p.paperType || "").trim().toLowerCase() ===
          (type || "").trim().toLowerCase() ||
        (/news/i.test(p.paperType) && /news/i.test(type));
      const gsmMatch = !gsm || Number(p.gsm) === Number(gsm);
      return typeMatch && gsmMatch;
    });
    const colours = new Set(
      filtered.map((p) => p.colour?.trim()).filter(Boolean),
    );
    if (colours.size === 0) {
      sheets.forEach((p) => {
        if (p.colour) colours.add(p.colour.trim());
      });
    }
    return Array.from(colours).sort();
  };

  // Handler when Layer 1 Sheet Size is updated (auto-aligns all plies to the new size)
  const handleLayer1SheetSizeChange = (newWidth, newHeight) => {
    const w = Number(newWidth);
    const h = Number(newHeight);
    setLayer1SheetSize({ width: w, height: h });

    setPlyConfigs((prev) => {
      return prev.map((ply, idx) => {
        const sheetsForSize = backendSheets.filter(
          (b) => Number(b.rawWidthInch) === w && Number(b.rawHeightInch) === h,
        );
        if (sheetsForSize.length === 0) return ply;

        const typesForSize = Array.from(
          new Set(sheetsForSize.map((s) => s.paperType).filter(Boolean)),
        );
        const matchedType =
          typesForSize.find(
            (t) =>
              t.toLowerCase() === (ply.paperType || "").toLowerCase() ||
              (/news/i.test(t) && /news/i.test(ply.paperType)),
          ) ||
          typesForSize[0] ||
          ply.paperType;

        const gsmsForType = sheetsForSize
          .filter(
            (s) =>
              (s.paperType || "").toLowerCase() === matchedType.toLowerCase(),
          )
          .map((s) => Number(s.gsm));
        const matchedGsm = gsmsForType.includes(Number(ply.gsm))
          ? Number(ply.gsm)
          : gsmsForType[0] || ply.gsm;

        let matchedColour = ply.colour;
        if (idx === 0) {
          matchedColour = "White";
        } else {
          const colours = sheetsForSize
            .filter(
              (s) =>
                (s.paperType || "").toLowerCase() ===
                  matchedType.toLowerCase() && Number(s.gsm) === matchedGsm,
            )
            .map((s) => s.colour);
          if (
            colours.length > 0 &&
            !colours
              .map((c) => c?.toLowerCase())
              .includes(ply.colour.toLowerCase())
          ) {
            const nonWhite = colours.find((c) => c?.toLowerCase() !== "white");
            matchedColour = nonWhite || colours[0] || ply.colour;
          }
        }

        return {
          ...ply,
          paperType: matchedType,
          gsm: matchedGsm,
          colour: matchedColour,
        };
      });
    });
  };

  // Auto-sync initial ply configs when backend papers load
  useEffect(() => {
    if (backendSheets.length > 0) {
      const applyDefaults = !hasAppliedDefaultPliesRef.current;
      const defaultPly1 = applyDefaults
        ? backendSheets.find(
            (p) => Array.isArray(p.defaultPlies) && p.defaultPlies.includes(1),
          )
        : null;

      let activeSheets = backendSheets;
      if (
        defaultPly1 &&
        defaultPly1.rawWidthInch &&
        defaultPly1.rawHeightInch
      ) {
        const w = Number(defaultPly1.rawWidthInch);
        const h = Number(defaultPly1.rawHeightInch);
        setLayer1SheetSize({ width: w, height: h });
        const sizeFiltered = backendSheets.filter(
          (b) =>
            (Number(b.rawWidthInch) === w && Number(b.rawHeightInch) === h) ||
            (Number(b.rawWidthInch) === h && Number(b.rawHeightInch) === w),
        );
        if (sizeFiltered.length > 0) {
          activeSheets = sizeFiltered;
        }
      }

      setPlyConfigs((prev) => {
        const types = Array.from(
          new Set(activeSheets.map((p) => p.paperType).filter(Boolean)),
        );
        const defaultType =
          types.find((t) => /news/i.test(t)) || types[0] || "Maplitho";
        const availableGsms = activeSheets
          .filter(
            (p) =>
              (p.paperType || "").toLowerCase() === defaultType.toLowerCase(),
          )
          .map((p) => Number(p.gsm));
        const defaultGsm = availableGsms[0] || 58;

        return prev.map((ply, idx) => {
          const plyNumber = idx + 1;
          const adminDefault = applyDefaults
            ? activeSheets.find(
                (p) =>
                  Array.isArray(p.defaultPlies) &&
                  p.defaultPlies.includes(plyNumber),
              ) ||
              backendSheets.find(
                (p) =>
                  Array.isArray(p.defaultPlies) &&
                  p.defaultPlies.includes(plyNumber),
              )
            : null;

          const desiredType = adminDefault?.paperType || ply.paperType;
          const desiredGsm = adminDefault?.gsm || ply.gsm;
          const desiredColour = adminDefault?.colour || ply.colour;

          const matchedType =
            types.find(
              (t) =>
                t.toLowerCase() === (desiredType || "").toLowerCase() ||
                (/news/i.test(t) && /news/i.test(desiredType)),
            ) || defaultType;

          const gsmsForType = activeSheets
            .filter(
              (p) =>
                (p.paperType || "").toLowerCase() === matchedType.toLowerCase(),
            )
            .map((p) => Number(p.gsm));
          const matchedGsm = gsmsForType.includes(Number(desiredGsm))
            ? Number(desiredGsm)
            : gsmsForType[0] || defaultGsm;

          let matchedColour = desiredColour;
          const coloursForTypeGsm = activeSheets
            .filter(
              (p) =>
                (p.paperType || "").toLowerCase() ===
                  matchedType.toLowerCase() && Number(p.gsm) === matchedGsm,
            )
            .map((p) => p.colour);

          if (
            adminDefault &&
            coloursForTypeGsm
              .map((c) => c?.toLowerCase())
              .includes((adminDefault.colour || "").toLowerCase())
          ) {
            matchedColour = coloursForTypeGsm.find(
              (c) => c?.toLowerCase() === adminDefault.colour.toLowerCase(),
            );
          } else if (idx === 0 && !adminDefault) {
            matchedColour = "White";
          } else if (
            coloursForTypeGsm.length > 0 &&
            !coloursForTypeGsm
              .map((c) => c?.toLowerCase())
              .includes((desiredColour || "").toLowerCase())
          ) {
            const nonWhite = coloursForTypeGsm.find(
              (c) => c?.toLowerCase() !== "white",
            );
            matchedColour = nonWhite || coloursForTypeGsm[0] || desiredColour;
          }

          return {
            ...ply,
            paperType: matchedType,
            gsm: matchedGsm,
            colour: matchedColour,
          };
        });
      });

      hasAppliedDefaultPliesRef.current = true;
    }
  }, [backendSheets]);

  /* ------------------------------ Form state ------------------------------ */

  const [productType, setProductType] = useState(product?.name || "Bill Book");
  const [sizePreset, setSizePreset] = useState("4.5x11");
  const [customWidth, setCustomWidth] = useState("4.5");
  const [customHeight, setCustomHeight] = useState("11");

  // Quantity: min 10, step 5.  Pages: 50..1000, step 50.
  const [quantity, setQuantity] = useState(10);
  const [pagesPerBook, setPagesPerBook] = useState(100);
  const [plyCount, setPlyCount] = useState(2);

  const makePlies = () => [
    {
      plyIndex: 1,
      colour: "White",
      paperType: "Newspaper",
      gsm: 58,
      inkColour: "Black",
      inkColours: ["Black"],
      printSides: "single",
      masterSource: "self",
      printRequired: true,
      differentDesign: false,
    },
    {
      plyIndex: 2,
      colour: "Yellow",
      paperType: "Newspaper",
      gsm: 58,
      inkColour: "Black",
      inkColours: ["Black"],
      printSides: "single",
      masterSource: "layer_1",
      printRequired: true,
      differentDesign: false,
    },
    {
      plyIndex: 3,
      colour: "Pink",
      paperType: "Newspaper",
      gsm: 58,
      inkColour: "Black",
      inkColours: ["Black"],
      printSides: "single",
      masterSource: "layer_1",
      printRequired: true,
      differentDesign: false,
    },
    {
      plyIndex: 4,
      colour: "Green",
      paperType: "Newspaper",
      gsm: 58,
      inkColour: "Black",
      inkColours: ["Black"],
      printSides: "single",
      masterSource: "layer_1",
      printRequired: true,
      differentDesign: false,
    },
  ];
  const [plyConfigs, setPlyConfigs] = useState(makePlies);

  // Client Details
  const [clientName, setClientName] = useState(clientInfo?.clientName || "");
  const [clientPhone, setClientPhone] = useState(clientInfo?.phone || "");
  const [companyName, setCompanyName] = useState(clientInfo?.companyName || "");

  useEffect(() => {
    if (clientInfo?.clientName && !clientName)
      setClientName(clientInfo.clientName);
    if (clientInfo?.phone && !clientPhone) setClientPhone(clientInfo.phone);
    if (clientInfo?.companyName && !companyName)
      setCompanyName(clientInfo.companyName);
  }, [clientInfo]);

  // Binding & Finishing
  const [selectedBinding, setSelectedBinding] = useState("normal");
  const [hasNumbering, setHasNumbering] = useState(true);
  const [startNumber, setStartNumber] = useState("1");
  const [hasPunching, setHasPunching] = useState(false);

  // Bargaining & UI state
  const [manualSellingPrice, setManualSellingPrice] = useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [actionError, setActionError] = useState("");
  const [showMgrDetails, setShowMgrDetails] = useState(false);

  /* --------------------------- Finished dimensions --------------------------- */

  const selectedSizeObj =
    PRESET_SIZES.find((s) => s.id === sizePreset) || PRESET_SIZES[0];

  const parsedCustomW = parseFloat(customWidth);
  const parsedCustomH = parseFloat(customHeight);
  const customWValid = parsedCustomW >= 1 && parsedCustomW <= 14;
  const customHValid = parsedCustomH >= 1 && parsedCustomH <= 14;
  const sizeValid =
    sizePreset !== "custom" || (customWValid && customHValid);

  const finishedW =
    sizePreset === "custom"
      ? customWValid
        ? parsedCustomW
        : 4.5
      : selectedSizeObj.w;
  const finishedH =
    sizePreset === "custom"
      ? customHValid
        ? parsedCustomH
        : 11
      : selectedSizeObj.h;

  /* ------------------------------ Live master rates ------------------------------ */

  const resolvedBindingOptions = useMemo(() => {
    const codeMap = {
      normal: "BIND_NORMAL_A4",
      stapler: "BIND_STAPLER",
      gumming: "BIND_GUMMING_PAD",
      glue: "BIND_GLUE",
      premium: "BIND_PREMIUM",
    };
    return BINDING_OPTIONS.map((opt) => {
      const code = codeMap[opt.id];
      const dbMatch = bindingRates.find(
        (b) =>
          b.bindingCode === code ||
          b.bindingType?.toLowerCase().includes(opt.id),
      );
      const liveRate = dbMatch
        ? resolveBindingRateForSizeAndPly(dbMatch, sizePreset, plyCount)
        : undefined;
      return {
        ...opt,
        rate: liveRate !== undefined ? Number(liveRate) : opt.rate,
      };
    });
  }, [bindingRates, sizePreset, plyCount]);

  const activeBindingObj =
    resolvedBindingOptions.find((b) => b.id === selectedBinding) ||
    resolvedBindingOptions[0];
  const bindingRate = activeBindingObj.rate;

  const liveMasterRates = useMemo(() => {
    const printMap = Object.fromEntries(
      printingRates.map((r) => [r.rateKey, Number(r.rate)]),
    );
    const finishMap = Object.fromEntries(
      finishingRates.map((f) => [f.serviceKey, Number(f.ratePerBook)]),
    );
    return {
      masterRate: printMap.OFFSET_MASTER_LEGAL ?? 30,
      runRate: printMap.OFFSET_RUN_PER_1000 ?? 70,
      numberingRate:
        finishMap.FINISH_NUMBERING ?? finishMap.FINISH_NUMBERING_PER_BOOK ?? 2,
      punchingRate: finishMap.FINISH_PUNCHING ?? 2,
      transportationRate:
        finishMap.FINISH_TRANSPORTATION ?? printMap.TRANSPORTATION_COST ?? 50,
    };
  }, [printingRates, finishingRates]);

  /* -------------------------------- Handlers -------------------------------- */

  const normalizedQty = Math.max(
    10,
    Math.round((Number(quantity) || 10) / 5) * 5,
  );
  const handleQuantityStep = (delta) =>
    setQuantity(Math.max(10, Math.round((normalizedQty + delta) / 5) * 5));

  const handlePagesStep = (delta) =>
    setPagesPerBook((prev) =>
      Math.min(MAX_PAGES, Math.max(50, Math.round((Number(prev) + delta) / 50) * 50)),
    );

  const handleTogglePlyInk = (index, colour) => {
    setPlyConfigs((prev) => {
      const updated = [...prev];
      const ply = updated[index];
      const current =
        Array.isArray(ply?.inkColours) && ply.inkColours.length > 0
          ? ply.inkColours
          : [ply?.inkColour || "Black"];
      let nextInks;
      if (current.includes(colour)) {
        if (current.length === 1) return prev; // Keep at least 1 ink colour
        nextInks = current.filter((c) => c !== colour);
      } else {
        nextInks = [...current, colour];
      }
      updated[index] = {
        ...ply,
        inkColours: nextInks,
        inkColour: nextInks.join(" + "),
      };
      return updated;
    });
  };

  const handleUpdatePly = (index, field, value) => {
    setPlyConfigs((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  // Copy Layer 1's paper quality + GSM to every other layer (colours are kept when valid)
  const applyLayer1QualityToAll = () => {
    setPlyConfigs((prev) => {
      const base = prev[0];
      return prev.map((ply, idx) => {
        if (idx === 0) return ply;
        const validColours = getColoursForLayerTypeAndGsm(
          idx,
          base.paperType,
          base.gsm,
        );
        const colour =
          validColours.length === 0 || validColours.includes(ply.colour)
            ? ply.colour
            : validColours.find((c) => c.toLowerCase() !== "white") ||
              validColours[0];
        return { ...ply, paperType: base.paperType, gsm: base.gsm, colour };
      });
    });
  };

  const handleReset = () => {
    setProductType(product?.name || "Bill Book");
    setSizePreset("4.5x11");
    setCustomWidth("4.5");
    setCustomHeight("11");
    setQuantity(10);
    setPagesPerBook(100);
    setPlyCount(2);
    setSelectedBinding("normal");
    setHasNumbering(true);
    setStartNumber("1");
    setHasPunching(false);
    setManualSellingPrice("");
    setClientName("");
    setClientPhone("");
    setCompanyName("");
    setActionError("");
    hasAppliedDefaultPliesRef.current = false;
    setPlyConfigs(makePlies());
    // Re-apply DB defaults for papers (the sync effect only runs when sheets change)
    if (backendSheets.length > 0) setBackendSheets([...backendSheets]);
  };

  /* --------------------------- Costing engine (unchanged) --------------------------- */

  const calculation = useMemo(() => {
    const qty = Math.max(10, Math.round((Number(quantity) || 10) / 5) * 5);
    const pages = Math.max(50, Number(pagesPerBook) || 100);
    const activePlies = plyConfigs.slice(0, plyCount);

    // 1. Raw Sheet Size is strictly governed by Layer 1
    const rawW = Number(layer1SheetSize.width) || 18;
    const rawH = Number(layer1SheetSize.height) || 22;
    const optimalRawSheet = {
      width: rawW,
      height: rawH,
      name: `${rawW}" × ${rawH}" (${rawW === 18 && rawH === 22 ? "Standard Mini Offset" : "Commercial Sheet"})`,
    };

    const cutting = calculateSheetCuttingLayout(
      rawW,
      rawH,
      finishedW,
      finishedH,
    );
    const bestYield = cutting.bestYield;
    const selectedLayout = cutting.selectedLayout;
    const grid = cutting.grid;
    const blocks = cutting.blocks;
    const cards = cutting.cards;
    const efficiency = cutting.efficiency;
    const cuttingSheetDimensions = cutting.cuttingSheetDimensions;
    const cutType = cutting.cutType;

    // 2. Paper Requirements & Costs (Approved Wastage & Ream/Loose Rule)
    const totalPagesPerPly = qty * pages;
    const netRawSheets =
      totalPagesPerPly === 0 ? 0 : Math.ceil(totalPagesPerPly / bestYield);

    const paperGroups = new Map();

    const resolvedPlies = activePlies.map((ply, idx) => {
      const matchingSheet = backendSheets.find((bs) => {
        const sizeMatch =
          Number(bs.rawWidthInch) === rawW && Number(bs.rawHeightInch) === rawH;
        const typeMatch =
          (bs.paperType || "").trim().toLowerCase() ===
            (ply.paperType || "").trim().toLowerCase() ||
          (/news/i.test(bs.paperType) && /news/i.test(ply.paperType));
        const gsmMatch = Number(bs.gsm) === Number(ply.gsm);
        const colMatch =
          (bs.colour || "").trim().toLowerCase() ===
          (ply.colour || "").trim().toLowerCase();
        return sizeMatch && typeMatch && gsmMatch && colMatch;
      });

      const loosePrice =
        matchingSheet?.looseSheetRate !== undefined &&
        Number(matchingSheet.looseSheetRate) > 0
          ? Number(matchingSheet.looseSheetRate)
          : Number(
              matchingSheet?.currentRate?.looseRatePerSheet ??
                matchingSheet?.activeRate?.looseSheetRate ??
                (Number(ply.gsm) >= 70 ? 1.75 : 1.25),
            );

      const reamRate =
        matchingSheet?.reamRate !== undefined &&
        Number(matchingSheet.reamRate) > 0
          ? Number(matchingSheet.reamRate)
          : Number(
              matchingSheet?.currentRate?.reamRate ??
                matchingSheet?.activeRate?.reamRate ??
                600,
            );

      const normType = (ply.paperType || "Maplitho")
        .trim()
        .replace(/\s+/g, " ");
      const normColour = (ply.colour || "White").trim().replace(/\s+/g, " ");
      const paperKey = `${rawW}x${rawH}|${normType.toLowerCase()}|${Number(ply.gsm) || 70}|${normColour.toLowerCase()}`;

      if (!paperGroups.has(paperKey)) {
        paperGroups.set(paperKey, {
          paperKey,
          label: `${normType} ${ply.gsm} GSM ${normColour}`,
          paperType: normType,
          gsm: Number(ply.gsm) || 70,
          colour: normColour,
          loosePrice,
          reamRate,
          matchingSheet,
          netSheets: 0,
          wastage: 0,
          totalSheets: 0,
          pliesCount: 0,
        });
      }

      const grp = paperGroups.get(paperKey);
      grp.netSheets += netRawSheets;
      grp.pliesCount += 1;

      return {
        ...ply,
        matchingSheet,
        loosePrice,
        reamRate,
        paperKey,
        bestYield,
        selectedLayout,
        grid,
        netRawSheets,
        wastage: 0,
        grossRawSheets: netRawSheets,
      };
    });

    let totalPaperCost = 0;
    const paperPurchasingBreakdown = [];

    paperGroups.forEach((grp) => {
      const groupWastage =
        grp.netSheets === 0 ? 0 : grp.netSheets >= 500 ? 10 : 5;
      const groupGross = grp.netSheets + groupWastage;
      const fullReams = Math.floor(groupGross / 500);
      const remainingLooseSheets = groupGross % 500;
      const reamsCost = fullReams * grp.reamRate;
      const looseCost = remainingLooseSheets * grp.loosePrice;
      const groupCost = Math.round(reamsCost + looseCost);

      grp.wastage = groupWastage;
      grp.totalSheets = groupGross;
      totalPaperCost += groupCost;

      paperPurchasingBreakdown.push({
        ...grp,
        wastage: groupWastage,
        totalSheets: groupGross,
        fullReams,
        remainingLooseSheets,
        reamsCost,
        looseCost,
        groupCost,
      });
    });

    const plyCalculations = resolvedPlies.map((p) => {
      const grp = paperPurchasingBreakdown.find(
        (g) => g.paperKey === p.paperKey,
      );
      const isSingle = !grp || grp.pliesCount === 1;
      const plyWastage = isSingle
        ? (grp?.wastage ?? 0)
        : Number((grp.wastage / grp.pliesCount).toFixed(2));
      const plyGross = isSingle
        ? (grp?.totalSheets ?? p.netRawSheets)
        : p.netRawSheets + plyWastage;
      const plyCostShare =
        grp && grp.pliesCount > 0
          ? Math.round(grp.groupCost / grp.pliesCount)
          : Math.round(p.netRawSheets * p.loosePrice);

      return {
        ...p,
        wastage: plyWastage,
        grossRawSheets: plyGross,
        plyPaperCost: plyCostShare,
      };
    });

    // 3. Mini Offset Machine Printing Slabs
    const printedPlies = activePlies
      .map((p, idx) => ({ ...p, originalIdx: idx }))
      .filter((p) => p.printRequired !== false);
    const printedPliesCount = printedPlies.length;
    const slabCount =
      printedPliesCount > 0
        ? Math.max(1, Math.ceil(totalPagesPerPly / 1000))
        : 0;
    const runRate = liveMasterRates.runRate;

    // 4. Master Plates
    const resolveMasterGroup = (layerIdx) => {
      let currIdx = layerIdx;
      const visited = new Set();
      while (currIdx > 0 && !visited.has(currIdx)) {
        visited.add(currIdx);
        const src = activePlies[currIdx]?.masterSource || "layer_1";
        if (src === "new" || src === "self") {
          return `LAYER_${currIdx + 1}`;
        }
        const match = /^layer_(\d+)$/.exec(src);
        if (match) {
          const targetIdx = Number(match[1]) - 1;
          if (
            targetIdx >= 0 &&
            targetIdx < currIdx &&
            activePlies[targetIdx]?.printRequired !== false
          ) {
            currIdx = targetIdx;
            continue;
          }
        }
        return `LAYER_${currIdx + 1}`;
      }
      return `LAYER_${currIdx + 1}`;
    };

    const uniqueMasters = new Set();
    const uniqueInkColoursSet = new Set();
    let totalRuns = 0;

    printedPlies.forEach((p) => {
      const idx = p.originalIdx;
      const layerSides = p.printSides === "both" ? 2 : 1;
      const plyInks =
        Array.isArray(p.inkColours) && p.inkColours.length > 0
          ? p.inkColours
          : [p.inkColour || "Black"];

      totalRuns += plyInks.length * layerSides;

      const masterGroup = resolveMasterGroup(idx);

      plyInks.forEach((inkName) => {
        const ink = String(inkName || "Black")
          .trim()
          .toUpperCase();
        uniqueInkColoursSet.add(ink);
        uniqueMasters.add(`${masterGroup}_FRONT_${ink}`);
        if (layerSides === 2) {
          uniqueMasters.add(`${masterGroup}_BACK_${ink}`);
        }
      });
    });

    const totalOffsetRunCost = totalRuns * slabCount * runRate;

    const masterCount = uniqueMasters.size;
    const masterRate = liveMasterRates.masterRate;
    const masterCost = masterCount * masterRate;
    const uniqueInkColoursCount = uniqueInkColoursSet.size;

    // 5. Binding & Finishing
    const bindingCost = qty * bindingRate;
    const numberingCost = hasNumbering
      ? qty * liveMasterRates.numberingRate
      : 0;
    const punchingCost = hasPunching ? qty * liveMasterRates.punchingRate : 0;
    const totalFinishingCost = bindingCost + numberingCost + punchingCost;

    // 6. Transportation
    const transportationCost = liveMasterRates.transportationRate;

    // 7. Total Internal Vendor Cost
    const totalVendorCost = Math.round(
      totalPaperCost +
        masterCost +
        totalOffsetRunCost +
        totalFinishingCost +
        transportationCost,
    );

    // 8. Selling Price = Vendor Cost (0% margin)
    const recommendedSellingPrice = totalVendorCost;

    const finalSellingPrice =
      manualSellingPrice && !isNaN(Number(manualSellingPrice))
        ? Number(manualSellingPrice)
        : recommendedSellingPrice;

    const netProfit = Math.round(finalSellingPrice - totalVendorCost);
    const profitMarginPercent =
      finalSellingPrice > 0
        ? Number(((netProfit / finalSellingPrice) * 100).toFixed(1))
        : 0;

    const grandTotal = finalSellingPrice;

    // Continuous Numbering Range
    const startNum = parseInt(startNumber, 10) || 1;
    const totalSets = qty * pages;
    const endNumber = startNum + totalSets - 1;
    const numberingRange = hasNumbering
      ? `${String(startNum).padStart(4, "0")} – ${String(endNumber).padStart(4, "0")}`
      : "None";

    const totalWastageSheets = paperPurchasingBreakdown.reduce(
      (sum, g) => sum + (g.wastage || 0),
      0,
    );
    const totalNetRawSheetsAllPlies = netRawSheets * plyCount;
    const totalGrossRawSheetsAllPlies =
      totalNetRawSheetsAllPlies + totalWastageSheets;
    const wastage = totalWastageSheets;
    const grossRawSheets =
      netRawSheets + (paperPurchasingBreakdown[0]?.wastage ?? 0);

    const sidesCount = printedPlies.some((p) => p.printSides === "both")
      ? 2
      : 1;

    return {
      qty,
      pages,
      totalPagesPerPly,
      optimalRawSheet,
      bestYield,
      selectedLayout,
      cutType,
      grid,
      blocks,
      cards,
      efficiency,
      cuttingSheetDimensions,
      netRawSheets,
      grossRawSheets,
      totalNetRawSheetsAllPlies,
      totalGrossRawSheetsAllPlies,
      wastage,
      plyCalculations,
      slabCount,
      sidesCount,
      totalRuns,
      totalOffsetRunCost,
      masterRate,
      runRate,
      masterCount,
      masterCost,
      uniqueInkColoursCount,
      totalPaperCost,
      paperPurchasingBreakdown,
      bindingCost,
      numberingCost,
      punchingCost,
      totalFinishingCost,
      transportationCost,
      totalVendorCost,
      recommendedSellingPrice,
      finalSellingPrice,
      netProfit,
      profitMarginPercent,
      isLossMaking: netProfit < 0,
      grandTotal,
      numberingRange,
    };
  }, [
    quantity,
    pagesPerBook,
    plyCount,
    plyConfigs,
    finishedW,
    finishedH,
    bindingRate,
    hasNumbering,
    startNumber,
    hasPunching,
    manualSellingPrice,
    backendSheets,
    layer1SheetSize,
    liveMasterRates,
  ]);

  /* ---------------------- Derived display / permission state ---------------------- */

  const activePliesCfg = plyConfigs.slice(0, plyCount);
  const anyBothSides = activePliesCfg.some(
    (p) => p.printRequired !== false && p.printSides === "both",
  );
  const printSides = anyBothSides ? "both" : "single";

  // Per-layer printing description (replaces the old single global "sides" value)
  const printingSummary = activePliesCfg
    .map((p, i) =>
      p.printRequired === false
        ? `L${i + 1}: Blank`
        : `L${i + 1}: ${p.printSides === "both" ? "Both sides" : "Front"} (${(p.inkColours?.length ? p.inkColours : [p.inkColour || "Black"]).join("+")})`,
    )
    .join(" | ");

  const standardPrice = calculation.recommendedSellingPrice;
  const priceOverridden =
    manualSellingPrice !== "" && !isNaN(Number(manualSellingPrice));
  const priceDiff = calculation.finalSellingPrice - standardPrice;
  const diffPercent =
    standardPrice > 0 ? Math.abs((priceDiff / standardPrice) * 100) : 0;
  const belowMinimum = calculation.isLossMaking;
  const salesBlocked =
    belowMinimum && !isManagerOrAdmin && !ALLOW_BELOW_MINIMUM_FOR_SALES;

  const pricingReady = !isLoadingPapers;
  const canSubmit = pricingReady && sizeValid && !salesBlocked;
  const perBook = Math.round(calculation.finalSellingPrice / calculation.qty);

  /* ------------------------------ Actions ------------------------------ */

  const handleAddToQuote = () => {
    if (!canSubmit) return;
    setActionError("");
    const plySummaryStr = calculation.plyCalculations
      .map(
        (p, idx) =>
          `Layer ${idx + 1}: ${p.colour} (${p.paperType || "Paper"}, ${p.gsm} GSM)`,
      )
      .join(" | ");

    addToQuote(
      {
        id: `billbook-${Date.now()}`,
        code: product?.code || "BB-001",
        name: `${productType} (${plyCount}-Ply)`,
        slug: product?.slug || "bill-books",
        category: "commercial-printing",
        image: product?.image || "",
        unitName: "Books",
      },
      {
        size: `${finishedW}" × ${finishedH}"`,
        pagesPerBook: `${calculation.pages} Sets`,
        plies: `${plyCount} Ply`,
        plySummary: plySummaryStr,
        printingSides: printingSummary,
        binding: activeBindingObj.name,
        numbering: calculation.numberingRange,
        punching: hasPunching ? "Included" : "None",
      },
      calculation.qty,
      {
        subtotal: calculation.finalSellingPrice,
        gstAmount: 0,
        totalAmount: calculation.grandTotal,
        unitPrice: Math.round(calculation.finalSellingPrice / calculation.qty),
      },
    );

    if (clientName || clientPhone || companyName) {
      updateClientInfo({ clientName, phone: clientPhone, companyName });
    }

    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3500);
  };

  const handleDownloadPdf = () => {
    if (!canSubmit) return;
    try {
      setIsGeneratingPdf(true);
      setActionError("");
      const docUrl = generateGeneralProductQuotationPdf({
        productName: `${productType} (${plyCount}-Ply)`,
        productCode: "BB-001",
        selectedVariant: `${finishedW}" × ${finishedH}"`,
        selectedOptions: {
          "Finished Dimensions": `${finishedW}" × ${finishedH}"`,
          "Ply Layers": `${plyCount} Ply (${calculation.plyCalculations.map((p) => p.colour).join(", ")})`,
          "Pages / Book": `${calculation.pages} Sets`,
          "Printing Sides": printingSummary,
          "Binding Type": activeBindingObj.name,
          "Serial Numbering": calculation.numberingRange,
          "Perforation / Punching": hasPunching ? "Yes (Included)" : "No",
        },
        quantity: calculation.qty,
        unitName: "Books",
        applicableCost: calculation.finalSellingPrice,
        validDiscount: 0,
        totalAmount: calculation.grandTotal,
        clientInfo: {
          clientName: clientName || "Valued Customer",
          phone: clientPhone || "N/A",
          companyName: companyName || "",
        },
      });

      if (docUrl) {
        window.open(docUrl, "_blank");
      }
    } catch (err) {
      console.error("PDF generation failed:", err);
      setActionError("Could not create the PDF quotation. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadVendorJobCardPdf = () => {
    try {
      setIsGeneratingPdf(true);
      setActionError("");
      const docUrl = generateVendorJobCardPdf({
        productName: productType,
        qty: calculation.qty,
        pages: calculation.pages,
        plyCount,
        finishedW,
        finishedH,
        optimalRawSheet: calculation.optimalRawSheet,
        bestYield: calculation.bestYield,
        selectedLayout: calculation.selectedLayout,
        efficiency: calculation.efficiency,
        printSides,
        bindingName: activeBindingObj.name,
        bindingRate,
        hasNumbering,
        numberingRange: calculation.numberingRange,
        hasPunching,
        plyCalculations: calculation.plyCalculations,
        paperPurchasingBreakdown: calculation.paperPurchasingBreakdown,
        totalPaperCost: calculation.totalPaperCost,
        masterCount: calculation.masterCount,
        masterRate: calculation.masterRate,
        masterCost: calculation.masterCost,
        totalRuns: calculation.totalRuns,
        slabCount: calculation.slabCount,
        runRate: calculation.runRate,
        totalOffsetRunCost: calculation.totalOffsetRunCost,
        bindingCost: calculation.bindingCost,
        numberingCost: calculation.numberingCost,
        punchingCost: calculation.punchingCost,
        transportationCost: calculation.transportationCost,
        totalVendorCost: calculation.totalVendorCost,
        clientInfo: {
          name: clientName || "Walk-in Client",
          companyName,
        },
      });
      if (docUrl) {
        window.open(docUrl, "_blank");
      }
    } catch (err) {
      console.error("Vendor Job Card PDF generation failed:", err);
      setActionError("Could not create the Vendor Job Card PDF.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  /* ---------------------------------- Render ---------------------------------- */

  const actionButtons = (compact = false) => (
    <>
      <button
        type="button"
        onClick={handleAddToQuote}
        disabled={!canSubmit}
        className={`w-full ${compact ? "h-12" : "py-3.5"} px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
          addedSuccess
            ? "bg-emerald-600 text-white"
            : "bg-orange-600 hover:bg-orange-700 text-white active:scale-[0.99]"
        }`}
      >
        {addedSuccess ? (
          <>
            <FiCheckCircle className="w-5 h-5" />
            Added to quote
          </>
        ) : (
          <>
            <FiShoppingBag className="w-5 h-5" />
            {compact ? "Add to quote" : `Add to quote (${inr(calculation.grandTotal)})`}
          </>
        )}
      </button>
      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={!canSubmit || isGeneratingPdf}
        aria-label="Download quotation PDF"
        className={`${compact ? "w-12 h-12" : "w-full py-3.5 px-4"} rounded-xl font-bold text-sm border-2 border-orange-300 hover:border-orange-600 bg-white text-orange-800 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <FiDownload className="w-5 h-5" />
        {!compact && (isGeneratingPdf ? "Creating PDF…" : "Download quotation PDF")}
      </button>
    </>
  );

  return (
    <div className="space-y-6 pb-28 lg:pb-0">
      {/* HEADER */}
      <div className="rounded-2xl p-5 sm:p-6 shadow-sm bg-linear-to-r from-orange-600 to-amber-500 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-xl bg-white/20">
            <FiBookOpen className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Bill Book, Receipt Book &amp; Pad Quote
            </h1>
            <p className="text-sm text-orange-50 mt-0.5 max-w-xl">
              Answer the five steps below. The price on the right updates as
              you go.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-bold self-start sm:self-auto"
        >
          <FiRotateCcw className="w-4 h-4" />
          Start over
        </button>
      </div>

      {/* Loading / rates notice */}
      {isLoadingPapers && (
        <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-sm text-orange-900 font-medium flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
          Loading latest paper and printing rates… price will appear shortly.
        </div>
      )}
      {!isLoadingPapers && ratesFailed && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium flex items-start gap-2">
          <FiAlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Could not load paper rates from the server, so this price uses
            default rates and may be wrong. Please refresh the page before
            sending a quote.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* ============================ LEFT: STEPS ============================ */}
        <div className="lg:col-span-8 space-y-5">
          {/* STEP 1 */}
          <Card step={1} icon={FiTag} title="Product and size" hint="What is the customer ordering?">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-700 block mb-1">
                  Product type
                </span>
                <select
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className={selectCls}
                >
                  {PRODUCT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-bold text-slate-700 block mb-1">
                  All sizes
                </span>
                <select
                  value={sizePreset}
                  onChange={(e) => setSizePreset(e.target.value)}
                  className={selectCls}
                >
                  {PRESET_SIZES.map((sz) => (
                    <option key={sz.id} value={sz.id}>
                      {sz.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-700 block mb-2">
                Popular sizes
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_SIZES.filter((s) => s.popular).map((s) => (
                  <Pill
                    key={s.id}
                    active={sizePreset === s.id}
                    onClick={() => setSizePreset(s.id)}
                  >
                    {s.short}
                  </Pill>
                ))}
                <Pill
                  active={sizePreset === "custom"}
                  onClick={() => setSizePreset("custom")}
                >
                  Custom size
                </Pill>
              </div>
            </div>

            {sizePreset === "custom" && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-orange-50/60 rounded-xl border border-orange-200">
                {[
                  { label: "Width (inches)", v: customWidth, set: setCustomWidth, ok: customWValid },
                  { label: "Height (inches)", v: customHeight, set: setCustomHeight, ok: customHValid },
                ].map((f) => (
                  <label key={f.label} className="block">
                    <span className="text-xs font-bold text-slate-700 block mb-1">
                      {f.label}
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={f.v}
                      onFocus={selectAll}
                      onChange={(e) => DECIMAL_RE.test(e.target.value) && f.set(e.target.value)}
                      aria-invalid={!f.ok}
                      className={`w-full h-11 px-3 rounded-xl border text-base font-black font-mono outline-hidden focus:ring-2 ${
                        f.ok
                          ? "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                          : "border-red-400 focus:ring-red-100"
                      }`}
                    />
                    {!f.ok && (
                      <span className="text-xs text-red-600 font-medium mt-1 flex items-center gap-1">
                        <FiAlertCircle className="w-3.5 h-3.5" /> Enter 1 to 14 inches
                      </span>
                    )}
                  </label>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-500">
              Finished size:{" "}
              <strong className="text-slate-800">
                {finishedW}" × {finishedH}"
              </strong>
            </p>
          </Card>

          {/* STEP 2 */}
          <Card step={2} icon={FiLayers} title="Quantity and pages" hint="Quantity in 5s, pages in 50s">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700">
                    Number of books / pads
                  </span>
                  <span className="text-[11px] font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md">
                    Min 10 · steps of 5
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StepBtn label="Decrease quantity by 5" disabled={normalizedQty <= 10} onClick={() => handleQuantityStep(-5)}>
                    <FiMinus className="w-4 h-4" />
                  </StepBtn>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={quantity}
                    onFocus={selectAll}
                    onChange={(e) => /^\d{0,5}$/.test(e.target.value) && setQuantity(e.target.value)}
                    onBlur={() => setQuantity(normalizedQty)}
                    aria-label="Quantity"
                    className="flex-1 min-w-0 h-11 text-center font-black text-lg font-mono bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 outline-hidden"
                  />
                  <StepBtn label="Increase quantity by 5" onClick={() => handleQuantityStep(5)}>
                    <FiPlus className="w-4 h-4" />
                  </StepBtn>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[10, 15, 20, 25, 30, 50, 100].map((q) => (
                    <Pill key={q} active={normalizedQty === q} onClick={() => setQuantity(q)} className="px-3 py-1.5 text-xs">
                      {q}
                    </Pill>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700">
                    Sets (pages) per book
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Steps of 50
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StepBtn label="Fewer pages" disabled={Number(pagesPerBook) <= 50} onClick={() => handlePagesStep(-50)}>
                    <FiMinus className="w-4 h-4" />
                  </StepBtn>
                  <select
                    value={pagesPerBook}
                    onChange={(e) => setPagesPerBook(Number(e.target.value))}
                    aria-label="Pages per book"
                    className="flex-1 min-w-0 h-11 text-center font-black text-sm bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 outline-hidden"
                  >
                    {PAGE_OPTIONS.map((pg) => (
                      <option key={pg} value={pg}>
                        {pg} sets{pg === 100 ? " (standard)" : ""}
                      </option>
                    ))}
                  </select>
                  <StepBtn label="More pages" disabled={Number(pagesPerBook) >= MAX_PAGES} onClick={() => handlePagesStep(50)}>
                    <FiPlus className="w-4 h-4" />
                  </StepBtn>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[100, 150, 200, 250, 300].map((pg) => (
                    <Pill key={pg} active={Number(pagesPerBook) === pg} onClick={() => setPagesPerBook(pg)} className="px-3 py-1.5 text-xs">
                      {pg}
                    </Pill>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* STEP 3 */}
          <Card step={3} icon={FiLayers} title="Plies, paper and printing" hint="Set each copy of the book">
            <div>
              <span className="text-xs font-bold text-slate-700 block mb-2">
                How many copies (plies)?
              </span>
              <div role="radiogroup" aria-label="Ply count" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLY_OPTIONS.map((item) => (
                  <button
                    key={item.ply}
                    type="button"
                    role="radio"
                    aria-checked={plyCount === item.ply}
                    onClick={() => setPlyCount(item.ply)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      plyCount === item.ply
                        ? "bg-orange-600 text-white border-orange-600 shadow-md ring-2 ring-orange-500/20"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-orange-50"
                    }`}
                  >
                    <div className="font-extrabold text-base">{item.label}</div>
                    <div className={`text-[11px] ${plyCount === item.ply ? "text-orange-100" : "text-slate-400"}`}>
                      {item.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {availableSheetSizes.length > 1 && (
              <label className="block p-3 bg-orange-50/60 rounded-xl border border-orange-200">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1.5">
                  <FiGrid className="text-orange-600 w-4 h-4" />
                  Paper sheet size (same for all layers)
                </span>
                <select
                  value={`${layer1SheetSize.width}x${layer1SheetSize.height}`}
                  onChange={(e) => {
                    const [w, h] = e.target.value.split("x").map(Number);
                    handleLayer1SheetSizeChange(w, h);
                  }}
                  className={selectCls}
                >
                  {availableSheetSizes.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                      {s.width === 18 && s.height === 22 ? " (Standard Mini Offset)" : ""}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {plyCount > 1 && (
              <button
                type="button"
                onClick={applyLayer1QualityToAll}
                className="text-xs font-bold text-orange-700 hover:text-orange-900 underline underline-offset-2"
              >
                Use Layer 1 paper quality and GSM for all layers
              </button>
            )}

            <div className="space-y-3">
              {activePliesCfg.map((ply, idx) => {
                const isLayerOne = idx === 0;
                const plyCalc = calculation.plyCalculations?.[idx];
                const matchingSheet = plyCalc?.matchingSheet;
                const selectedInks =
                  Array.isArray(ply.inkColours) && ply.inkColours.length > 0
                    ? ply.inkColours
                    : [ply.inkColour || "Black"];
                const printOn = ply.printRequired !== false;

                return (
                  <div key={idx} className="rounded-xl border border-orange-200 bg-orange-50/30 overflow-hidden">
                    <div className="px-4 py-2.5 bg-orange-100/60 border-b border-orange-200 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <span className={`w-4 h-4 rounded-full border ${colourDot(ply.colour)}`} />
                        Layer {idx + 1}: {ply.colour}
                        <span className="text-xs font-semibold text-slate-500">
                          ({LAYER_NAMES[idx]})
                        </span>
                      </span>
                      {isManagerOrAdmin && plyCalc?.loosePrice ? (
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                          ₹{plyCalc.loosePrice.toFixed(2)} / loose sheet
                        </span>
                      ) : null}
                    </div>

                    <div className="p-4 space-y-4">
                      {/* Manager-only exact sheet picker (shows purchase rates) */}
                      {isManagerOrAdmin && backendSheets.length > 0 && (
                        <label className="block">
                          <span className="text-[11px] font-bold text-slate-600 block mb-1">
                            Pick exact sheet from inventory (manager)
                          </span>
                          <select
                            value={matchingSheet?._id || ""}
                            onChange={(e) => {
                              const found = backendSheets.find((b) => b._id === e.target.value);
                              if (found) {
                                if (isLayerOne) {
                                  handleLayer1SheetSizeChange(found.rawWidthInch, found.rawHeightInch);
                                }
                                handleUpdatePly(idx, "paperType", found.paperType);
                                handleUpdatePly(idx, "gsm", Number(found.gsm));
                                if (!isLayerOne) handleUpdatePly(idx, "colour", found.colour);
                              }
                            }}
                            className={selectCls}
                          >
                            <option value="">-- Choose exact sheet --</option>
                            {getSheetsForLayer(idx)
                              .filter((b) => (isLayerOne ? (b.colour || "").toLowerCase() === "white" : true))
                              .map((b) => (
                                <option key={b._id} value={b._id}>
                                  {b.paperType} • {b.gsm} GSM • {b.colour} ({b.rawWidthInch}"×{b.rawHeightInch}") — Loose ₹
                                  {(b.looseSheetRate ?? b.currentRate?.looseRatePerSheet ?? 0).toFixed(2)} | Ream ₹
                                  {b.reamRate ?? b.currentRate?.reamRate ?? 0}
                                </option>
                              ))}
                          </select>
                        </label>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="block">
                          <span className="text-[11px] font-bold text-slate-600 block mb-1">
                            Paper quality
                          </span>
                          <select
                            value={ply.paperType}
                            onChange={(e) => {
                              const newType = e.target.value;
                              handleUpdatePly(idx, "paperType", newType);
                              const validGsms = getGSMsForLayerAndType(idx, newType);
                              const nextGsm =
                                !validGsms.includes(Number(ply.gsm)) && validGsms.length > 0
                                  ? validGsms[0]
                                  : Number(ply.gsm);
                              if (nextGsm !== Number(ply.gsm)) handleUpdatePly(idx, "gsm", nextGsm);
                              if (!isLayerOne) {
                                const validColours = getColoursForLayerTypeAndGsm(idx, newType, nextGsm);
                                if (validColours.length > 0 && !validColours.includes(ply.colour)) {
                                  handleUpdatePly(idx, "colour", validColours[0]);
                                }
                              }
                            }}
                            className={selectCls}
                          >
                            {getPaperTypesForLayer(idx).map((pt) => (
                              <option key={pt} value={pt}>
                                {pt}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block">
                          <span className="text-[11px] font-bold text-slate-600 block mb-1">
                            GSM (thickness)
                          </span>
                          <select
                            value={ply.gsm}
                            onChange={(e) => {
                              const newGsm = Number(e.target.value);
                              handleUpdatePly(idx, "gsm", newGsm);
                              if (!isLayerOne) {
                                const validColours = getColoursForLayerTypeAndGsm(idx, ply.paperType, newGsm);
                                if (validColours.length > 0 && !validColours.includes(ply.colour)) {
                                  handleUpdatePly(idx, "colour", validColours[0]);
                                }
                              }
                            }}
                            className={selectCls}
                          >
                            {getGSMsForLayerAndType(idx, ply.paperType).map((g) => (
                              <option key={g} value={g}>
                                {g} GSM
                              </option>
                            ))}
                          </select>
                        </label>

                        <div>
                          <span className="text-[11px] font-bold text-slate-600 block mb-1">
                            Paper colour
                          </span>
                          {isLayerOne ? (
                            <div className="h-11 px-3 rounded-xl bg-slate-100 border border-slate-300 text-sm font-bold text-slate-700 flex items-center justify-between">
                              White
                              <span className="text-[11px] font-medium text-slate-500">
                                Always white
                              </span>
                            </div>
                          ) : (
                            <select
                              value={ply.colour}
                              onChange={(e) => handleUpdatePly(idx, "colour", e.target.value)}
                              className={selectCls}
                              aria-label={`Layer ${idx + 1} paper colour`}
                            >
                              {getColoursForLayerTypeAndGsm(idx, ply.paperType, ply.gsm).map((col) => (
                                <option key={col} value={col}>
                                  {col}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>

                      {/* Printing */}
                      <div className="pt-3 border-t border-orange-200/70 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-bold text-slate-800">
                            Print on this layer
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500">
                              {printOn ? "Yes" : "Blank"}
                            </span>
                            <Switch
                              checked={printOn}
                              label={`Print required on layer ${idx + 1}`}
                              onChange={() => handleUpdatePly(idx, "printRequired", !printOn)}
                            />
                          </div>
                        </div>

                        {printOn && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                                Printed sides
                              </span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {[
                                  { v: "single", l: "Front only" },
                                  { v: "both", l: "Both sides" },
                                ].map((o) => (
                                  <Pill
                                    key={o.v}
                                    active={(ply.printSides || "single") === o.v}
                                    onClick={() => handleUpdatePly(idx, "printSides", o.v)}
                                    className="text-xs py-2.5"
                                  >
                                    {o.l}
                                  </Pill>
                                ))}
                              </div>
                            </div>

                            <div>
                              <span className="text-[11px] font-bold text-slate-600 block mb-1">
                                Ink colours (pick one or more)
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {INK_OPTIONS.map((ink) => {
                                  const isSel = selectedInks.includes(ink.name);
                                  return (
                                    <button
                                      key={ink.name}
                                      type="button"
                                      aria-pressed={isSel}
                                      onClick={() => handleTogglePlyInk(idx, ink.name)}
                                      className={`px-3 py-2 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-all ${
                                        isSel
                                          ? "bg-slate-900 text-white border-slate-900"
                                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                      }`}
                                    >
                                      <span className={`w-2.5 h-2.5 rounded-full ${ink.dot} ${isSel ? "ring-1 ring-white/70" : ""}`} />
                                      {ink.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {idx > 0 && (
                              <label className="block sm:col-span-2">
                                <span className="text-[11px] font-bold text-slate-600 block mb-1">
                                  Design on this layer
                                </span>
                                <select
                                  value={ply.masterSource || "layer_1"}
                                  onChange={(e) => handleUpdatePly(idx, "masterSource", e.target.value)}
                                  className={selectCls}
                                >
                                  {Array.from({ length: idx }, (_, prevIdx) => prevIdx)
                                    .filter((prevIdx) => plyConfigs[prevIdx]?.printRequired !== false)
                                    .map((prevIdx) => (
                                      <option key={prevIdx} value={`layer_${prevIdx + 1}`}>
                                        Same design as Layer {prevIdx + 1}
                                      </option>
                                    ))}
                                  <option value="new">
                                    Different design (needs a new plate
                                    {isManagerOrAdmin ? `, +₹${calculation.masterRate}` : ""})
                                  </option>
                                </select>
                              </label>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* STEP 4 */}
          <Card step={4} icon={FiScissors} title="Binding, numbering and punching">
            <div role="radiogroup" aria-label="Binding style" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {resolvedBindingOptions.map((bind) => {
                const isSelected = selectedBinding === bind.id;
                return (
                  <button
                    key={bind.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedBinding(bind.id)}
                    className={`p-3.5 text-left rounded-xl border-2 transition-all ${
                      isSelected
                        ? "bg-orange-50 border-orange-600 ring-2 ring-orange-500/20"
                        : "bg-white border-slate-200 hover:bg-orange-50/40"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <span className="text-sm font-bold text-slate-900">
                        {bind.name}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-orange-600 text-white flex items-center justify-center shrink-0">
                          <FiCheck className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {bind.tag}
                      </span>
                      <span className="text-sm font-extrabold text-orange-700">
                        ₹{bind.rate} / book
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-800">
                    Serial numbering
                    <span className="block text-xs font-semibold text-orange-700">
                      +₹{liveMasterRates.numberingRate} / book
                    </span>
                  </span>
                  <Switch checked={hasNumbering} label="Serial numbering" onChange={() => setHasNumbering(!hasNumbering)} />
                </div>
                {hasNumbering && (
                  <div className="pt-1">
                    <label className="block text-xs text-slate-600 mb-1">
                      Starting number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={startNumber}
                      onFocus={selectAll}
                      onChange={(e) => /^\d{0,9}$/.test(e.target.value) && setStartNumber(e.target.value)}
                      onBlur={() => setStartNumber(String(parseInt(startNumber, 10) || 1))}
                      className="w-full h-11 px-3 text-base bg-white border border-slate-300 rounded-xl font-mono font-black focus:ring-2 focus:ring-orange-500 outline-hidden"
                    />
                    <span className="text-xs text-slate-500 mt-1 block">
                      Will run: <strong className="font-mono">{calculation.numberingRange}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-800">
                    Punching / perforation
                    <span className="block text-xs font-semibold text-orange-700">
                      +₹{liveMasterRates.punchingRate} / book
                    </span>
                  </span>
                  <Switch checked={hasPunching} label="Punching" onChange={() => setHasPunching(!hasPunching)} />
                </div>
                <p className="text-xs text-slate-500 leading-snug">
                  Tear-off line along the margin across all plies.
                </p>
              </div>
            </div>
          </Card>

          {/* STEP 5 */}
          <Card step={5} icon={FiUser} title="Customer and final price" hint="Customer details are optional">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block text-xs font-medium text-slate-600">
                Customer name
                <div className="relative mt-1">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Rakesh Sharma"
                    className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:border-orange-500 outline-hidden"
                  />
                </div>
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Company
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Shop / company name"
                  className="mt-1 w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:border-orange-500 outline-hidden"
                />
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Phone
                <div className="relative mt-1">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    inputMode="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:border-orange-500 outline-hidden"
                  />
                </div>
              </label>
            </div>

            <div className="p-4 rounded-xl bg-orange-50/60 border border-orange-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-extrabold text-slate-900 block">
                    Final price for customer
                  </span>
                  <span className="text-xs text-slate-600">
                    Standard price: <strong className="font-mono">{inr(standardPrice)}</strong>. Type a different amount if you agree a new price.
                  </span>
                </div>
                {priceOverridden && (
                  <button
                    type="button"
                    onClick={() => setManualSellingPrice("")}
                    className="text-xs font-bold text-orange-700 hover:text-orange-900"
                  >
                    Reset to standard
                  </button>
                )}
              </div>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base font-black text-slate-400">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={manualSellingPrice}
                  onFocus={selectAll}
                  onChange={(e) => /^\d{0,9}$/.test(e.target.value) && setManualSellingPrice(e.target.value)}
                  placeholder={String(standardPrice)}
                  aria-label="Final price for customer"
                  className="w-full h-12 pl-8 pr-3 rounded-xl border-2 border-orange-300 bg-white text-lg font-black font-mono text-slate-900 focus:border-orange-600 outline-hidden"
                />
              </div>

              {priceOverridden && priceDiff < 0 && !belowMinimum && (
                <p className="text-sm font-semibold text-orange-800">
                  Discount of {inr(-priceDiff)} ({diffPercent.toFixed(1)}%) from standard price.
                </p>
              )}
              {priceOverridden && priceDiff > 0 && (
                <p className="text-sm font-semibold text-emerald-700">
                  {inr(priceDiff)} above standard price.
                </p>
              )}
              {belowMinimum && (
                <p className="flex items-start gap-1.5 text-sm font-bold text-red-700">
                  <FiAlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  {isManagerOrAdmin || ALLOW_BELOW_MINIMUM_FOR_SALES
                    ? "This price is below the production cost."
                    : "This price is below the approved minimum. Please raise it or ask your manager to approve."}
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* ============================ RIGHT: SUMMARY ============================ */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
          {/* Price card */}
          <section className="bg-white rounded-2xl border border-orange-200 shadow-sm overflow-hidden">
            <div className="p-5 bg-linear-to-br from-orange-600 to-orange-500 text-white">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-100">
                Quotation total
              </span>
              <div className="flex items-end justify-between gap-3 mt-1">
                <h4 className="text-3xl font-black font-mono">
                  {pricingReady ? inr(calculation.grandTotal) : "…"}
                </h4>
                <div className="text-right">
                  <span className="text-xs text-orange-100 block">Per book</span>
                  <span className="text-base font-extrabold font-mono">
                    {pricingReady ? inr(perBook) : "…"}
                  </span>
                </div>
              </div>
              {priceOverridden && (
                <span className="text-xs text-orange-100 block mt-2">
                  Custom price (standard {inr(standardPrice)})
                </span>
              )}
            </div>

            <div className="p-5 space-y-2 text-sm">
              <SummaryRow label="Product" value={productType} />
              <SummaryRow label="Size" value={`${finishedW}" × ${finishedH}"`} />
              <SummaryRow label="Quantity" value={`${calculation.qty} books × ${calculation.pages} sets`} />
              <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Plies</span>
                <span className="font-bold text-slate-900 text-right flex items-center gap-1.5 flex-wrap justify-end">
                  {plyCount} ply
                  {calculation.plyCalculations.map((p, i) => (
                    <span key={i} className={`w-3.5 h-3.5 rounded-full border ${colourDot(p.colour)}`} title={p.colour} />
                  ))}
                </span>
              </div>
              <SummaryRow label="Printing" value={printingSummary} small />
              <SummaryRow label="Binding" value={activeBindingObj.name} small />
              {hasNumbering && <SummaryRow label="Numbering" value={calculation.numberingRange} mono />}
              {hasPunching && <SummaryRow label="Punching" value="Included" />}
            </div>

            <div className="p-5 pt-0 space-y-3">
              {salesBlocked && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-bold flex items-start gap-1.5">
                  <FiAlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  Raise the final price to continue.
                </div>
              )}
              <div className="hidden lg:grid grid-cols-1 gap-2.5">{actionButtons(false)}</div>
              {actionError && (
                <p className="text-xs font-medium text-red-600">{actionError}</p>
              )}
            </div>
          </section>

          {/* Manager / admin only */}
          {isManagerOrAdmin && (
            <section className="bg-white rounded-2xl border border-amber-300 shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMgrDetails((s) => !s)}
                aria-expanded={showMgrDetails}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-2 bg-amber-50 text-left"
              >
                <span className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                  <FiShield className="w-4 h-4 text-amber-600" />
                  Manager view (confidential)
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                      calculation.isLossMaking ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {calculation.profitMarginPercent}% margin
                  </span>
                  <FiChevronDown className={`w-4 h-4 text-amber-700 transition-transform ${showMgrDetails ? "rotate-180" : ""}`} />
                </span>
              </button>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <MiniStat label="Paper cost" value={inr(calculation.totalPaperCost)} />
                  <MiniStat
                    label={`Plates (${calculation.masterCount} × ₹${calculation.masterRate})`}
                    value={inr(calculation.masterCost)}
                    sub={
                      calculation.uniqueInkColoursCount === 1
                        ? "Same ink across plies"
                        : `${calculation.uniqueInkColoursCount} unique inks`
                    }
                  />
                  <MiniStat
                    label={`Runs (${calculation.totalRuns} × ${calculation.slabCount} slab × ₹${calculation.runRate})`}
                    value={inr(calculation.totalOffsetRunCost)}
                  />
                  <MiniStat label="Binding & finishing" value={inr(calculation.totalFinishingCost)} />
                  <MiniStat label="Transportation" value={inr(calculation.transportationCost)} icon={<FiTruck className="w-3 h-3" />} />
                  <MiniStat label="Total vendor cost" value={inr(calculation.totalVendorCost)} strong />
                </div>

                <div className="pt-3 border-t border-amber-200 flex justify-between items-center text-sm">
                  <span className="font-bold text-amber-950">Net company profit</span>
                  <span className={`font-black ${calculation.netProfit >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {inr(calculation.netProfit)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadVendorJobCardPdf}
                  disabled={isGeneratingPdf}
                  className="w-full py-3 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <FiDownload className="w-4 h-4 text-orange-400" />
                  {isGeneratingPdf ? "Creating job card…" : "Download vendor job card PDF"}
                </button>

                {showMgrDetails && (
                  <div className="space-y-4 pt-2">
                    {/* Cutting layout */}
                    <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                      <div className="text-center space-y-1">
                        <div className="text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 flex-wrap">
                          <span>
                            Best cut: {calculation.cuttingSheetDimensions?.width}" × {calculation.cuttingSheetDimensions?.height}"
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                              calculation.selectedLayout === "combination"
                                ? "bg-purple-900/80 text-purple-300 border border-purple-700"
                                : "bg-orange-950 text-orange-400 border border-orange-800"
                            }`}
                          >
                            {calculation.selectedLayout === "combination" ? "Combination" : `${calculation.selectedLayout}`}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          <strong className="text-orange-400">{calculation.bestYield} pcs / sheet</strong> · {calculation.efficiency || 0}% utilisation
                        </div>
                      </div>

                      <div
                        className="relative w-full bg-[#111c33] rounded-lg border-2 border-dashed border-slate-600 overflow-hidden"
                        style={{
                          aspectRatio: `${(calculation.cuttingSheetDimensions?.width || 18) / (calculation.cuttingSheetDimensions?.height || 22)}`,
                          minHeight: "160px",
                          maxHeight: "260px",
                        }}
                      >
                        {(calculation.cards || []).map((card) => (
                          <div
                            key={card.num}
                            className={`absolute border rounded flex flex-col items-center justify-center p-0.5 overflow-hidden ${
                              card.orientation === "vertical"
                                ? "bg-emerald-900/60 border-emerald-500/80 text-emerald-300"
                                : "bg-sky-900/60 border-sky-500/80 text-sky-300"
                            }`}
                            style={{
                              left: `${card.xPct}%`,
                              top: `${card.yPct}%`,
                              width: `${card.wPct}%`,
                              height: `${card.hPct}%`,
                            }}
                          >
                            <span className="text-[10px] font-black font-mono leading-tight">#{card.num}</span>
                            <span className="text-[8px] opacity-85 font-mono leading-none mt-0.5 whitespace-nowrap">{card.dims}</span>
                          </div>
                        ))}
                      </div>

                      {calculation.blocks && calculation.blocks.length > 1 && (
                        <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-slate-300">
                          {calculation.blocks.map((b, i) => (
                            <span key={i}>
                              {b.id}: <strong>{b.count} pcs</strong> ({b.itemW}" × {b.itemH}")
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Sheet counts */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Net sheets / ply</span>
                        <span className="font-bold text-slate-900">{calculation.netRawSheets}</span>
                      </div>
                      <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Wastage (total)</span>
                        <span className="font-bold text-amber-600">+{calculation.wastage}</span>
                      </div>
                      <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-200">
                        <span className="text-[10px] text-slate-500 block">Total sheets</span>
                        <span className="font-bold text-orange-700">{calculation.totalGrossRawSheetsAllPlies}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-600 divide-y divide-orange-100 p-3 bg-orange-50/60 rounded-xl border border-orange-200">
                      {calculation.plyCalculations.map((p, idx) => (
                        <div key={idx} className="flex justify-between py-1">
                          <span className="font-medium text-slate-700">
                            Layer {idx + 1} ({p.colour})
                          </span>
                          <span className="font-bold text-slate-900">
                            {p.netRawSheets} net +{p.wastage} wastage
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Paper purchasing */}
                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between items-center font-bold text-slate-900 border-b border-slate-100 pb-1.5">
                        <span className="flex items-center gap-1.5">
                          <FiTag className="text-orange-600 w-3.5 h-3.5" />
                          Paper purchase (ream & loose)
                        </span>
                        <span className="font-extrabold text-orange-600">{inr(calculation.totalPaperCost)}</span>
                      </div>
                      {calculation.paperPurchasingBreakdown?.map((item, idx) => (
                        <div key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                          <div className="flex justify-between font-bold text-slate-800">
                            <span>{item.label}</span>
                            <span className="font-black">{inr(item.groupCost)}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-600 gap-2">
                            <span className="flex flex-wrap gap-1">
                              {item.fullReams > 0 && (
                                <span className="font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                  {item.fullReams} ream ({item.fullReams * 500}) @ ₹{item.reamRate}
                                </span>
                              )}
                              {item.remainingLooseSheets > 0 && (
                                <span className="font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                  {item.remainingLooseSheets} loose @ ₹{item.loosePrice}
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-slate-400">{item.totalSheets} total</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Mobile / tablet sticky action bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-orange-200 px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="shrink-0">
            <span className="block text-[11px] font-semibold text-slate-500">Total</span>
            <span className="block text-lg font-black text-orange-700 font-mono leading-tight">
              {pricingReady ? inr(calculation.grandTotal) : "…"}
            </span>
          </div>
          <div className="flex-1 grid grid-cols-[1fr_auto] gap-2">{actionButtons(true)}</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Helper views ------------------------------ */

function SummaryRow({ label, value, small, mono }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 border-b border-slate-100 last:border-0">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span
        className={`font-bold text-slate-900 text-right ${small ? "text-xs" : ""} ${mono ? "font-mono" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function MiniStat({ label, value, sub, strong, icon }) {
  return (
    <div>
      <span className="text-slate-500 block leading-snug flex items-center gap-1">
        {icon}
        {label}
      </span>
      <span className={`${strong ? "font-extrabold" : "font-bold"} text-slate-900`}>
        {value}
      </span>
      {sub && <span className="text-[10px] text-slate-500 block">{sub}</span>}
    </div>
  );
}