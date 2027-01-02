import React, { useState, useMemo, useRef, useEffect } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import {
 FiSearch,
 FiX,
 FiAlertTriangle,
 FiRefreshCw,
 FiArrowRight,
} from "react-icons/fi";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import Breadcrumb from "@/components/common/Breadcrumb";
import ProductImage from "@/components/common/ProductImage";
import { getCategoryDisplayImage } from "@/components/category/CategoryCard";
import {
 PRINTING_SERVICES,
 VALID_SERVICE_IDS,
 getServiceById,
 filterCategoriesForService,
} from "@/constants/printingServices";

const billBookImg = "/images/mini-offset/bill-book.jpg";

const servicePath = (id) => `/services/${id}`;

// Preferred display order for Offset Printing categories.
const OFFSET_ORDER = new Map(
 [
    "files",
    "envelopes",
    "atm-pouches",
    "pens",
    "visiting-cards",
    "bill-books",
    "pamphlets-posters",
    "tags",
    "letter-heads",
    "digital-paper-printing",
    "card-holders",
  ].map((id, i) => [id, i])
);

const byName = (a, b) => (a.name || "").localeCompare(b.name || "");

function sortCategories(list, serviceId) {
 if (serviceId !== "offset") return [...list].sort(byName);

 return [...list].sort((a, b) => {
 const ia = OFFSET_ORDER.get(a.id || a.slug);
 const ib = OFFSET_ORDER.get(b.id || b.slug);
 if (ia !== undefined && ib !== undefined) return ia - ib;
 if (ia !== undefined) return -1;
 if (ib !== undefined) return 1;
 return byName(a, b);
  });
}

function getCalculators(serviceId, isManagerOrAdmin) {
 switch (serviceId) {
 case "digital":
 return [
        {
 id: "stickers-labels",
 destination: "/calculators/stickers",
 name: "Stickers & labels",
 image: "/images/digital/products/logo-sticker.jpg",
 description:
            "Choose the sheet size, material, finish and cut.",
        },
      ];

 case "mini-offset": {
 const items = [
        {
 id: "sales-bill-book",
 destination: "/calculators/sales-bill-book",
 name: "Sales bill books",
 image: billBookImg,
 description:
            "Choose A4, A5, 4.5 x 11 or Legal, then enter the quantity.",
        },
      ];
 if (isManagerOrAdmin) {
 items.push({
 id: "bill-books",
 destination: "/calculators/bill-books",
 name: "Commercial bill books",
 image: billBookImg,
 description:
            "Price single or multi-ply receipt books, bill books and challans.",
        });
      }
 return items;
    }

 case "flex":
 return [
        {
 id: "flex-board",
 destination: "/calculators/flex-board",
 name: "Flex boards",
 image: "/images/flex/boards/star-flex.webp",
 description:
            "Enter the board size and choose a frame and fittings.",
        },
        {
 id: "standie",
 destination: "/calculators/standee",
 name: "Standees",
 image: "/images/flex/standees/rollup-standee.jpg",
 imageFit: "contain",
 description:
            "Choose a roll-up, iron frame or double-sided A-frame standee.",
        },
      ];

 default:
 return [];
  }
}

function getCategoryDestination(category) {
 if (category.slug === "flex-board" || category.id === "flex-board") {
 return "/calculators/flex-board";
  }
 if (
 category.slug === "stickers-labels" ||
 category.slug === "stickers" ||
 category.id === "stickers-labels"
  ) {
 return "/calculators/stickers";
  }
 if (
 category.slug === "standie" ||
 category.slug === "standee" ||
 category.id === "standie" ||
 category.id === "standee"
  ) {
 return "/calculators/standee";
  }
 return category.destination || `/category/${category.slug}`;
}

