import React, { useState, useEffect, useMemo } from "react";
import {
 FiPackage,
 FiLayers,
 FiCheck,
 FiTag,
 FiDownload,
 FiUser,
 FiPhone,
 FiCheckCircle,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { calculateProductPrice } from "@/lib/priceCalculator";
import { generateGeneralProductQuotationPdf } from "@/lib/generateQuotationPdf";
import FlexBoardOrderForm from "./FlexBoardOrderForm";
import StandieOrderForm from "./StandieOrderForm";
import RollUpStandieOrderForm from "./RollUpStandieOrderForm";
import StandieHutOrderForm from "./StandieHutOrderForm";
import StickerCalculator from "./StickerCalculator";

export default function ProductOrderForm({
 product,
 customBasePrice,
 onVariantSelect,
}) {
 if (
 product?.isRollUpStandie ||
 product?.slug?.includes("rollup") ||
    (product?.id === "STD-001" && !product?.isIronStandie)
  ) {
 return (
      <RollUpStandieOrderForm
 product={product}
 onVariantSelect={onVariantSelect}
      />
    );
  }

 if (
 product?.isHutStandie ||
 product?.id === "STD-003" ||
 product?.slug?.includes("hut") ||
 product?.name?.toLowerCase().includes("hut")
  ) {
 return (
      <StandieHutOrderForm
 product={product}
 onVariantSelect={onVariantSelect}
      />
    );
  }

 if (
 product?.id === "STD-002" ||
 product?.isStandie ||
 product?.subCategory?.toUpperCase().includes("STANDIE") ||
 product?.slug?.includes("standie")
  ) {
 return (
      <StandieOrderForm product={product} onVariantSelect={onVariantSelect} />
    );
  }
 if (product?.isFlexBoard || product?.categoryId === "flex-board") {
 return (
      <FlexBoardOrderForm product={product} onVariantSelect={onVariantSelect} />
    );
  }
 if (product?.categoryId === "stickers-labels" || product?.isSticker) {
 return <StickerCalculator product={product} />;
  }
 const { addToQuote, clientInfo, updateClientInfo } = useQuote();

 const [selectedVariant, setSelectedVariant] = useState("");
 const [discount, setDiscount] = useState(0);
 const [discountMode, setDiscountMode] = useState("amount"); // 'amount' | 'percent'
 const [clientName, setClientName] = useState(clientInfo?.clientName || "");
 const [clientPhone, setClientPhone] = useState(clientInfo?.phone || "");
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

 const activeVariantDetails =
 product?.variantDetails &&
 selectedVariant &&
 product.variantDetails[selectedVariant]
      ? product.variantDetails[selectedVariant]
 : null;

 const currentProduct = activeVariantDetails
    ? {
        ...product,
        ...activeVariantDetails,
 basePrice:
 activeVariantDetails.basePrice !== undefined
            ? activeVariantDetails.basePrice
 : product.basePrice,
 quantityPricingTiers:
 activeVariantDetails.quantityPricingTiers &&
 activeVariantDetails.quantityPricingTiers.length > 0
            ? activeVariantDetails.quantityPricingTiers
 : product.quantityPricingTiers,
 quantityType:
 activeVariantDetails.quantityType ||
 product.quantityType ||
          "incremental",
 fixedQuantities:
 activeVariantDetails.fixedQuantities &&
 activeVariantDetails.fixedQuantities.length > 0
            ? activeVariantDetails.fixedQuantities
 : product.fixedQuantities || [],
 minQuantity: activeVariantDetails.minQuantity || product.minQuantity,
 quantityStep: activeVariantDetails.quantityStep || product.quantityStep,
 options: activeVariantDetails.options || product.options,
 combinationPrices:
 activeVariantDetails.combinationPrices ||
 product.combinationPrices ||
 [],
      }
 : product;

 const isSelectQty =
 currentProduct.quantityType === "select" &&
 Array.isArray(currentProduct.fixedQuantities) &&
 currentProduct.fixedQuantities.length > 0;

 const minQty = currentProduct.minQuantity || 500;
 const [quantity, setQuantity] = useState(isSelectQty ? "" : minQty);
 const [selectedOptions, setSelectedOptions] = useState({});
 const [addedSuccess, setAddedSuccess] = useState(false);

 const productOptions = (currentProduct?.options || []).filter(Boolean);

 useEffect(() => {
 if (product) {
 const hasMultipleVariants = Boolean(
 product.variantCombinations && product.variantCombinations.length > 1,
      );
 if (!selectedVariant) {
 if (!hasMultipleVariants && product.variantCombinations?.[0]) {
 setSelectedVariant(product.variantCombinations[0]);
        } else if (!hasMultipleVariants) {
 setSelectedVariant(product.name || "");
        }
      }
    }
  }, [product]);

 useEffect(() => {
 if (currentProduct) {
 if (isSelectQty) {
 setQuantity((prev) => {
 const exists = currentProduct.fixedQuantities.some(
            (fq) => Number(fq.qty) === Number(prev),
          );
 return exists ? prev : "";
        });
      } else {
 setQuantity(currentProduct.minQuantity || 500);
      }

 const initialOptions = {};
      (currentProduct.options || []).filter(Boolean).forEach((group) => {
 const key = group.name || group.id;
 initialOptions[key] = group.values?.[0]?.label || "";
      });
 setSelectedOptions(initialOptions);
    }
  }, [selectedVariant, product]);

 const handleOptionChange = (optionKey, value) => {
 setSelectedOptions((prev) => ({
      ...prev,
 [optionKey]: value,
    }));
  };

  // Form is valid if variant selected, quantity selected & all required product options have values
 const isQuantityValid = isSelectQty
    ? Boolean(quantity && Number(quantity) > 0)
 : Boolean(quantity && Number(quantity) >= minQty);

 const isFormValid = Boolean(
 selectedVariant &&
 isQuantityValid &&
 productOptions.every((group) => {
 const key = group.name || group.id;
 return group.required === false || Boolean(selectedOptions[key]);
    }),
  );

 const calculation = calculateProductPrice({
 product: currentProduct,
 selectedOptions,
 quantity,
 customBasePrice,
 gstRate: 0,
  });

 const applicableCost = isFormValid ? calculation?.totalAmount || 0 : 0;

  // Calculate last price for the current quantity & variant to reveal strictly on hover
 const currentLastPrice = useMemo(() => {
 if (!isFormValid) return null;
 const numQty = Number(quantity);
 if (!numQty || numQty <= 0) return null;

 if (
 calculation?.finalLastPrice !== undefined &&
 calculation?.finalLastPrice !== null &&
 calculation?.finalLastPrice > 0
    ) {
 return Math.round(calculation.finalLastPrice);
    }

 if (calculation?.combinationLastPrice > 0) {
 return Math.round(calculation.combinationLastPrice);
    }

 if (calculation?.optionsLastPriceTotal > 0) {
 return Math.round(calculation.optionsLastPriceTotal);
    }

 let baseLastPrice = 0;
 let hasBaseLastPrice = false;

 if (isSelectQty) {
 const matched = currentProduct.fixedQuantities?.find(
        (fq) => Number(fq.qty) === numQty,
      );
 if (
 matched &&
 matched.lastPrice !== undefined &&
 matched.lastPrice !== null &&
 matched.lastPrice !== "" &&
        !isNaN(Number(matched.lastPrice)) &&
 Number(matched.lastPrice) > 0
      ) {
 baseLastPrice = Number(matched.lastPrice);
 hasBaseLastPrice = true;
      } else if (
 currentProduct.fixedQuantities &&
 currentProduct.fixedQuantities.length > 0
      ) {
 const sorted = [...currentProduct.fixedQuantities].sort(
          (a, b) => Number(a.qty) - Number(b.qty),
        );
 const exactOrBelow = [...sorted]
          .reverse()
          .find((fq) => numQty >= Number(fq.qty));
 if (
 exactOrBelow &&
 exactOrBelow.lastPrice !== undefined &&
 exactOrBelow.lastPrice !== "" &&
          !isNaN(Number(exactOrBelow.lastPrice)) &&
 Number(exactOrBelow.lastPrice) > 0
        ) {
 baseLastPrice =
            (Number(exactOrBelow.lastPrice) / Number(exactOrBelow.qty)) *
 numQty;
 hasBaseLastPrice = true;
        } else if (
 sorted[0] &&
 sorted[0].lastPrice !== undefined &&
 sorted[0].lastPrice !== "" &&
          !isNaN(Number(sorted[0].lastPrice)) &&
 Number(sorted[0].lastPrice) > 0
        ) {
 baseLastPrice =
            (Number(sorted[0].lastPrice) / Number(sorted[0].qty)) * numQty;
 hasBaseLastPrice = true;
        }
      }
    } else if (
 currentProduct.quantityPricingTiers &&
 currentProduct.quantityPricingTiers.length > 0
    ) {
 const effQty = Math.max(numQty, currentProduct.minQuantity || 1);
 const sortedTiers = [...currentProduct.quantityPricingTiers].sort(
        (a, b) => b.minQty - a.minQty,
      );
 const applicableTier = sortedTiers.find((t) => effQty >= t.minQty);
 if (
 applicableTier &&
 applicableTier.lastPrice !== undefined &&
 applicableTier.lastPrice !== null &&
 applicableTier.lastPrice !== "" &&
        !isNaN(Number(applicableTier.lastPrice)) &&
 Number(applicableTier.lastPrice) > 0
      ) {
 baseLastPrice = Number(applicableTier.lastPrice) * effQty;
 hasBaseLastPrice = true;
      }
    }

 if (hasBaseLastPrice) {
 return Math.round(baseLastPrice);
    }

 return null;
  }, [
 isFormValid,
 quantity,
 isSelectQty,
 currentProduct,
 calculation?.optionsTotal,
 calculation?.optionsLastPriceTotal,
 calculation?.combinationLastPrice,
 calculation?.finalLastPrice,
 calculation?.baseUnitPrice,
  ]);

  // Specific discount calculation as per price
 const numDiscount = Math.max(0, parseFloat(discount) || 0);
 const calculatedDiscount =
 discountMode === "percent"
      ? Math.round((applicableCost * Math.min(100, numDiscount)) / 100)
 : numDiscount;
 const validDiscount = Math.min(applicableCost, calculatedDiscount);
 const amountPayable = Math.max(0, applicableCost - validDiscount);
 const discountPct =
 applicableCost > 0 ? Math.round((validDiscount / applicableCost) * 100) : 0;

 const handleAddOrder = (e) => {
 e.preventDefault();
 if (!isFormValid) return;

 if (clientName || clientPhone) {
 updateClientInfo({ clientName, phone: clientPhone });
    }

 const orderCalculation = {
      ...calculation,
 subtotal: applicableCost,
 discount: validDiscount,
 totalAmount: amountPayable,
    };

 addToQuote(currentProduct, selectedOptions, quantity, orderCalculation);
 setAddedSuccess(true);
 setTimeout(() => setAddedSuccess(false), 2500);
  };

 const handleDownloadPdf = () => {
 if (!isFormValid) return;
 setIsGeneratingPdf(true);
 try {
 if (clientName || clientPhone) {
 updateClientInfo({ clientName, phone: clientPhone });
      }

 generateGeneralProductQuotationPdf({
 productName: currentProduct.name,
 productCode: currentProduct.code,
 selectedVariant,
 selectedOptions,
 quantity,
 unitName: currentProduct.unitName || "Pieces",
 applicableCost,
 validDiscount,
 totalAmount: amountPayable,
 clientInfo: {
 clientName:
 clientName.trim() || clientInfo?.clientName || "Walk-in Client",
 phone: clientPhone.trim() || clientInfo?.phone || "",
        },
 specifications: currentProduct.specifications,
      });

 setPdfSuccess(true);
 setTimeout(() => setPdfSuccess(false), 3000);
    } catch (err) {
 console.error("PDF quotation generation failed:", err);
    } finally {
 setIsGeneratingPdf(false);
    }
  };

 const variantsList = product.variantCombinations?.length ? product.variantCombinations : [product.name];

 const formatLabel = (str) => {
 if (!str) return "";
 return str
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

 return (
    <form onSubmit={handleAddOrder} id="product-options" className="scroll-mt-20 space-y-4 text-neutral-800">
      {/* 1. SELECT PRODUCT DROPDOWN */}
      <div className="space-y-2 bg-white border border-neutral-200 p-4">
        <label htmlFor="product-variant" className="block text-lg font-semibold text-neutral-900">
 Product variant
        </label>
        <select
 id="product-variant"
 value={selectedVariant}
 onChange={(e) => {
 const val = e.target.value;
 setSelectedVariant(val);
 if (onVariantSelect) onVariantSelect(val);
          }}
 className="w-full px-3 min-h-11 py-2 text-sm bg-white border border-neutral-300 text-neutral-900 font-medium focus:ring-2 focus:ring-teal-600 focus:outline-none cursor-pointer"
        >
          <option value="">Choose a product</option>
          {variantsList.map((v, idx) => (
            <option key={idx} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* 2. MAIN FORM CONTAINER TABLE (OPENS ACCORDING TO SELECTED PRODUCT) */}
      {!selectedVariant ? (
        <div className="bg-white rounded-lg border border-dashed border-neutral-300 p-6 text-center text-xs text-neutral-500 font-medium space-y-1">
          <p className="font-medium text-neutral-700">No Product Selected</p>
          <p>
 Please select a product from the dropdown above to view options and
 order details.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 divide-y divide-neutral-200">
          {/* SELECT DETAIL Header */}
          <div className="px-4 py-3 text-lg font-semibold text-neutral-900">
 Print options
          </div>

          {/* Quantity Row */}
          <div className="p-4 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <div className="flex items-center space-x-2 font-medium text-teal-950">
              <FiTag className="w-4 h-4 text-teal-700 shrink-0" />
              <span>Quantity</span>
            </div>

            {isSelectQty ? (
              <div className="w-full sm:w-72">
                <select
 aria-label="Order quantity"
 value={quantity}
 onChange={(e) =>
 setQuantity(e.target.value ? Number(e.target.value) : "")
                  }
 className="w-full px-3 min-h-11 py-2 text-sm bg-white border border-neutral-300 text-neutral-900 font-medium focus:ring-2 focus:ring-teal-600 focus:outline-none cursor-pointer"
                >
                  <option value="">--Select--</option>
                  {currentProduct.fixedQuantities.map((item, idx) => (
                    <option key={idx} value={item.qty}>
                      {item.qty}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="flex shrink-0 items-center border border-neutral-300 rounded-lg overflow-hidden bg-white shadow-2xs">
                  <button
 type="button"
 onClick={() =>
 setQuantity(
 Math.max(
 minQty,
 quantity - (currentProduct.quantityStep || 100),
                        ),
                      )
                    }
 className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-medium text-sm border-r border-neutral-300 select-none active:bg-neutral-300 transition-colors"
 aria-label="Decrease Quantity"
                  >
 -
                  </button>
                  <input
 type="number"
 aria-label="Order quantity"
 min={minQty}
 step={currentProduct.quantityStep || 100}
 value={quantity}
 onChange={(e) =>
 setQuantity(
 Math.max(
 minQty,
 parseInt(e.target.value, 10) || minQty,
                        ),
                      )
                    }
 className="w-20 px-2 py-2 text-center font-medium text-neutral-900 bg-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
 type="button"
 onClick={() =>
 setQuantity(
 quantity + (currentProduct.quantityStep || 100),
                      )
                    }
 className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-medium text-sm border-l border-neutral-300 select-none active:bg-neutral-300 transition-colors"
 aria-label="Increase Quantity"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs font-medium text-teal-700">
                  (Min Qty. : {minQty})
                </span>
              </div>
            )}
          </div>

          {/* Dynamic Product Options Row (ONLY shown if present in product.options) */}
          {productOptions.map((group) => {
 const key = group.name || group.id;
 const currentVal = selectedOptions[key] || "";
 return (
              <div
 key={key}
 className="p-4 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center space-x-2 font-medium text-teal-950">
                  <FiLayers className="w-4 h-4 text-teal-700 flex-shrink-0" />
                  <span>{group.name || group.id}</span>
                </div>
                <select
 aria-label={group.name || group.id}
 value={currentVal}
 onChange={(e) => handleOptionChange(key, e.target.value)}
 className="w-full sm:w-72 px-3 min-h-11 py-2 text-sm bg-white border border-neutral-300 text-neutral-800 focus:ring-2 focus:ring-teal-600 focus:outline-none font-medium cursor-pointer"
                >
                  {(group.required === false || !currentVal) && (
                    <option value="">--Select--</option>
                  )}
                  {(group.values || []).map((v, idx) => (
                    <option key={idx} value={v.label}>
                      {formatLabel(v.label)}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}

          {/* CONGRATULATIONS FREE DELIVERY BANNER */}
          <div className="px-4 py-2 bg-neutral-50 font-medium text-xs text-center text-neutral-900  tracking-wide">
 This order qualifies for free delivery.
          </div>

          {/* SPECIFIC DISCOUNT AS PER PRICE */}
          <div className="p-4 sm:px-4 bg-teal-50/40 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-medium text-neutral-900 text-xs flex items-center gap-2">
                  <FiTag className="w-3.5 h-3.5 text-teal-700" />
 Discount
                </span>
                <span className="text-xs text-neutral-500">
 Enter an amount (₹) or percentage (%).
                </span>
              </div>

              {/* Mode Toggle: ₹ / % */}
              <div className="flex items-center bg-white border border-neutral-300 rounded-lg p-1 shadow-2xs self-start sm:self-auto">
                <button
 type="button"
 onClick={() => setDiscountMode("amount")}
 className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${
 discountMode === "amount"
                      ? "bg-teal-700 text-white shadow-xs"
 : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  ₹ Rupees
                </button>
                <button
 type="button"
 onClick={() => setDiscountMode("percent")}
 className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${
 discountMode === "percent"
                      ? "bg-teal-700 text-white shadow-xs"
 : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  % Percent
                </button>
              </div>
            </div>

            {/* Discount Input & Steppers */}
            <div className="flex items-center justify-end gap-2 pt-1 border-t border-teal-100">
              <div className="flex items-center space-x-2">
                <div className="flex items-center border border-neutral-300 rounded-lg overflow-hidden bg-white shadow-2xs">
                  <button
 type="button"
 onClick={() =>
 setDiscount((prev) =>
 Math.max(
 0,
                          (Number(prev) || 0) -
                            (discountMode === "percent" ? 5 : 50),
                        ),
                      )
                    }
 className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-medium text-xs border-r border-neutral-300 select-none active:bg-neutral-300"
 aria-label="Decrease discount"
                  >
 -
                  </button>
                  <div className="relative flex items-center">
                    <span className="absolute left-2 text-xs font-medium text-neutral-500">
                      {discountMode === "percent" ? "%" : "₹"}
                    </span>
                    <input
 type="number"
 min="0"
 max={discountMode === "percent" ? 100 : applicableCost}
 step={discountMode === "percent" ? 1 : 50}
 value={discount}
 onChange={(e) => setDiscount(e.target.value)}
 placeholder="0"
 className="w-20 pl-4 pr-1 py-1 text-xs text-center font-medium text-neutral-900 bg-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <button
 type="button"
 onClick={() =>
 setDiscount((prev) =>
 Math.min(
 discountMode === "percent" ? 100 : applicableCost,
                          (Number(prev) || 0) +
                            (discountMode === "percent" ? 5 : 50),
                        ),
                      )
                    }
 className="px-2 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-medium text-xs border-l border-neutral-300 select-none active:bg-neutral-300"
 aria-label="Increase discount"
                  >
                    +
                  </button>
                </div>
                {validDiscount > 0 && (
                  <button
 type="button"
 onClick={() => setDiscount(0)}
 className="px-2 py-1 text-xs font-medium text-rose-600 hover:text-rose-800 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
 title="Clear discount"
                  >
 Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* PRICE BREAKDOWN TABLE */}
          <div className="divide-y divide-neutral-200 text-sm">
            <div className="p-4 sm:px-4 flex justify-between items-center group relative hover:bg-amber-50/25 transition-colors cursor-default select-none">
              <div className="flex items-center gap-2">
                <span className="font-medium text-neutral-700">
 Price before discount
                </span>
              </div>
              <div className="flex items-center gap-2 relative">
                <span className="font-medium text-neutral-900">
 {isFormValid ? "Rs. " + applicableCost.toLocaleString() : "Pending"}
                </span>
                {currentLastPrice !== null && currentLastPrice > 0 && (
                  <div className="absolute right-0 bottom-full mb-2 z-30 px-2 py-1 rounded-lg bg-neutral-900 text-white text-xs font-medium shadow-xs border border-neutral-700 whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 pointer-events-none">
 Last Price: Rs. {currentLastPrice.toLocaleString()}/-
                  </div>
                )}
              </div>
            </div>

            {validDiscount > 0 && (
              <div className="p-4 sm:px-4 flex justify-between items-center bg-teal-50/30 text-teal-700">
                <span className="font-medium flex items-center gap-2">
                  <FiTag className="w-3.5 h-3.5 text-teal-700" />
 Special Discount ({discountPct}% Off)
                </span>
                <span className="font-medium text-teal-700">
 - Rs. {validDiscount.toLocaleString()}/-
                </span>
              </div>
            )}

            <div className="p-4 flex flex-wrap gap-2 justify-between items-center bg-[#edf4f1] group relative">
              <div>
                <span className="font-medium text-neutral-900 block">
 Amount payable
                </span>
                {validDiscount > 0 && (
                  <span className="text-xs text-emerald-700 font-medium block">
 You save Rs. {validDiscount.toLocaleString()}/-
                  </span>
                )}
              </div>
              <div className="relative">
                <span role="status" className="font-semibold text-[#255d50] text-2xl tabular-nums">
                  {isFormValid ? "Rs. " + amountPayable.toLocaleString() : <span className="text-sm">Select quantity and required options</span>}
                </span>
                {currentLastPrice !== null && currentLastPrice > 0 && (
                  <div className="absolute right-0 bottom-full mb-2 z-30 px-2 py-1 rounded-lg bg-neutral-900 text-white text-xs font-medium shadow-xs border border-neutral-700 whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 pointer-events-none">
 Last Price: Rs. {currentLastPrice.toLocaleString()}/-
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CLIENT INFORMATION FOR OFFICIAL QUOTATION */}
          <div className="p-4 sm:px-4 bg-neutral-50/80 border-t border-neutral-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium  tracking-wider text-neutral-700 flex items-center gap-2">
                <FiUser className="w-3.5 h-3.5 text-teal-700" />
 Client details for PDF
              </span>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="relative">
                <FiUser className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
 type="text"
 aria-label="Client or company name"
 placeholder="Client or company name"
 value={clientName}
 onChange={(e) => setClientName(e.target.value)}
 className="w-full pl-8 pr-2 min-h-11 py-2 text-sm bg-white border border-neutral-300 font-medium text-neutral-900 placeholder:text-neutral-500 focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>

              <div className="relative">
                <FiPhone className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
 type="tel"
 aria-label="Client phone number"
 placeholder="Client phone number"
 value={clientPhone}
 onChange={(e) => setClientPhone(e.target.value)}
 className="w-full pl-8 pr-2 min-h-11 py-2 text-sm bg-white border border-neutral-300 font-medium text-neutral-900 placeholder:text-neutral-500 focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTION BUTTONS: DOWNLOAD QUOTATION & ADD ORDER */}
      <div className="space-y-2 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. DOWNLOAD QUOTATION PDF BUTTON */}
          <button
 type="button"
 onClick={handleDownloadPdf}
 disabled={!isFormValid || isGeneratingPdf}
 className={`w-full py-3 px-4 min-h-12 font-semibold text-sm transition-colors flex items-center justify-center space-x-2 border cursor-pointer ${
              !isFormValid
                ? "bg-neutral-100 text-neutral-500 border-neutral-200 cursor-not-allowed"
 : pdfSuccess
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
 : "bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800 active:scale-[0.99]"
            }`}
          >
            {pdfSuccess ? (
              <>
                <FiCheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="font-medium text-emerald-800">
 Quotation Downloaded!
                </span>
              </>
            ) : isGeneratingPdf ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <FiDownload className="w-4 h-4 text-teal-400" />
                <span>Download quote PDF</span>
              </>
            )}
          </button>

          {/* 2. SUBMIT / ADD ORDER BUTTON */}
          <button
 type="submit"
 disabled={!isFormValid}
 className={`w-full py-3 px-4 min-h-12 font-semibold text-sm transition-colors flex items-center justify-center space-x-2 cursor-pointer ${
              !isFormValid
                ? "bg-neutral-300 text-neutral-500 cursor-not-allowed"
 : addedSuccess
                  ? "bg-emerald-600 text-white"
 : "bg-[#255d50] text-white hover:bg-[#183f35] active:scale-[0.99]"
            }`}
          >
            {addedSuccess ? (
              <>
                <FiCheck className="w-5 h-5" />
                <span>Added to My Quote</span>
              </>
            ) : isSelectQty && !quantity ? (
              <span>Select Quantity to Continue</span>
            ) : (
              <>
                <FiPackage className="w-4 h-4" />
                <span>Add to My Quote</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-center text-neutral-500">
 The PDF includes print options, discount and client details.
        </p>
      </div>
    </form>
  );
}
