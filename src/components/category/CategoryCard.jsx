import React from "react";
import { Link } from "react-router-dom";
import { TbCalculator } from "react-icons/tb";
import ProductImage from "../common/ProductImage";

const OFFSET_STUDIO_IMAGES = {
  files: "/images/offset/files.jpg",
  "files-folders": "/images/offset/files.jpg",
  "files & folders": "/images/offset/files.jpg",
  envelopes: "/images/offset/envelopes.jpg",
  "atm-pouches": "/images/offset/atm-pouches.jpg",
  "atm pouches": "/images/offset/atm-pouches.jpg",
  pens: "/images/offset/pens.jpg",
  "visiting-cards": "/images/offset/visiting-cards.jpg",
  "visiting-card": "/images/offset/visiting-cards.jpg",
  "visiting cards": "/images/offset/visiting-cards.jpg",
  "bill-books": "/images/offset/bill-books.jpg",
  "bill books": "/images/offset/bill-books.jpg",
  "letter-heads": "/images/offset/letter-heads.jpg",
  "letter heads": "/images/offset/letter-heads.jpg",
  stickers: "/images/offset/stickers.jpg",
  strickers: "/images/offset/stickers.jpg",
};

export function getCategoryDisplayImage(category) {
  const slug = String(category?.slug || "").toLowerCase().trim();
  const id = String(category?.id || "").toLowerCase().trim();
  const name = String(category?.name || "").toLowerCase().trim();
  return (
    OFFSET_STUDIO_IMAGES[slug] ||
    OFFSET_STUDIO_IMAGES[id] ||
    OFFSET_STUDIO_IMAGES[name] ||
    category?.image
  );
}

export default function CategoryCard({ category }) {
  const isCalculatorCategory =
    Boolean(
      category.destination && category.destination.startsWith("/calculator"),
    ) ||
    category.slug === "flex-board" ||
    category.id === "flex-board" ||
    category.slug === "stickers-labels" ||
    category.slug === "stickers" ||
    category.id === "stickers-labels" ||
    category.slug === "standie" ||
    category.slug === "standee" ||
    category.id === "standie" ||
    category.id === "standee";

  let destination = category.destination || `/category/${category.slug}`;
  let actionText = isCalculatorCategory ? "Open Calculator" : "View Products";
  let badgeText = category.badge || null;

  if (category.slug === "flex-board" || category.id === "flex-board") {
    destination = "/calculators/flex-board";
    actionText = "Open Calculator";
    badgeText = category.badge || "Flex & Frame Tool";
  } else if (
    category.slug === "stickers-labels" ||
    category.slug === "stickers" ||
    category.id === "stickers-labels"
  ) {
    destination = "/calculators/stickers";
    actionText = "Open Calculator";
    badgeText = category.badge || "Sheet Nesting Tool";
  } else if (
    category.slug === "standie" ||
    category.slug === "standee" ||
    category.id === "standie" ||
    category.id === "standee"
  ) {
    destination = "/calculators/standee";
    actionText = "Open Calculator";
    badgeText = category.badge || "3 Models";
  }

  return (
    <Link
      to={destination}
      className={`group bg-white rounded-xl border shadow-xs hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden ${
        isCalculatorCategory
          ? "border-orange-300 hover:border-orange-500 ring-1 ring-orange-500/10"
          : "border-slate-200/80 hover:border-orange-400"
      }`}
    >
      {/* Category Image Preview Container */}
      <div className="h-40 w-full bg-slate-100 relative overflow-hidden">
        <ProductImage
          src={getCategoryDisplayImage(category)}
          alt={category.name}
          categoryName={category.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {badgeText && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-orange-600 text-white shadow-xs">
            <TbCalculator className="w-3 h-3" />
            {badgeText}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="px-2 py-1 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="pb-2 text-md font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
            {category.name}
          </h3>
        </div>
      </div>
    </Link>
  );
}