function PageSkeleton() {
 return (
    <div className="space-y-6" role="status" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="h-24 rounded-lg bg-neutral-200/70 animate-pulse" />
      <div className="grid catalog-grid gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-48 rounded-lg bg-neutral-200/70 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function ServicePage() {
 const { serviceType } = useParams();
 const cleanType = String(serviceType || "").toLowerCase().trim();
 const isValid = VALID_SERVICE_IDS.includes(cleanType);

  // Hooks must run on every render, so the redirect comes after them.
 const { categories, getProductsByCategory, loading, error, refreshData } = useData();
 const { isManagerOrAdmin } = useAuth();
 const [searchTerm, setSearchTerm] = useState("");
 const searchRef = useRef(null);

  // Reset the filter when switching between services.
 useEffect(() => {
 setSearchTerm("");
  }, [cleanType]);

  // Press "/" anywhere on the page to jump to the filter.
 useEffect(() => {
 const onKey = (e) => {
 const tag = e.target?.tagName;
 if (e.key !== "/" || tag === "INPUT" || tag === "TEXTAREA") return;
 e.preventDefault();
 searchRef.current?.focus();
    };
 window.addEventListener("keydown", onKey);
 return () => window.removeEventListener("keydown", onKey);
  }, []);

 const serviceCategories = useMemo(
    () =>
 isValid
        ? sortCategories(filterCategoriesForService(categories, cleanType), cleanType)
 : [],
 [categories, cleanType, isValid]
  );

 const calculators = useMemo(
    () => (isValid ? getCalculators(cleanType, isManagerOrAdmin) : []),
 [cleanType, isManagerOrAdmin, isValid]
  );

 if (!isValid) return <Navigate to="/" replace />;

 const activeService = getServiceById(cleanType);
 const query = searchTerm.trim().toLowerCase();

 if (loading) return <PageSkeleton />;

 if (error && categories.length === 0) {
 return (
      <div
 role="alert"
 className="max-w-lg mx-auto my-12 rounded-lg border border-red-200 bg-red-50 p-6 text-center"
      >
        <FiAlertTriangle className="mx-auto h-6 w-6 text-red-600" aria-hidden="true" />
        <h2 className="mt-2 text-sm font-medium text-red-900">
 Couldn't load {activeService.name}
        </h2>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <button
 type="button"
 onClick={refreshData}
 className="mt-4 inline-flex items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
        >
          <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
 Try again
        </button>
      </div>
    );
  }

  const matches = (...fields) =>
    fields.some(value => String(value ?? "").toLowerCase().includes(query));

  const tools = calculators.filter(tool =>
    matches(tool.name, tool.description, tool.id)
  );
  const products = [];
  const cards = serviceCategories.flatMap(category => {
    const destination = getCategoryDestination(category);
    const items = getProductsByCategory(category.id);
    if (query) {
      items.forEach(product => {
        if (product.slug && matches(product.name, product.code)) {
          products.push(product);
        }
      });
    }
    if (!matches(category.name, category.description, category.tags)) return [];
    if (tools.some(tool => tool.destination === destination)) return [];
    return [{
      ...category,
      destination,
      image: getCategoryDisplayImage(category),
      count: items.length,
    }];
  });
  const total = products.length + tools.length + cards.length;
  const clearFilter = () => {
    setSearchTerm("");
    searchRef.current?.focus();
  };

  return (
    <div className="@container py-2 sm:py-3">
      <Breadcrumb items={[{ label: activeService.name }]} />
      <div className="flex flex-col gap-4 @min-[42rem]:flex-row @min-[42rem]:items-center @min-[42rem]:justify-between">
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">
          {activeService.name}
        </h1>
        <nav aria-label="Printing services" className="grid grid-cols-4 border border-neutral-200 bg-white">
          {PRINTING_SERVICES.map(service => (
            <Link
              key={service.id}
              to={servicePath(service.id)}
              aria-current={service.id === cleanType ? "page" : undefined}
              className="flex min-h-11 items-center justify-center px-1 sm:px-3 text-center text-sm font-semibold text-neutral-600 hover:bg-[#edf4f1] aria-[current=page]:bg-[#255d50] aria-[current=page]:text-white"
            >
              {service.shortName}
            </Link>
          ))}
        </nav>
      </div>

      {serviceCategories.length > 0 && (
        <div className="relative mt-5">
          <FiSearch aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            ref={searchRef}
            aria-label={`Find products in ${activeService.name}`}
            aria-keyshortcuts="/"
            placeholder="Find a product, code or category"
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
            onKeyDown={event => { if (event.key === "Escape") clearFilter(); }}
            className="w-full h-12 px-11 bg-white border border-neutral-300 text-sm focus:outline-[#255d50] placeholder:text-neutral-500"
          />
          {searchTerm ? (
            <button type="button" onClick={clearFilter} aria-label="Clear filter"
              className="absolute right-0 top-0 grid size-12 place-items-center text-neutral-600">
              <FiX />
            </button>
          ) : (
            <kbd className="hidden sm:block absolute right-4 top-3 border border-neutral-200 px-2 text-sm text-neutral-500">/</kbd>
          )}
        </div>
      )}

      <p role="status" className="sr-only">{total} results</p>
      {products.length > 0 && (
        <section className="mt-6" aria-label="Matching products">
          <h2 className="mb-3 text-lg font-semibold">Matching products</h2>
          <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
            {products.map(product => (
              <Link key={product.id || product.slug} to={`/product/${product.slug}`}
                className="flex items-center justify-between gap-3 p-4 text-sm hover:bg-[#edf4f1] focus-visible:outline-[#255d50]">
                <span className="font-semibold">{product.name}
                  <span className="block text-xs text-neutral-600">{product.code}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-[#255d50]">Check price <FiArrowRight /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {tools.length > 0 && (
        <ServiceCards title="Price calculators" items={tools} calculators />
      )}
      {cards.length > 0 && (
        <ServiceCards title="Product categories" items={cards} />
      )}
      {!total && (
        <div className="mt-6 bg-white border border-neutral-200 p-6 text-center text-sm">
          {query ? (
            <>
              <p>No matches in {activeService.name}. Try a shorter name or product code.</p>
              <button type="button" onClick={clearFilter} className="mt-3 min-h-11 px-4 bg-neutral-900 text-white">
                Clear filter
              </button>
            </>
          ) : <p>No products available in {activeService.name}.</p>}
        </div>
      )}
    </div>
  );
}

function ServiceCards({ title, items, calculators = false }) {
  const singleTool = calculators && items.length === 1;
  return (
    <section className="mt-6" aria-label={title}>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className={`grid gap-4 ${singleTool ? "" : "@min-[36rem]:grid-cols-2"} ${calculators ? "" : "@min-[54rem]:grid-cols-3"}`}>
        {items.map(item => {
          const calculator = item.destination.startsWith("/calculator");
          return (
            <Link key={item.id || item.slug} to={item.destination}
              className={`group flex ${singleTool ? "" : "@min-[36rem]:flex-col"} border border-neutral-200 bg-white hover:border-[#255d50] focus-visible:outline-[#255d50]`}>
              <div className={`relative w-[30%] min-h-24 shrink-0 ${singleTool ? "@min-[36rem]:min-h-40" : "@min-[36rem]:w-full @min-[36rem]:h-36"} overflow-hidden bg-white`}>
                <ProductImage src={item.image} alt="" categoryName={item.name}
                  className={`absolute inset-0 size-full ${item.imageFit === "contain" ? "object-contain" : "object-cover"}`} />
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold leading-tight group-hover:text-[#255d50]">{item.name}</h3>
                  <FiArrowRight aria-hidden="true" className="size-5 shrink-0 text-[#255d50]" />
                </div>
                {calculators && <p className="mt-1 text-sm text-neutral-600">{item.description}</p>}
                <span className="mt-auto pt-2 text-sm font-semibold text-[#255d50]">
                  {calculator ? "Check price" : item.count ? `View ${item.count} ${item.count === 1 ? "product" : "products"}` : "View category"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
