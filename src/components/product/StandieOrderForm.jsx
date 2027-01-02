import React, { useState, useMemo } from "react";
import {
 FiMaximize2,
 FiSliders,
 FiShoppingBag,
 FiDownload,
 FiCheckCircle,
 FiLayers,
 FiShield,
 FiInfo,
 FiGrid,
 FiTool,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import StandiePreview from "./StandiePreview";
import { generateStandieQuotationPdf } from "@/lib/generateQuotationPdf";

const FLEX_MEDIA_TYPES = [
  {
 id: "star-flex",
 name: "Star Flex - High Gloss Finish",
 defaultRate: 30,
 tag: "High Gloss",
 description:
      "High durability glossy Star Flex with vivid color contrast and rich ink saturation.",
  },
];

export default function StandieOrderForm({ product, onVariantSelect }) {
 const { addToQuote } = useQuote();

  // Core Dimensions (Feet)
 const [standeeHeight, setStandeeHeight] = useState(5);
 const [standeeWidth, setStandeeWidth] = useState(3);
 const [legClearance, setLegClearance] = useState(1);

  // Flex Printing Configurations
 const [selectedMediaId, setSelectedMediaId] = useState("star-flex");
 const [flexRatePerSqFt, setFlexRatePerSqFt] = useState(30);
 const [isDoubleSided, setIsDoubleSided] = useState(true);

  // Iron Rod Frame Specifications
 const [ironRodRatePerFt, setIronRodRatePerFt] = useState(35);

  // Angle legs Rod Base Feet Specifications
 const [angleBaseTotalFt, setAngleBaseTotalFt] = useState(2);
 const [angleRodRatePerFt, setAngleRodRatePerFt] = useState(50);

  // Support Rods Specifications
 const [supportCount, setSupportCount] = useState(4);
 const [supportRatePerPc, setSupportRatePerPc] = useState(80);

  // Quantity & Discount
 const [quantity, setQuantity] = useState(1);
 const [discount, setDiscount] = useState(0);

  // Client Details for Quotation
 const [clientName, setClientName] = useState("");
 const [clientPhone, setClientPhone] = useState("");

 const [addedSuccess, setAddedSuccess] = useState(false);
 const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Safe Dimension Parsing
 const validHeight = Math.max(1, parseFloat(standeeHeight) || 5);
 const validWidth = Math.max(0.5, parseFloat(standeeWidth) || 3);
 const validLeg = Math.max(
 0,
 parseFloat(legClearance) || (legClearance === 0 ? 0 : 1),
  );

  // Calculated Flex Display Size & Total Standee Height (+ Added legs)
 const flexHeight = parseFloat(validHeight.toFixed(2));
 const flexWidth = validWidth;
 const totalStandeeHeight = parseFloat((validHeight + validLeg).toFixed(2));
 const singleSideFlexArea = parseFloat((flexHeight * flexWidth).toFixed(2));
 const sidesMultiplier = isDoubleSided ? 2 : 1;
 const totalFlexPrintArea = parseFloat(
    (singleSideFlexArea * sidesMultiplier).toFixed(2),
  );

  // Safe Rates
 const validFlexRate = Math.max(0, parseFloat(flexRatePerSqFt) || 0);
 const validIronRate = Math.max(0, parseFloat(ironRodRatePerFt) || 0);
 const validAngleRate = Math.max(0, parseFloat(angleRodRatePerFt) || 0);
 const validSupportRate = Math.max(0, parseFloat(supportRatePerPc) || 0);

  // 1. Flex Cost: Area × Rate × Sides (e.g. 5 × 3 = 15 × 30 × 2 = ₹900)
 const singleSideFlexCost = Math.round(singleSideFlexArea * validFlexRate);
 const flexCostTotal = Math.round(singleSideFlexCost * sidesMultiplier);

  // 2. Iron Rod Frame Running Feet: (Total Height + Total Height + Width + Width)
  // 2 Vertical side poles of (Height + Legs) each + Top & Bottom crossbars of Width each
  // E.g. (6 + 6 + 3 + 3) = 18 running ft
 const ironRunningFt = parseFloat(
    (totalStandeeHeight * 2 + validWidth * 2).toFixed(2),
  );
 const ironRodCostTotal = Math.round(ironRunningFt * validIronRate);

  // 3. Angle Rod Base (Legs): default 2 ft × ₹50 = ₹100
 const validAngleFt = Math.max(0, parseFloat(angleBaseTotalFt) || 0);
 const angleRodCostTotal = Math.round(validAngleFt * validAngleRate);

  // 4. Support Rods: default 4 supports × ₹80 = ₹320
 const validSupports = Math.max(0, parseInt(supportCount) || 0);
 const supportCostTotal = Math.round(validSupports * validSupportRate);

  // Per Unit Subtotal
 const unitTotal =
 ironRodCostTotal + angleRodCostTotal + supportCostTotal + flexCostTotal;
 const grossSubtotal = Math.round(unitTotal * quantity);
 const validDiscount = Math.max(
 0,
 Math.min(grossSubtotal, parseFloat(discount) || 0),
  );
 const netAmountPayable = Math.max(0, grossSubtotal - validDiscount);

  // Media object
 const activeMedia =
 FLEX_MEDIA_TYPES.find((m) => m.id === selectedMediaId) ||
 FLEX_MEDIA_TYPES[0];

 const handleMediaChange = (media) => {
 setSelectedMediaId(media.id);
 setFlexRatePerSqFt(media.defaultRate);
  };

  // Add to Quote Cart
 const handleAddToQuote = () => {
 const quoteItem = {
 productId: product?.id || "STD-002",
 code: product?.code || "STD-002",
 name: `Iron Frame Standee (${validWidth}×${validHeight} Ft Flex + ${validLeg} Ft Legs, ${isDoubleSided ? "Double-Sided" : "Single-Sided"})`,
 categoryId: "flex-board",
 subCategory: "STANDIE",
 unitPrice: unitTotal,
 quantity: quantity,
 subtotal: grossSubtotal,
 discount: validDiscount,
 total: netAmountPayable,
 specifications: {
        "Total Standee Height": `${totalStandeeHeight} ft (${validHeight} ft Board + ${validLeg} ft Legs)`,
        "Total Standee Size": `${validWidth} ft (W) × ${totalStandeeHeight} ft (H)`,
        "Flex Display Area": `${flexWidth} ft × ${flexHeight} ft (${singleSideFlexArea} sq.ft. ${isDoubleSided ? "Both Sides × 2" : "Single Side"})`,
        "Ground Leg Clearance": `${validLeg} ft (+ Added at bottom)`,
        "Iron Pipe Frame": `${ironRunningFt} running ft (${totalStandeeHeight}+${totalStandeeHeight}+${validWidth}+${validWidth} ft) @ ₹${validIronRate}/ft (₹${ironRodCostTotal})`,
        "Angle legs": `${validAngleFt} ft @ ₹${validAngleRate}/ft (₹${angleRodCostTotal})`,
        "Support Rods": `${validSupports} supports @ ₹${validSupportRate}/pc (₹${supportCostTotal})`,
        "Flex Printing": `${activeMedia.name} @ ₹${validFlexRate}/sqft (₹${flexCostTotal})`,
      },
    };

 addToQuote(quoteItem);
 setAddedSuccess(true);
 setTimeout(() => setAddedSuccess(false), 3000);
  };

  // Download PDF
 const handleDownloadPdf = async () => {
 setIsGeneratingPdf(true);
 try {
 generateStandieQuotationPdf({
 standeeSize: `${validWidth} × ${totalStandeeHeight} Ft`,
 validWidth,
 validHeight,
 totalStandeeHeight,
 legClearance: validLeg,
 flexHeight,
 flexWidth,
 flexArea: singleSideFlexArea,
 isDoubleSided,
 mediaName: activeMedia.name,
 flexRate: validFlexRate,
 flexCost: flexCostTotal,
 ironRunningFt,
 ironRate: validIronRate,
 ironCost: ironRodCostTotal,
 angleBaseFt: validAngleFt,
 angleRate: validAngleRate,
 angleCost: angleRodCostTotal,
 supportCount: validSupports,
 supportRate: validSupportRate,
 supportCost: supportCostTotal,
 quantity,
 unitTotal,
 grossSubtotal,
 validDiscount,
 totalAmount: netAmountPayable,
 clientInfo: {
 clientName: clientName.trim(),
 phone: clientPhone.trim(),
        },
 productName: "Heavy-Duty MS Iron Frame Standee Display",
      });
    } catch (err) {
 console.error("PDF generation error:", err);
    } finally {
 setIsGeneratingPdf(false);
    }
  };

 return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden space-y-6 p-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-neutral-100 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200  tracking-wide">
 Iron Frame Standee Configurator
            </span>
            <span className="text-xs text-neutral-500 font-mono">
              #{product?.code || "STD-002"}
            </span>
          </div>
          <h2 className="text-lg font-medium text-neutral-900 mt-1">
 Iron Frame Standee &amp; Flex Display Calculator
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
 Heavy-duty MS iron pipe framing with running feet, angle base stand,
 4 corner supports, and 2-sided flex printing.
          </p>
        </div>

        {/* Live Total Rate Badge */}
        <div className="text-right bg-gradient-to-br from-teal-50 to-amber-50 p-4 rounded-xl border border-teal-200 shrink-0">
          <div className="text-xs font-medium  tracking-wider text-teal-700">
 Total Price
          </div>
          <div className="text-2xl font-medium text-neutral-900 leading-tight">
            ₹{netAmountPayable.toLocaleString()}
          </div>
          <div className="text-xs text-neutral-500 font-mono">
            ₹{unitTotal.toLocaleString()} / unit • {quantity}{" "}
            {quantity === 1 ? "unit" : "units"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left Form Controls (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          {/* 1. Standee Size & Clearance Selection */}
          <div className="space-y-4">
            <label className="text-xs font-medium  tracking-wider text-neutral-700 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <FiMaximize2 className="w-3.5 h-3.5 text-teal-700" />
 1. Standee Size &amp; Frame Dimensions
              </span>
              <span className="text-xs text-teal-700 font-medium">
 Flex Area: {singleSideFlexArea} sq.ft. / side
              </span>
            </label>

            {/* Dimensions Input Box */}
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-neutral-600  block mb-1">
 Standee Height (Ft):
                </label>
                <div className="relative">
                  <input
 type="number"
 step="0.1"
 min="2"
 max="15"
 value={standeeHeight}
 onChange={(e) => setStandeeHeight(e.target.value)}
 className="w-full px-4 py-2 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-1.5 text-xs text-neutral-500 font-medium">
 ft
                  </span>
                </div>
                <span className="text-xs text-neutral-500 mt-1 block">
 Flex display height
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-600  block mb-1">
 Standee Width (Ft):
                </label>
                <div className="relative">
                  <input
 type="number"
 step="0.1"
 min="1"
 max="15"
 value={standeeWidth}
 onChange={(e) => setStandeeWidth(e.target.value)}
 className="w-full px-4 py-2 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-1.5 text-xs text-neutral-500 font-medium">
 ft
                  </span>
                </div>
                <span className="text-xs text-neutral-500 mt-1 block">
 Frame width
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-600  block mb-1">
 Stand Rod / Legs (Ft):
                </label>
                <div className="relative">
                  <input
 type="number"
 step="0.1"
 min="0"
 max="6"
 value={legClearance}
 onChange={(e) => setLegClearance(e.target.value)}
 className="w-full px-4 py-2 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-1.5 text-xs text-neutral-500 font-medium">
 ft
                  </span>
                </div>
                <span className="text-xs text-neutral-500 mt-1 block">
 Bottom legs clearance (+ Added)
                </span>
              </div>
            </div>

            {/* Calculated Flex Dimensions Highlight */}
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-amber-500/20 text-amber-700 font-medium">
                  <FiLayers className="w-3.5 h-3.5" />
                </span>
                <span className="text-amber-900 font-medium">
 Mounted Flex Board Size:{" "}
                  <strong className="text-amber-950 font-medium font-mono">
                    {flexHeight} ft (H) × {flexWidth} ft (W) ={" "}
                    {singleSideFlexArea} Sq.Ft.
                  </strong>
                </span>
              </div>
              <span className="text-xs font-mono text-amber-800 bg-white/70 px-2 py-1 rounded border border-amber-300">
 Height ({validHeight}ft) + Legs ({validLeg}ft) = {totalStandeeHeight}ft Total Frame
              </span>
            </div>
          </div>

          {/* 2. Iron Rod Frame Running Feet Calculation */}
          <div className="space-y-4 p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium  tracking-wider text-neutral-800 flex items-center gap-2">
                <FiTool className="w-3.5 h-3.5 text-teal-700" />
 2. MS Iron Rod Frame (Running Feet)
              </label>
              <span className="text-xs font-medium text-teal-700">
                ₹{ironRodCostTotal.toLocaleString()}
              </span>
            </div>

            <div className="text-xs text-neutral-600 bg-white p-4 rounded-xl border border-neutral-200 space-y-1 font-mono">
              <div className="flex justify-between items-center text-neutral-700">
                <span>Running Feet Formula:</span>
                <span className="font-medium text-neutral-900">
                  {totalStandeeHeight} + {totalStandeeHeight} + {validWidth} + {validWidth} ={" "}
                  {ironRunningFt} Running Ft
                </span>
              </div>
              <p className="text-xs text-neutral-500 font-sans">
                (2 Vertical side poles of {totalStandeeHeight}ft each [{validHeight}ft board + {validLeg}ft legs] + Top horizontal
 pipe of {validWidth}ft + Bottom crossbar of {validWidth}ft)
              </p>
            </div>

            {/* Iron Rod Rate Customizer */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-xs font-medium text-neutral-700">
 Iron Rod Price per Running Foot:
              </span>
              <div className="relative w-36">
                <span className="absolute left-2.5 top-1.5 text-xs text-neutral-500 font-medium">
                  ₹
                </span>
                <input
 type="number"
 min="1"
 value={ironRodRatePerFt}
 onChange={(e) => setIronRodRatePerFt(e.target.value)}
 className="w-full pl-6 pr-2 py-1 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                <span className="absolute right-2 top-1.5 text-xs text-neutral-500 font-medium">
                  /ft
                </span>
              </div>
            </div>
            <div className="text-right text-xs text-neutral-500 font-mono">
              {ironRunningFt} ft × ₹{validIronRate} ={" "}
              <strong className="text-neutral-900">₹{ironRodCostTotal}</strong>
            </div>
          </div>

          {/* 3. Angle Rod Stand (Base Legs) & 4. Support Rods */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Angle legs */}
            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium  tracking-wider text-neutral-800">
 3. Angle legs
                </span>
                <span className="text-xs font-medium text-teal-700">
                  ₹{angleRodCostTotal.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-neutral-500 leading-tight">
 2 Welded angle iron legs providing sturdy upright stability.
              </p>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-600">
 Base Feet Span:
                  </span>
                  <div className="relative w-24">
                    <input
 type="number"
 step="0.5"
 min="1"
 value={angleBaseTotalFt}
 onChange={(e) => setAngleBaseTotalFt(e.target.value)}
 className="w-full pr-6 pl-2 py-1 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:outline-none"
                    />
                    <span className="absolute right-2 top-1 text-xs text-neutral-500 font-medium">
 ft
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-600">
 Rate per Foot:
                  </span>
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1 text-xs text-neutral-500 font-medium">
                      ₹
                    </span>
                    <input
 type="number"
 min="1"
 value={angleRodRatePerFt}
 onChange={(e) => setAngleRodRatePerFt(e.target.value)}
 className="w-full pl-4 pr-2 py-1 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="text-right text-xs text-neutral-500 font-mono pt-1 border-t border-neutral-200">
                {validAngleFt} ft × ₹{validAngleRate} ={" "}
                <strong className="text-neutral-900">₹{angleRodCostTotal}</strong>
              </div>
            </div>

            {/* Support Rods */}
            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium  tracking-wider text-neutral-800">
 4. Support Rods (Stays)
                </span>
                <span className="text-xs font-medium text-teal-700">
                  ₹{supportCostTotal.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-neutral-500 leading-tight">
 4 Corner stays (2 on each leg) bracing upright poles to the
 angle feet.
              </p>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-600">
 Support Count:
                  </span>
                  <div className="relative w-24">
                    <input
 type="number"
 min="0"
 value={supportCount}
 onChange={(e) => setSupportCount(e.target.value)}
 className="w-full pr-2 pl-2 py-1 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-600">
 Rate per Piece:
                  </span>
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1 text-xs text-neutral-500 font-medium">
                      ₹
                    </span>
                    <input
 type="number"
 min="0"
 value={supportRatePerPc}
 onChange={(e) => setSupportRatePerPc(e.target.value)}
 className="w-full pl-4 pr-2 py-1 text-xs font-medium bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="text-right text-xs text-neutral-500 font-mono pt-1 border-t border-neutral-200">
                {validSupports} pcs × ₹{validSupportRate} ={" "}
                <strong className="text-neutral-900">₹{supportCostTotal}</strong>
              </div>
            </div>
          </div>

          {/* 5. Flex Media Printing (Double-Sided Both Sides) */}
          <div className="space-y-4 p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium  tracking-wider text-neutral-800 flex items-center gap-2">
                <FiLayers className="w-3.5 h-3.5 text-teal-700" />
 5. Flex Banner Printing (Both Sides)
              </label>
              <span className="text-xs font-medium text-teal-700">
                ₹{flexCostTotal.toLocaleString()}
              </span>
            </div>

            {/* Sides Option Toggle */}
            <div className="grid grid-cols-2 gap-2 bg-white p-1 rounded-xl border border-neutral-200">
              <button
 type="button"
 onClick={() => setIsDoubleSided(true)}
 className={`py-2 px-4 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 ${
 isDoubleSided
                    ? "bg-teal-700 text-white shadow-xs"
 : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                <span>Double-Sided (Front + Back)</span>
                <span className="text-xs opacity-90 font-mono">(× 2)</span>
              </button>

              <button
 type="button"
 onClick={() => setIsDoubleSided(false)}
 className={`py-2 px-4 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 ${
                  !isDoubleSided
                    ? "bg-teal-700 text-white shadow-xs"
 : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                }`}
              >
                <span>Single-Sided (Front Only)</span>
                <span className="text-xs opacity-90 font-mono">(× 1)</span>
              </button>
            </div>

            {/* Star Flex Dedicated Card with Editable Rate */}
            <div className="p-4 rounded-xl border-2 border-teal-500 bg-teal-50/40 ring-2 ring-teal-500/20 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-neutral-900">
 Star Flex - High Gloss Finish
                    </span>
                    <span className="text-xs font-medium px-2 py-1 rounded bg-teal-100 text-teal-800 border border-teal-200">
 High Gloss Flex
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
 High durability glossy Star Flex with vivid color contrast
 and rich ink saturation.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 bg-white px-4 py-2 rounded-xl border border-neutral-200 shadow-xs">
                  <span className="text-xs font-medium text-neutral-700 whitespace-nowrap">
 Star Flex Rate:
                  </span>
                  <div className="relative w-28">
                    <span className="absolute left-2.5 top-1.5 text-xs text-neutral-500 font-medium">
                      ₹
                    </span>
                    <input
 type="number"
 min="1"
 value={flexRatePerSqFt}
 onChange={(e) => setFlexRatePerSqFt(e.target.value)}
 className="w-full pl-6 pr-2 py-1 text-xs font-medium bg-neutral-50 border border-neutral-300 rounded-lg text-neutral-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                    <span className="absolute right-2 top-1.5 text-xs text-neutral-500 font-medium">
                      /sqft
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Flex Calculation Breakdown Display */}
            <div className="text-right text-xs text-neutral-600 font-mono bg-white p-2 rounded-lg border border-neutral-200">
 Flex Size: {flexHeight} × {flexWidth} = {singleSideFlexArea}{" "}
 sq.ft.
              <br />
              {isDoubleSided ? (
                <>
                  = {singleSideFlexArea} sq.ft. × ₹{validFlexRate} = ₹
                  {singleSideFlexCost}
                  <br />= 2 × ₹{singleSideFlexCost} ={" "}
                  <strong className="text-neutral-900">₹{flexCostTotal}</strong>
                </>
              ) : (
                <>
                  = {singleSideFlexArea} sq.ft. × ₹{validFlexRate} ={" "}
                  <strong className="text-neutral-900">₹{flexCostTotal}</strong>
                </>
              )}
            </div>
          </div>

          {/* 6. Quantity & Special Discount */}
          <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium  tracking-wider text-neutral-700 block mb-2">
 Quantity (Standees):
              </label>
              <div className="flex items-center space-x-2">
                <button
 type="button"
 onClick={() => setQuantity((q) => Math.max(1, q - 1))}
 className="w-9 h-9 rounded-lg bg-white border border-neutral-300 font-medium text-neutral-700 hover:bg-neutral-100 flex items-center justify-center text-sm shadow-xs"
                >
 -
                </button>
                <input
 type="number"
 min="1"
 value={quantity}
 onChange={(e) =>
 setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
 className="w-20 text-center py-2 bg-white border border-neutral-300 rounded-lg text-sm font-medium text-neutral-900 shadow-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                <button
 type="button"
 onClick={() => setQuantity((q) => q + 1)}
 className="w-9 h-9 rounded-lg bg-white border border-neutral-300 font-medium text-neutral-700 hover:bg-neutral-100 flex items-center justify-center text-sm shadow-xs"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium  tracking-wider text-neutral-700 block mb-2">
 Special Discount (₹):
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-medium text-neutral-500">
                  ₹
                </span>
                <input
 type="number"
 min="0"
 max={grossSubtotal}
 value={discount}
 onChange={(e) => setDiscount(e.target.value)}
 placeholder="0"
 className="w-full pl-8 pr-2 py-2 bg-white border border-neutral-300 rounded-lg text-sm font-medium text-neutral-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Stage: Visual Interactive Preview & Itemized Bill (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          {/* Visual Interactive Preview */}
          <StandiePreview
 totalHeight={totalStandeeHeight}
 width={validWidth}
 legClearance={validLeg}
 flexHeight={flexHeight}
 flexWidth={flexWidth}
 flexArea={singleSideFlexArea}
 isDoubleSided={isDoubleSided}
 mediaName={activeMedia.name}
 flexRate={validFlexRate}
 ironRunningFt={ironRunningFt}
 ironRate={validIronRate}
 angleBaseFt={validAngleFt}
 angleRate={validAngleRate}
 supportCount={validSupports}
 supportRate={validSupportRate}
 totalPrice={unitTotal}
          />

          {/* Itemized Specification & Pricing Bill */}
          <div className="bg-neutral-50 rounded-2xl border border-neutral-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
              <span className="text-xs font-medium  tracking-wider text-neutral-800">
 Itemized Cost Breakdown
              </span>
              <span className="text-xs font-medium text-neutral-500">
                {quantity} {quantity === 1 ? "Unit" : "Units"}
              </span>
            </div>

            <div className="space-y-2 text-xs text-neutral-600 font-mono">
              {/* Iron Rod Frame */}
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium text-neutral-800 block">
 1. Iron Rod Frame:
                  </span>
                  <span className="text-xs text-neutral-500 font-sans">
                    {totalStandeeHeight}+{totalStandeeHeight}+{validWidth}+{validWidth} ={" "}
                    {ironRunningFt} ft × ₹{validIronRate}
                  </span>
                </div>
                <span className="font-medium text-neutral-900 shrink-0">
                  ₹{(ironRodCostTotal * quantity).toLocaleString()}
                </span>
              </div>

              {/* Angle Rod Base */}
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium text-neutral-800 block">
 2. Angle Rod Base (Legs):
                  </span>
                  <span className="text-xs text-neutral-500 font-sans">
                    {validAngleFt} ft × ₹{validAngleRate}
                  </span>
                </div>
                <span className="font-medium text-neutral-900 shrink-0">
                  ₹{(angleRodCostTotal * quantity).toLocaleString()}
                </span>
              </div>

              {/* Support Rods */}
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium text-neutral-800 block">
 3. Support Rods:
                  </span>
                  <span className="text-xs text-neutral-500 font-sans">
                    {validSupports} pcs × ₹{validSupportRate}
                  </span>
                </div>
                <span className="font-medium text-neutral-900 shrink-0">
                  ₹{(supportCostTotal * quantity).toLocaleString()}
                </span>
              </div>

              {/* Flex Printing */}
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium text-neutral-800 block">
 4. Flex Printing with Fitting (
                    {isDoubleSided ? "Both Sides" : "Single Side"}):
                  </span>
                  <span className="text-xs text-neutral-500 font-sans">
                    {isDoubleSided
                      ? `2 × (${singleSideFlexArea} sqft × ₹${validFlexRate})`
 : `${singleSideFlexArea} sqft × ₹${validFlexRate}`}
                  </span>
                </div>
                <span className="font-medium text-neutral-900 shrink-0">
                  ₹{(flexCostTotal * quantity).toLocaleString()}
                </span>
              </div>

              {/* Formula Verification Note */}
              <div className="pt-2 border-t border-neutral-200 text-xs text-neutral-500">
 Formula: {ironRodCostTotal} + {angleRodCostTotal} +{" "}
                {supportCostTotal} + {flexCostTotal} ={" "}
                <strong className="text-neutral-800">
                  ₹{unitTotal.toLocaleString()} / unit
                </strong>
              </div>

              {validDiscount > 0 && (
                <div className="flex justify-between items-center text-teal-700 font-medium pt-1 border-t border-neutral-200 font-sans">
                  <span>Special Discount:</span>
                  <span>- ₹{validDiscount.toLocaleString()}</span>
                </div>
              )}
            </div>

            {/* Total Payable Box */}
            <div className="pt-2 border-t border-neutral-300 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium  tracking-wider text-neutral-500 block">
 Net Amount Payable
                </span>
                <span className="text-2xl font-medium text-neutral-900">
                  ₹{netAmountPayable.toLocaleString()}
                </span>
              </div>
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
 Complete Fabricated Unit
              </span>
            </div>

            {/* Client Info (For Instant PDF Quotation) */}
            <div className="pt-2 border-t border-neutral-200 space-y-2">
              <span className="text-xs font-medium  tracking-wider text-neutral-600 block">
 Customer Information (For Official Quotation):
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
 type="text"
 placeholder="Client / Company Name"
 value={clientName}
 onChange={(e) => setClientName(e.target.value)}
 className="px-2 py-2 text-xs bg-white border border-neutral-300 rounded-lg focus:ring-1 focus:ring-teal-500 focus:outline-none"
                />
                <input
 type="tel"
 placeholder="Phone Number"
 value={clientPhone}
 onChange={(e) => setClientPhone(e.target.value)}
 className="px-2 py-2 text-xs bg-white border border-neutral-300 rounded-lg focus:ring-1 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              <button
 type="button"
 onClick={handleAddToQuote}
 className={`w-full py-2 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-sm ${
 addedSuccess
                    ? "bg-emerald-600 text-white"
 : "bg-teal-700 hover:bg-teal-800 text-white"
                }`}
              >
                {addedSuccess ? (
                  <>
                    <FiCheckCircle className="w-4 h-4" />
 Added to Quote Cart!
                  </>
                ) : (
                  <>
                    <FiShoppingBag className="w-4 h-4" />
 Add Standee to Quote (₹{netAmountPayable.toLocaleString()})
                  </>
                )}
              </button>

              <button
 type="button"
 onClick={handleDownloadPdf}
 disabled={isGeneratingPdf}
 className="w-full py-2 px-4 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-white flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <FiDownload className="w-4 h-4 text-teal-400" />
                {isGeneratingPdf
                  ? "Generating PDF..."
 : "Download Official Quotation PDF"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
