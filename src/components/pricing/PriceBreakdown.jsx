import React, { useState } from "react";
import { FiCheck, FiPlusCircle, FiFileText, FiLock, FiInfo } from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";

export default function PriceBreakdown({
 product,
 calculation,
 selectedOptions,
 quantity,
 isConfigComplete = true
}) {
 const { addToQuote } = useQuote();
 const [addedSuccess, setAddedSuccess] = useState(false);

 if (!calculation) return null;

 const handleAdd = () => {
 if (!isConfigComplete) return;
 addToQuote(product, selectedOptions, quantity, calculation);
 setAddedSuccess(true);
 setTimeout(() => setAddedSuccess(false), 2500);
  };

 return (
    <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-xs sticky top-20 space-y-4">
      <div className="border-b border-neutral-100 pb-2 flex justify-between items-center">
        <h3 className="text-xs font-medium text-neutral-900  tracking-wider flex items-center gap-2">
          <FiFileText className="w-4 h-4 text-teal-700" />
 Price Summary
        </h3>
        {isConfigComplete ? (
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
 Price Ready
          </span>
        ) : (
          <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-1 rounded flex items-center gap-1">
            <FiLock className="w-3 h-3" />
 Select Product First
          </span>
        )}
      </div>

      {!isConfigComplete ? (
        /* Placeholder view when configuration is incomplete */
        <div className="py-6 px-4 bg-neutral-50 border border-dashed border-neutral-300 rounded-lg text-center space-y-2">
          <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
            <FiInfo className="w-5 h-5" />
          </div>
          <div className="text-xs font-medium text-neutral-800">
 Select Product Variant & Configure Options
          </div>
          <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
 Please choose a product from the dropdown and configure all required options above to calculate exact pricing.
          </p>
        </div>
      ) : (
        /* Itemized Calculation List & Final Total Box */
        <>
          <div className="space-y-2 text-xs text-neutral-600">
            <div className="flex justify-between items-center">
              <span>Base Price ({calculation.quantity} {product.unitName || "Units"})</span>
              <span className="font-medium text-neutral-800">
                ₹{calculation.baseUnitPrice.toLocaleString()}
              </span>
            </div>

            {calculation.optionDetails && calculation.optionDetails.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-neutral-100">
                <div className="text-xs  font-medium text-neutral-500">Selected Add-ons</div>
                {calculation.optionDetails.map((opt, idx) => (
                  <div key={idx} className="flex justify-between items-center pl-2 text-xs">
                    <span className="text-neutral-500 truncate max-w-[170px]">
                      + {opt.optionName} ({opt.valueLabel})
                    </span>
                    <span className="font-medium text-teal-700">
                      +₹{opt.adjustment.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="p-4 bg-neutral-900 text-white rounded-lg flex flex-col justify-between space-y-1 shadow-sm">
            <div className="flex justify-between items-baseline">
              <span className="text-xs  font-medium text-neutral-300 tracking-wider">
 Total Payable
              </span>
              <span className="text-lg font-medium text-teal-400">
                ₹{calculation.totalAmount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs text-neutral-500 pt-1 border-t border-neutral-800">
              <span>Effective Rate:</span>
              <span className="font-medium text-neutral-200">
                ₹{calculation.perUnitFinal.toFixed(2)} / {product.unitName ? product.unitName.replace(/s$/, "") : "unit"}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Add To Quote Action Button */}
      <button
 onClick={handleAdd}
 disabled={!isConfigComplete}
 className={`w-full py-2 px-4 rounded-lg font-medium text-xs flex items-center justify-center space-x-2 transition-all shadow-sm ${
          !isConfigComplete
            ? "bg-neutral-200 text-neutral-500 cursor-not-allowed border border-neutral-300"
 : addedSuccess
            ? "bg-emerald-600 text-white"
 : "bg-teal-700 text-white hover:bg-teal-800 active:scale-[0.99]"
        }`}
      >
        {addedSuccess ? (
          <>
            <FiCheck className="w-4 h-4" />
            <span>Added to Client Quote!</span>
          </>
        ) : (
          <>
            <FiPlusCircle className="w-4 h-4" />
            <span>{isConfigComplete ? "Add To Quote Cart" : "Configure All Sections to Add"}</span>
          </>
        )}
      </button>
    </div>
  );
}
