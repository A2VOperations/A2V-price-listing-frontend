import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import ProductImage from "../common/ProductImage";
import { useQuote } from "@/context/QuoteContext";

function productLink(product) {
  if (!product.cardDisplay) {
    if (product.id === "STD-001" || product.isRollUpStandie) return "/calculators/standee?model=rollup";
    if (product.id === "STD-002" || (product.isStandie && !product.isHutStandie)) return "/calculators/standee?model=iron-frame";
    if (product.id === "STD-003" || product.isHutStandie) return "/calculators/standee?model=hut";
  }
  return "/product/" + product.slug;
}

export default function ProductCard({ product }) {
  const { customPrices } = useQuote();
  const display = product.cardDisplay;
  const finishes = display ? [
    display.laminationType, display.uvOption, display.foilOption,
    display.dieCutOption, display.textureOption, display.customizedDieCut,
  ].filter(Boolean) : [];
  const badge = display?.badge || product.badge ||
    (customPrices[product.id] !== undefined && "Custom Price");

  return (
    <Link to={productLink(product)}
      className="group flex h-full flex-col border border-neutral-200 bg-white hover:border-[#255d50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#255d50]">
      {!display && (
        <div className="h-36 overflow-hidden bg-neutral-50">
          <ProductImage src={product.image} alt="" categoryName={product.categoryId} className="h-full w-full object-contain" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
          <span>{display?.productCodeDisplay || product.code}</span>
          {badge && <span className="bg-[#e5efeb] px-2 py-1 font-semibold text-[#255d50]">{badge}</span>}
        </div>
        <h3 className="mt-2 whitespace-pre-line text-lg font-semibold leading-tight group-hover:text-[#255d50]">
          {display?.headerTitle || product.name}
        </h3>
        {finishes.length ? (
          <ul className="mt-2 space-y-1 text-sm text-neutral-600">
            {finishes.map((finish, index) => <li key={index}>{finish}</li>)}
          </ul>
        ) : (
          <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{product.description}</p>
        )}
        {display?.extraNote && <p className="mt-2 text-sm text-amber-900">{display.extraNote}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm font-semibold text-[#255d50]">
          Check price <FiArrowRight aria-hidden="true" className="size-5" />
        </div>
      </div>
    </Link>
  );
}
