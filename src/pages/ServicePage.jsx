import React, { useState, useMemo, useRef, useEffect } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import { FiSearch, FiX, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import Breadcrumb from "@/components/common/Breadcrumb";
import CategoryGrid from "@/components/category/CategoryGrid";
import CategoryCard from "@/components/category/CategoryCard";
import {
  VALID_SERVICE_IDS,
  getServiceById,
  filterCategoriesForService,
} from "@/constants/printingServices";
import flexImg from "@/assets/images/categories (14).webp";
import stickersImg from "@/assets/images/categories (9).webp";
import standieImg from "@/assets/images/luxury-standie.jpg";
import billBookImg from "@/assets/images/categories (8).webp";

// Change this if your service route is different.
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
          slug: "stickers-labels",
          destination: "/calculators/stickers",
          name: "Stickers, Labels & Card Sheets",
          image: stickersImg,
          badge: "12×18 and 13×19",
          description:
            "Die-cut paper, waterproof vinyl and transparent stickers, nested on the sheet.",
        },
      ];

    case "mini-offset": {
      const items = [
        {
          id: "sales-bill-book",
          slug: "sales-bill-book",
          destination: "/calculators/sales-bill-book",
          name: "Bill Book (Sales Counter)",
          image: billBookImg,
          badge: "Sales",
          description:
            "Quick quotes for A4, A5, 4.5×11 and Legal bill books. Sheet rules and rates are applied for you.",
        },
      ];
      if (isManagerOrAdmin) {
        items.push({
          id: "bill-books",
          slug: "bill-books",
          destination: "/calculators/bill-books",
          name: "Bill Book (Commercial)",
          image: billBookImg,
          badge: "Manager and admin",
          description:
            "Bill books, receipt books and challans in single or multi-ply, costed for Mini Offset or Digital.",
        });
      }
      return items;
    }

    case "flex":
      return [
        {
          id: "flex-board",
          slug: "flex-board",
          destination: "/calculators/flex-board",
          name: "Flex Board",
          image: flexImg,
          badge: "Per sq.ft",
          description:
            "Printing plus iron or wooden frame, support rods and fitting.",
        },
        {
          id: "standie",
          slug: "standie",
          destination: "/calculators/standee",
          name: "Standees",
          image: standieImg,
          badge: "3 models",
          description:
            "Roll-up standees, heavy-duty MS iron frame standees and A-frame easels.",
        },
      ];

    default:
      return [];
  }
}

function PageSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="h-24 rounded-lg bg-slate-200/70 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-48 rounded-lg bg-slate-200/70 animate-pulse" />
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
  const { categories, loading, error, refreshData } = useData();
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

  const filteredCategories = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return serviceCategories;
    return serviceCategories.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [serviceCategories, searchTerm]);

  const calculators = useMemo(
    () => (isValid ? getCalculators(cleanType, isManagerOrAdmin) : []),
    [cleanType, isManagerOrAdmin, isValid]
  );

  if (!isValid) return <Navigate to="/" replace />;

  const activeService = getServiceById(cleanType);
  const isFiltering = searchTerm.trim().length > 0;

  if (loading) return <PageSkeleton />;

  if (error && categories.length === 0) {
    return (
      <div
        role="alert"
        className="max-w-lg mx-auto my-12 rounded-lg border border-red-200 bg-red-50 p-6 text-center"
      >
        <FiAlertTriangle className="mx-auto h-6 w-6 text-red-600" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-red-900">
          Couldn't load {activeService.name}
        </h2>
        <p className="mt-1 text-sm text-red-700">{error}</p>
        <button
          type="button"
          onClick={refreshData}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <FiRefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }

  const showCatalog = cleanType === "offset" || serviceCategories.length > 0;

  return (
    <div className="space-y-8">
      <Breadcrumb items={[{ label: activeService.name }]} />

      {/* Header + service switcher */}
      <header className="rounded-lg border border-slate-200 bg-white">
        <div className="px-5 pt-5 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">{activeService.name}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            {activeService.subtitle}
          </p>
        </div>
      </header>

      {/* Calculators: the fastest path to a quote, so they come first */}
      {calculators.length > 0 && (
        <section aria-labelledby="calculators-heading" className="space-y-3">
          <h2 id="calculators-heading" className="text-lg font-semibold text-slate-900">
            Calculators
          </h2>
          <div
            className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
              calculators.length >= 3 ? "lg:grid-cols-3" : "max-w-4xl"
            }`}
          >
            {calculators.map((calc) => (
              <CategoryCard key={calc.id} category={calc} />
            ))}
          </div>
        </section>
      )}

      {/* Product catalog */}
      {showCatalog && (
        <section aria-labelledby="catalog-heading" className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="catalog-heading" className="text-lg font-semibold text-slate-900">
                Products
              </h2>
              <p className="text-sm text-slate-600" aria-live="polite">
                {isFiltering
                  ? `${filteredCategories.length} of ${serviceCategories.length} shown`
                  : `${serviceCategories.length} categories`}
              </p>
            </div>

            {serviceCategories.length > 0 && (
              <div className="relative w-full sm:max-w-xs">
                <label htmlFor="category-filter" className="sr-only">
                  Filter {activeService.name} products
                </label>
                <FiSearch
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="category-filter"
                  ref={searchRef}
                  type="search"
                  placeholder="Filter products (press /)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 [&::-webkit-search-cancel-button]:hidden"
                />
                {isFiltering && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      searchRef.current?.focus();
                    }}
                    aria-label="Clear filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                  >
                    <FiX className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {filteredCategories.length > 0 ? (
            <CategoryGrid categories={filteredCategories} />
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              {isFiltering ? (
                <>
                  <p className="text-sm font-medium text-slate-900">
                    No products match "{searchTerm.trim()}"
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Check the spelling or try a shorter word.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="mt-4 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                  >
                    Clear filter
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-slate-900">
                    No products in {activeService.name} yet
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Add categories from the admin panel and they'll show up here.
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}