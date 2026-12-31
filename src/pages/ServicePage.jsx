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
import CategoryGrid from "@/components/category/CategoryGrid";
import CategoryCard from "@/components/category/CategoryCard";
import {
  PRINTING_SERVICES,
  VALID_SERVICE_IDS,
  getServiceById,
  filterCategoriesForService,
} from "@/constants/printingServices";
const billBookImg = "/images/mini-offset/bill-book.jpg";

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
          image: "/images/digital/products/stickers-labels-overview.jpg",
          badge: "Guided Wizard",
          description:
            "Step-by-step builder that picks the right material and sheet size automatically for bottles, boxes, seals and cards.",
          highlights: ["Stickers & Labels", "Card Sheets", "Auto Sheet Size"],
          cta: "Start quote",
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
            "Quick quotes for A4, A5, 4.5×11 and Legal bill books with sheet rules and rates applied automatically.",
          highlights: ["A4 & A5", "4.5×11 & Legal", "Auto Pricing"],
          cta: "Start quote",
        },
      ];
      if (isManagerOrAdmin) {
        items.push({
          id: "bill-books",
          slug: "bill-books",
          destination: "/calculators/bill-books",
          name: "Bill Book (Commercial)",
          image: billBookImg,
          badge: "Manager & Admin",
          description:
            "Bill books, receipt books and challans in single or multi-ply, costed for Mini Offset or Digital.",
          highlights: ["Single & Multi-Ply", "Offset / Digital", "Full Costing"],
          cta: "Open calculator",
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
          image: "/images/flex/star-flex.webp",
          badge: "Per sq.ft",
          description:
            "Guided flex board quoting for indoor banners, outdoor shop boards, iron or wooden frames, support rods and fitting.",
          highlights: ["4 Flex Types", "Iron & Wood Frame", "Fitting & Extras"],
          cta: "Start flex quote",
        },
        {
          id: "standie",
          slug: "standie",
          destination: "/calculators/standee",
          name: "Standees",
          image: "/images/standee/rollup-standee.jpg",
          imageFit: "contain",
          badge: "3 Models",
          description:
            "Step-by-step standee builder covering portable Roll-Up stands, welded Iron Frame standees and double-sided A-Frame huts.",
          highlights: ["Roll-Up", "Iron Frame", "A-Frame Hut"],
          cta: "Start standee quote",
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

      {/* Header + quick service switcher */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {activeService.name}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              {activeService.subtitle}
            </p>
          </div>

          <nav
            aria-label="Switch printing service"
            className="flex flex-wrap items-center gap-1.5"
          >
            {PRINTING_SERVICES.map((svc) => {
              const active = svc.id === cleanType;
              return (
                <Link
                  key={svc.id}
                  to={servicePath(svc.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {svc.shortName}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Calculators: dedicated rich cards */}
      {calculators.length > 0 && (
        <section aria-labelledby="calculators-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/85 backdrop-blur-md border border-white/70 px-4 py-2.5 shadow-sm">
            <h2
              id="calculators-heading"
              className="text-lg font-bold text-slate-900"
            >
              Quote Builders
            </h2>
            <span className="text-xs font-semibold text-slate-600">
              {calculators.length}{" "}
              {calculators.length === 1 ? "tool" : "tools"} available
            </span>
          </div>

          <div
            className={`grid grid-cols-1 gap-5 md:grid-cols-3 ${
              calculators.length >= 3 ? "lg:grid-cols-3" : ""
            }`}
          >
            {calculators.map((calc) => (
              <Link
                key={calc.id}
                to={calc.destination}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-orange-400 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              >
                <div
                  className={`relative aspect-[16/9] w-full overflow-hidden ${
                    calc.imageFit === "contain"
                      ? "bg-white p-4 border-b border-slate-100"
                      : "bg-slate-100"
                  }`}
                >
                  <img
                    src={calc.image}
                    alt={calc.name}
                    className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
                      calc.imageFit === "contain"
                        ? "object-contain object-center"
                        : "object-cover object-center"
                    }`}
                  />
                  {calc.badge && (
                    <span className="absolute right-3 top-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                      {calc.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-orange-700 transition-colors">
                    {calc.name}
                  </h3>
            

                  {calc.highlights?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {calc.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-orange-700">
                    <span>{calc.cta || "Open calculator"}</span>
                    <FiArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Product catalog */}
      {showCatalog && (
        <section aria-labelledby="catalog-heading" className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl bg-white/85 backdrop-blur-md border border-white/70 px-4 py-3 shadow-sm">
            <div>
              <h2 id="catalog-heading" className="text-lg font-bold text-slate-900">
                Products
              </h2>
              <p className="text-xs font-medium text-slate-600" aria-live="polite">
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