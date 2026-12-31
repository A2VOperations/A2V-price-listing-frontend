import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiAlertCircle, FiClock } from "react-icons/fi";
import { useData } from "@/context/DataContext";
import ProductImage from "@/components/common/ProductImage";
import { getCategoryDisplayImage } from "@/components/category/CategoryCard";
import {
  PRINTING_SERVICES,
  filterCategoriesForService,
} from "@/constants/printingServices";

import offsetBg from "@/assets/images/services/offset-printing.jpg";
import digitalBg from "@/assets/images/services/digital-printing.jpg";
import miniOffsetBg from "@/assets/images/services/mini-offset-printing.jpg";
import flexBg from "@/assets/images/services/flex-printing.jpg";

// Preferred offset categories to showcase in the visual collage
const OFFSET_PREVIEW_PRIORITY = [
  "visiting-cards",
  "pamphlets-posters",
  "envelopes",
  "letter-heads",
  "tags",
  "atm-pouches",
  "pens",
  "card-holders",
];

// Clean, minimal metadata strictly matching shop workflow
const SERVICE_CARDS_CONFIG = {
  offset: {
    turnaround: "2–3 Days",
    chips: ["Vendor Work", "Bulk Orders", "Fixed Sizes"],
    badgeClass: "bg-orange-600 text-white",
    hoverBorder: "hover:border-orange-400",
    hoverText: "group-hover:text-orange-600",
    ariaSummary:
      "Offset Printing. 2 to 3 days turnaround. Vendor work for bulk orders and specific fixed product sizes.",
    fallbackImages: [
      { src: offsetBg, alt: "Offset printing press", fit: "cover" },
    ],
  },
  digital: {
    turnaround: "1–2 Days",
    chips: ["12×18 & 13×19", "Stickers & Labels", "Packaging"],
    badgeClass: "bg-indigo-600 text-white",
    hoverBorder: "hover:border-indigo-400",
    hoverText: "group-hover:text-indigo-600",
    ariaSummary:
      "Digital Printing. Fast 1 to 2 days turnaround. Paper sheets 12 by 18 and 13 by 19 only, for stickers, labels, and packaging.",
    images: [
      {
        src: "/images/digital/products/stickers-labels-overview.jpg",
        alt: "Stickers and labels",
        fit: "cover",
      },
      {
        src: "/images/digital/products/bottle-label.jpg",
        alt: "Bottle labels",
        fit: "cover",
      },
      {
        src: "/images/digital/industries/food-beverages.jpg",
        alt: "Food and beverage packaging",
        fit: "cover",
      },
      {
        src: "/images/digital/industries/retail-packaging.webp",
        alt: "Retail packaging",
        fit: "cover",
      },
    ],
    fallbackImages: [
      { src: digitalBg, alt: "Digital printing press", fit: "cover" },
    ],
  },
  "mini-offset": {
    turnaround: "1–2 Days",
    chips: ["Bill Books", "Books Only"],
    badgeClass: "bg-emerald-600 text-white",
    hoverBorder: "hover:border-emerald-400",
    hoverText: "group-hover:text-emerald-600",
    ariaSummary:
      "Mini Offset Printing. 1 to 2 days turnaround. Bill books and book making only.",
    images: [
      {
        src: "/images/mini-offset/bill-book.jpg",
        alt: "Bill books and receipt books",
        fit: "cover",
      },
    ],
    fallbackImages: [
      { src: miniOffsetBg, alt: "Mini offset printing", fit: "cover" },
    ],
  },
  flex: {
    turnaround: null,
    chips: ["Flex Boards", "Standees", "With Frames"],
    badgeClass: "bg-amber-600 text-white",
    hoverBorder: "hover:border-amber-400",
    hoverText: "group-hover:text-amber-700",
    ariaSummary:
      "Flex Printing. Flex boards and standees including frames.",
    images: [
      {
        src: "/images/flex/star-flex.webp",
        alt: "Star flex board",
        fit: "cover",
      },
      {
        src: "/images/standee/rollup-standee.jpg",
        alt: "Roll-up standee",
        fit: "contain",
      },
      {
        src: "/images/standee/iron-frame-standee.jpg",
        alt: "Iron frame standee",
        fit: "contain",
      },
      {
        src: "/images/standee/hut-aframe-standee.avif",
        alt: "A-Frame hut standee",
        fit: "contain",
      },
    ],
    fallbackImages: [
      { src: flexBg, alt: "Flex printing machine", fit: "cover" },
    ],
  },
};

