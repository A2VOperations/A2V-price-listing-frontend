import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiTrash2, FiEdit3, FiPackage, FiChevronDown, FiChevronUp } from "react-icons/fi";

const EMPTY_SPEC_VALUES = new Set(["", "not required", "none", "no", "n/a", "na", "-"]);

function formatSpecLabel(key) {
 return String(key || "")
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .trim();
}

export default function QuoteItem({ item, index, onRemove }) {
 const calc = item.calculation;
 const [imgError, setImgError] = useState(false);
 const [showDefaults, setShowDefaults] = useState(false);

 const rawEntries = item.selectedOptions
    ? Object.entries(item.selectedOptions)
 : [];

 const activeSpecs = [];
 const defaultSpecs = [];

 for (const [key, val] of rawEntries) {
 const normalized = String(val ?? "").trim().toLowerCase();
 if (EMPTY_SPEC_VALUES.has(normalized)) {
 defaultSpecs.push([key, val]);
    } else {
 activeSpecs.push([key, val]);
    }
  }

 const hasValidImage = Boolean(item.productImage) && !imgError;

 return (
    <article className="bg-white border border-neutral-200 p-4 sm:p-5 hover:border-neutral-300 transition-colors">
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        {/* Product Thumbnail or Clean Fallback Tile */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-neutral-50 border border-neutral-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
          {hasValidImage ? (
            <img
 src={item.productImage}
 alt={item.productName}
 onError={() => setImgError(true)}
 className="w-full h-full object-cover"
            />
          ) : (
            <FiPackage className="w-6 h-6 text-neutral-500" />
          )}
        </div>

        {/* Main Item Details */}
        <div className="flex-1 min-w-0 w-full">
          {/* Header Row: Title & Price */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {item.productCode && (
                  <span className="text-xs font-medium text-neutral-600 bg-neutral-100 px-2 py-1 rounded-md tabular-nums">
                    #{item.productCode}
                  </span>
                )}
                <h4 className="text-lg font-semibold text-neutral-900 leading-snug">
                  {item.productName}
                </h4>
              </div>
              <p className="text-sm text-neutral-600 mt-1">
 Quantity:{" "}
                <span className="font-medium text-neutral-800 tabular-nums">
                  {item.quantity} {item.unitName}
                </span>
              </p>
            </div>

            <div className="sm:text-right sm:flex-shrink-0">
              <div className="text-lg font-semibold text-[#255d50] tabular-nums leading-tight">
                ₹{calc?.totalAmount?.toLocaleString()}
              </div>
              {calc?.perUnitFinal !== undefined && (
                <div className="text-xs text-neutral-500 tabular-nums mt-1">
                  ₹{calc.perUnitFinal.toFixed(2)} / unit
                </div>
              )}
            </div>
          </div>

          {/* Active Specifications */}
          {activeSpecs.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {activeSpecs.map(([optKey, optVal]) => (
                <div
 key={optKey}
 className="inline-flex items-baseline gap-2 text-sm bg-neutral-50 border border-neutral-200/80 px-2 py-1"
                >
                  <span className="text-neutral-500 capitalize">
                    {formatSpecLabel(optKey)}:
                  </span>
                  <span className="font-medium text-neutral-800">{optVal}</span>
                </div>
              ))}
            </div>
          )}

          {/* Optional Collapsed Default / Not Required Specs */}
          {defaultSpecs.length > 0 && (
            <div className="mt-2">
              <button
 type="button"
 aria-expanded={showDefaults}
 onClick={() => setShowDefaults((prev) => !prev)}
 className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-600 transition-colors cursor-pointer"
              >
                {showDefaults ? (
                  <FiChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <FiChevronDown className="w-3.5 h-3.5" />
                )}
                <span>
                  {showDefaults ? "Hide" : "Show"} {defaultSpecs.length} default{" "}
                  {defaultSpecs.length === 1 ? "option" : "options"} (not required)
                </span>
              </button>

              {showDefaults && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 pl-1 text-xs text-neutral-500">
                  {defaultSpecs.map(([optKey, optVal]) => (
                    <span key={optKey} className="capitalize">
                      {formatSpecLabel(optKey)}:{" "}
                      <span className="text-neutral-600 font-medium">{optVal || "None"}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer Action Row */}
          <div className="flex items-center justify-between flex-wrap sm:justify-start gap-3 sm:gap-6 mt-4 pt-1 border-t border-neutral-100 text-sm no-print">
            <Link
 to={`/product/${item.productSlug}`}
 className="inline-flex min-h-11 items-center gap-2 font-medium text-neutral-700 hover:text-teal-700 transition-colors"
            >
              <FiEdit3 className="w-3.5 h-3.5" />
 View product
            </Link>
            <button
 type="button"
 onClick={() => onRemove(index)}
 className="inline-flex min-h-11 items-center gap-2 font-medium text-neutral-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <FiTrash2 className="w-3.5 h-3.5" />
 Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
