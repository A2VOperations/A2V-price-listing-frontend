import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import ProductImage from "../common/ProductImage";
import { useQuote } from "@/context/QuoteContext";

export default function ProductCard({ product }) {
 const { customPrices } = useQuote();

  // Render stylized card if cardDisplay metadata exists (Image sample board style)
 if (product.cardDisplay) {
 const {
 headerTitle,
 theme = "amber",
 badge,
 productCodeDisplay,
 laminationType,
 uvOption,
 foilOption,
 dieCutOption,
 textureOption,
 customizedDieCut,
 extraNote,
    } = product.cardDisplay;

 const themeStyles = {
 amber: {
 header: "bg-[#D97706] text-white border-[#B45309]",
 badge: "bg-red-600 text-white",
 code: "text-[#B45309]",
      },
 blue: {
 header: "bg-[#EA580C] text-white border-[#C2410C]",
 badge: "bg-red-600 text-white",
 code: "text-[#EA580C]",
      },
 cyan: {
 header: "bg-[#0284C7] text-white border-[#0369A1]",
 badge: "bg-amber-500 text-neutral-900",
 code: "text-[#0284C7]",
      },
 pink: {
 header: "bg-[#BE185D] text-white border-[#9D174D]",
 badge: "bg-amber-500 text-neutral-900",
 code: "text-[#BE185D]",
      },
 green: {
 header: "bg-[#15803D] text-white border-[#166534]",
 badge: "bg-rose-600 text-white",
 code: "text-[#15803D]",
      },
 red: {
 header: "bg-[#DC2626] text-white border-[#B91C1C]",
 badge: "bg-yellow-400 text-black",
 code: "text-[#DC2626]",
      },
    };

 const currentTheme = themeStyles[theme] || themeStyles.amber;

 return (
      <Link
 to={`/product/${product.slug}`}
 className="group bg-white rounded-lg border border-neutral-200/90 shadow-2xs hover:shadow-xs hover:border-neutral-400 transition-all duration-200 flex flex-col overflow-hidden text-center p-2 select-none cursor-pointer h-full"
      >
        {/* Top Graphic Solid Square Block Header */}
        <div
 className={`relative h-30 w-full rounded-md ${currentTheme.header} flex items-center justify-center p-2 shadow-xs border overflow-hidden`}
        >
          {/* Subtle sheen */}
          <div className="absolute inset-0 bg-linear-to-b from-white/10 to-transparent pointer-events-none" />

          {/* Badge Ribbon */}
          {badge && (
            <div className="absolute top-2 -right-8 bg-red-600 text-white font-medium text-xs px-8 py-1 transform rotate-45 shadow-xs  tracking-wider z-10">
              {badge}
            </div>
          )}

          <h3 className="text-white font-medium text-xs sm:text-lg tracking-wide  leading-tight text-center drop-shadow-xs whitespace-pre-line">
            {headerTitle}
          </h3>
        </div>

        {/* Card Spec Details List */}
        <div className="mt-2 space-y-1 text-center text-xs sm:text-xs leading-tight text-neutral-700 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            <div className={`font-medium text-xs sm:text-xs mb-1 ${currentTheme.code}`}>
              {productCodeDisplay || `Product Code: ${product.code}`}
            </div>

            {laminationType && (
              <div className="text-neutral-600 font-normal leading-tight">{laminationType}</div>
            )}
            {uvOption && (
              <div className="text-neutral-600 font-normal leading-tight">{uvOption}</div>
            )}
            {foilOption && (
              <div className="text-neutral-600 font-normal leading-tight">{foilOption}</div>
            )}
            {dieCutOption && (
              <div className="text-neutral-600 font-normal leading-tight">{dieCutOption}</div>
            )}
            {textureOption && (
              <div className="text-neutral-600 font-normal leading-tight">{textureOption}</div>
            )}
            {customizedDieCut && (
              <div className="text-neutral-600 font-normal leading-tight">{customizedDieCut}</div>
            )}
          </div>

          {extraNote && (
            <p className="text-xs text-red-600 leading-tight italic pt-1 mt-1 border-t border-neutral-100 font-medium">
              {extraNote}
            </p>
          )}
        </div>
      </Link>
    );
  }

  // Standard Product Card matching Image 2 reference design
 return (
    <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-xs hover:shadow-xs hover:border-teal-400 transition-all duration-200 flex flex-col overflow-hidden group">
      {/* Image & Code Badge Header Area */}
      <div className="h-48 sm:h-52 w-full bg-neutral-50 relative overflow-hidden flex flex-col justify-center">
        <ProductImage
 src={product.image}
 alt={product.name}
 categoryName={product.categoryId}
 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Top-Left Code Badge */}
        <div className="absolute top-3 left-3 bg-[#0F172A] text-white text-xs font-medium px-2 py-1 rounded shadow-xs flex items-center gap-1 z-10">
          <span className="text-teal-400">#</span>
          <span>{product.code}</span>
        </div>

        {/* Top-Right Tag Badge */}
        {product.badge ? (
          <div className="absolute top-3 right-3 bg-[#DC2626] text-white text-xs font-medium px-2 py-1 rounded-full shadow-xs  tracking-wider z-10">
            {product.badge}
          </div>
        ) : customPrices[product.id] !== undefined ? (
          <div className="absolute top-3 right-3 bg-amber-500 text-neutral-950 text-xs font-medium px-2 py-1 rounded shadow-xs  tracking-wider z-10">
 Custom Price
          </div>
        ) : null}
      </div>

      {/* Card Details Body */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4 bg-white">
        <div>
          <h4 className="text-sm sm:text-sm font-medium text-neutral-900 group-hover:text-teal-700 transition-colors line-clamp-1">
            {product.name}
          </h4>
          <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Configure CTA Button */}
        <div className="pt-2">
          <Link
 to={
 product.id === "STD-001" || product.isRollUpStandie
                ? "/calculators/standee?model=rollup"
 : product.id === "STD-002" || (product.isStandie && !product.isHutStandie)
                  ? "/calculators/standee?model=iron-frame"
 : product.id === "STD-003" || product.isHutStandie
                    ? "/calculators/standee?model=hut"
 : `/product/${product.slug}`
            }
 className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 transition-colors shadow-xs"
          >
            <span>Configure</span>
            <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