function CardMedia({ images, label }) {
  if (!images || images.length === 0) return null;

  if (images.length === 1) {
    const img = images[0];
    return (
      <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-100">
        <ProductImage
          src={img.src}
          alt={img.alt || label}
          className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${
            img.fit === "contain"
              ? "object-contain bg-white p-4"
              : "object-cover object-center"
          }`}
        />
      </div>
    );
  }

  return (
    <div className="grid h-64 sm:h-72 w-full grid-cols-2 grid-rows-2 gap-1 bg-slate-200">
      {images.slice(0, 4).map((img, idx) => (
        <div
          key={`${img.src}-${idx}`}
          className={`relative overflow-hidden ${
            img.fit === "contain" ? "bg-white p-2" : "bg-slate-100"
          }`}
        >
          <ProductImage
            src={img.src}
            alt={img.alt || label}
            className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
              img.fit === "contain"
                ? "object-contain object-center"
                : "object-cover object-center"
            }`}
          />
          {img.label && (
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
              {img.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { categories, loading, error, refreshData } = useData();

  const cards = useMemo(() => {
    return PRINTING_SERVICES.map((service) => {
      const config = SERVICE_CARDS_CONFIG[service.id] || SERVICE_CARDS_CONFIG.offset;

      let images = config.images || [];
      if (service.id === "offset") {
        const offsetCats = filterCategoriesForService(categories, "offset").filter(
          (c) =>
            Boolean(c.image) &&
            !String(c.slug || c.id || "")
              .toLowerCase()
              .includes("bill-book") &&
            !String(c.slug || c.id || "")
              .toLowerCase()
              .includes("sticker") &&
            !String(c.slug || c.id || "")
              .toLowerCase()
              .includes("stricker") &&
            !String(c.slug || c.id || "")
              .toLowerCase()
              .includes("digital-paper")
        );

        const sorted = [...offsetCats].sort((a, b) => {
          const ia = OFFSET_PREVIEW_PRIORITY.indexOf(a.slug || a.id);
          const ib = OFFSET_PREVIEW_PRIORITY.indexOf(b.slug || b.id);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return 0;
        });

        images = sorted.slice(0, 4).map((c) => ({
          src: getCategoryDisplayImage(c),
          alt: c.name,
          label: c.name,
          fit: "cover",
        }));
      }

      if (images.length === 0) {
        images = config.fallbackImages;
      }

      return { service, config, images };
    });
  }, [categories]);

  if (loading) {
    return (
      <div
        className="flex flex-col items-center justify-center py-24 space-y-4"
        role="status"
        aria-live="polite"
      >
        <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-500">
          Loading printing categories...
        </p>
      </div>
    );
  }

  if (error && categories.length === 0) {
    return (
      <div
        role="alert"
        className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center space-y-3 max-w-lg mx-auto my-12"
      >
        <FiAlertCircle className="w-8 h-8 mx-auto text-red-500" aria-hidden="true" />
        <h1 className="text-base font-bold text-red-900">
          Database Connection Error
        </h1>
        <p className="text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={refreshData}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-all cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map(({ service, config, images }) => (
          <Link
            key={service.id}
            to={`/service/${service.slug}`}
            aria-label={config.ariaSummary}
            className={`group flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/80 backdrop-blur-xl shadow-[0_14px_40px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 hover:bg-white/90 hover:shadow-[0_20px_50px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.95)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 ${config.hoverBorder}`}
          >
            {/* Visual Product Collage */}
            <div className="relative">
              <CardMedia images={images} label={service.name} />

              {/* Single clean turnaround badge */}
              {config.turnaround && (
                <span
                  className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${config.badgeClass}`}
                >
                  <FiClock className="h-3.5 w-3.5" aria-hidden="true" />
                  {config.turnaround}
                </span>
              )}
            </div>

            {/* Minimal, crisp footer */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 bg-white/55 backdrop-blur-md">
              <div className="min-w-0 space-y-2">
                <h2
                  className={`font-['Poppins',sans-serif] text-xl font-bold text-slate-900 transition-colors ${config.hoverText}`}
                >
                  {service.name}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {config.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <span
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-all group-hover:bg-slate-900 group-hover:text-white"
                aria-hidden="true"
              >
                <FiArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
