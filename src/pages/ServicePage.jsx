import React, { useState, useMemo, useRef, useEffect } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import {
 FiSearch,
 FiX,
 FiAlertTriangle,
 FiRefreshCw,
 FiArrowRight,
 FiArrowUpRight,
} from "react-icons/fi";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import Breadcrumb from "@/components/common/Breadcrumb";
import ProductImage from "@/components/common/ProductImage";
import CategoryGrid from "@/components/category/CategoryGrid";
import CategoryCard, {
 getCategoryDisplayImage,
} from "@/components/category/CategoryCard";
import {
 PRINTING_SERVICES,
 VALID_SERVICE_IDS,
 getServiceById,
 filterCategoriesForService,
} from "@/constants/printingServices";
import offsetBg from "@/assets/images/services/offset-printing.jpg";
import digitalBg from "@/assets/images/services/digital-printing.jpg";

const billBookImg = "/images/mini-offset/bill-book.jpg";

const SERVICE_HEADER_THEME = {
 offset: {
 image: offsetBg,
 accent: "#C89B7B",
 tintBg: "rgba(200, 155, 123, 0.12)",
 badgeBg: "bg-[#C89B7B]/20 text-[#6F4B32]",
 meta: ["2–3 Days", "Bulk Orders", "Vendor Work"],
  },
 digital: {
 image: digitalBg,
 accent: "#5D9E9B",
 tintBg: "rgba(93, 158, 155, 0.12)",
 badgeBg: "bg-[#5D9E9B]/20 text-[#235452]",
 meta: ["1–2 Days", "12×18 & 13×19", "Stickers & Labels"],
  },
  "mini-offset": {
 image: billBookImg,
 accent: "#B5658D",
 tintBg: "rgba(181, 101, 141, 0.12)",
 badgeBg: "bg-[#B5658D]/18 text-[#69324E]",
 meta: ["1–2 Days", "Bill Books", "Books Only"],
  },
 flex: {
 image: "/images/flex/star-flex.webp",
 accent: "#C4A265",
 tintBg: "rgba(196, 162, 101, 0.12)",
 badgeBg: "bg-[#C4A265]/20 text-[#695023]",
 meta: ["Flex Boards", "Standees", "With Frames"],
  },
};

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
 name: "Custom Stickers & Labels",
 image: "/images/digital/products/logo-sticker.jpg",
 badge: "Guided Wizard",
 description:
            "Print on 12×18 or 13×19 sheets. Pick paper, finish, and cutting shape in seconds.",
 highlights: ["12×18 & 13×19", "Labels & Seals", "Card Sheets"],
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

// Muted, earthy accent palette cycling across offset showcase cards (no bright/neon colors)
const SHOWCASE_ACCENTS = [
  {
 circle: "#C89B7B", // Warm terracotta
 tags: ["bg-[#C89B7B]/20 text-[#6F4B32]", "bg-[#5D9E9B]/20 text-[#235452]"],
  },
  {
 circle: "#5D9E9B", // Muted teal
 tags: ["bg-[#5D9E9B]/20 text-[#235452]", "bg-[#6C8EAD]/20 text-[#2E4863]"],
  },
  {
 circle: "#B5658D", // Dusty plum
 tags: ["bg-[#B5658D]/18 text-[#69324E]", "bg-[#C4A265]/20 text-[#695023]"],
  },
  {
 circle: "#6C8EAD", // Slate blue
 tags: ["bg-[#6C8EAD]/20 text-[#2E4863]", "bg-[#7D9B76]/20 text-[#384F32]"],
  },
  {
 circle: "#7D9B76", // Sage olive
 tags: ["bg-[#7D9B76]/20 text-[#384F32]", "bg-[#C89B7B]/20 text-[#6F4B32]"],
  },
  {
 circle: "#C4A265", // Warm ochre
 tags: ["bg-[#C4A265]/20 text-[#695023]", "bg-[#8E7CA6]/20 text-[#493A5C]"],
  },
  {
 circle: "#8E7CA6", // Muted lavender
 tags: ["bg-[#8E7CA6]/20 text-[#493A5C]", "bg-[#B97A73]/20 text-[#683A35]"],
  },
  {
 circle: "#B97A73", // Soft clay
 tags: ["bg-[#B97A73]/20 text-[#683A35]", "bg-[#5D9E9B]/20 text-[#235452]"],
  },
];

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

function getOffsetTags(category) {
 if (Array.isArray(category.tags) && category.tags.length > 0) {
 return category.tags.slice(0, 3);
  }
 return ["Offset", "Bulk Order"];
}

function OffsetShowcaseGrid({ categories }) {
 return (
    <div className="grid catalog-grid gap-6">
      {categories.map((category, idx) => {
 const accent = SHOWCASE_ACCENTS[idx % SHOWCASE_ACCENTS.length];
 const tags = getOffsetTags(category);
 const destination = getCategoryDestination(category);
 const description =
 category.description ||
          "Fixed-size offset printing for bulk orders. Ready in 2–3 days.";

 return (
          <Link
 key={category.id || category.slug}
 to={destination}
 className="group flex flex-col rounded-3xl bg-neutral-100 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            {/* Rounded Image with Inverted-Corner Circular Cutout */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl rounded-bl-2xl bg-neutral-200">
              <ProductImage
 src={getCategoryDisplayImage(category)}
 alt={category.name}
 categoryName={category.name}
 className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />

              {/* Seamless #F5F5F7 Cutout Notch */}
              <div
 className="pointer-events-none absolute -bottom-[1px] -right-[1px] h-[68px] w-[68px] rounded-tl-[36px] bg-neutral-100"
 aria-hidden="true"
              >
                <span
 className="absolute -top-6 right-0 h-6 w-6 rounded-br-[24px] bg-transparent"
 style={{ boxShadow: "8px 8px 0 8px #f5f5f5" }}
                />
                <span
 className="absolute bottom-0 -left-6 h-6 w-6 rounded-br-[24px] bg-transparent"
 style={{ boxShadow: "8px 8px 0 8px #f5f5f5" }}
                />
              </div>

              {/* Floating Circular Arrow Button */}
              <span
 className="absolute bottom-1 right-1 flex h-[52px] w-[52px] items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:scale-105"
 style={{ backgroundColor: accent.circle }}
 aria-hidden="true"
              >
                <FiArrowUpRight className="h-5 w-5 stroke-[2.25] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            {/* Title, Short Description & Tinted Tags */}
            <div className="flex flex-1 flex-col pt-4 pb-2">
              <h3 className="text-lg font-medium text-neutral-900 tracking-tight">
                {category.name}
              </h3>
              <p className="mt-1 text-sm text-neutral-500 line-clamp-2 flex-1">
                {description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((tag, tagIdx) => (
                  <span
 key={tag}
 className={`rounded-md px-2 py-1 text-xs font-medium  tracking-wide ${
 accent.tags[tagIdx % accent.tags.length]
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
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

 const showCatalog = cleanType === "offset" || serviceCategories.length > 0;

 const headerTheme =
 SERVICE_HEADER_THEME[cleanType] || SERVICE_HEADER_THEME.offset;

 return (
    <div className="space-y-8">
      <Breadcrumb items={[{ label: activeService.name }]} />

      {/* Header + quick service switcher */}
      <header
 className="relative overflow-hidden rounded-3xl border border-neutral-200/80 bg-white p-6"
 style={{
 backgroundImage: `radial-gradient(circle at 100% 0%, ${headerTheme.tintBg} 0%, rgba(255,255,255,0) 55%)`,
        }}
      >
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Service Thumbnail + Info */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <div className="h-16 w-16 sm:h-20 sm:w-20 flex-shrink-0 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
              <img
 src={headerTheme.image}
 alt={activeService.name}
 className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {headerTheme.meta.map((item) => (
                  <span
 key={item}
 className={`rounded-md px-2 py-1 text-xs font-medium  tracking-wide ${headerTheme.badgeBg}`}
                  >
                    {item}
                  </span>
                ))}
              </div>
              <h1 className="text-2xl font-medium tracking-tight text-neutral-900">
                {activeService.name}
              </h1>
              <p className="max-w-2xl text-sm text-neutral-600">
                {activeService.subtitle}
              </p>
            </div>
          </div>

          {/* Right: Segmented Service Switcher */}
          <nav
 aria-label="Switch printing service"
 className="inline-flex flex-wrap items-center gap-1 self-start lg:self-center rounded-xl bg-neutral-100 p-1 border border-neutral-200/70 flex-shrink-0"
          >
            {PRINTING_SERVICES.map((svc) => {
 const active = svc.id === cleanType;
 const svcAccent = SERVICE_HEADER_THEME[svc.id]?.accent || "#1E1E1E";
 return (
                <Link
 key={svc.id}
 to={servicePath(svc.id)}
 style={active ? { backgroundColor: svcAccent } : undefined}
 className={`rounded-lg px-4 py-2 text-xs font-medium transition-all ${
 active
                      ? "text-white shadow-xs"
 : "text-neutral-600 hover:bg-white hover:text-neutral-900"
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
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-200">
            <h2
 id="calculators-heading"
 className="text-lg font-medium text-neutral-900"
            >
              {cleanType === "digital" ? "Sheet Print Products" : "Quote Builders"}
            </h2>
            <span className="text-xs font-medium text-neutral-500">
              {calculators.length}{" "}
              {calculators.length === 1 ? "tool" : "tools"} available
            </span>
          </div>

          {calculators.length > 0 && (cleanType === "digital" || cleanType === "flex") ? (
            <div className="grid catalog-grid gap-6">
              {calculators.map((calc, idx) => {
                const accent = SHOWCASE_ACCENTS[idx % SHOWCASE_ACCENTS.length];
                return (
                  <Link
                    key={calc.id}
                    to={calc.destination}
                    className="group flex flex-col rounded-3xl bg-neutral-100 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                  >
                    <div
                      className={`relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl rounded-bl-2xl ${
                        calc.imageFit === "contain"
                          ? "bg-white p-4 border border-neutral-200/80"
                          : "bg-neutral-200"
                      }`}
                    >
                      <img
                        src={calc.image}
                        alt={calc.name}
                        className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                          calc.imageFit === "contain"
                            ? "object-contain object-center"
                            : "object-cover object-center"
                        }`}
                      />

                      <div
 className="pointer-events-none absolute -bottom-[1px] -right-[1px] h-[68px] w-[68px] rounded-tl-[36px] bg-neutral-100"
 aria-hidden="true"
                      >
                        <span
 className="absolute -top-6 right-0 h-6 w-6 rounded-br-[24px] bg-transparent"
 style={{ boxShadow: "8px 8px 0 8px #f5f5f5" }}
                        />
                        <span
 className="absolute bottom-0 -left-6 h-6 w-6 rounded-br-[24px] bg-transparent"
 style={{ boxShadow: "8px 8px 0 8px #f5f5f5" }}
                        />
                      </div>

                      <span
 className="absolute bottom-1 right-1 flex h-[52px] w-[52px] items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:scale-105"
 style={{ backgroundColor: accent.circle }}
 aria-hidden="true"
                      >
                        <FiArrowUpRight className="h-5 w-5 stroke-[2.25] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col pt-4 pb-2">
                      <h3 className="text-lg font-medium text-neutral-900 tracking-tight">
                        {calc.name}
                      </h3>
                      <p className="mt-1 text-sm text-neutral-500 line-clamp-2 flex-1">
                        {calc.description}
                      </p>
                      {calc.highlights?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {calc.highlights.map((tag, tagIdx) => (
                            <span
 key={tag}
 className={`rounded-md px-2 py-1 text-xs font-medium  tracking-wide ${
 accent.tags[tagIdx % accent.tags.length]
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
          <div
 className={`grid grid-cols-1 gap-4 sm:grid-cols-2 min-[900px]:grid-cols-3 ${
 calculators.length >= 3 ? "lg:grid-cols-2 xl:grid-cols-3" : ""
            }`}
          >
            {calculators.map((calc) => (
              <Link
 key={calc.id}
 to={calc.destination}
 className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all hover:border-teal-400 hover:shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <div
 className={`relative aspect-[16/9] w-full overflow-hidden ${
 calc.imageFit === "contain"
                      ? "bg-white p-4 border-b border-neutral-100"
 : "bg-neutral-100"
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
                    <span className="absolute right-3 top-3 rounded-full bg-neutral-900/85 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      {calc.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-medium text-neutral-900 group-hover:text-teal-700 transition-colors">
                    {calc.name}
                  </h3>
            

                  {calc.highlights?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {calc.highlights.map((tag) => (
                        <span
 key={tag}
 className="rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4 text-sm font-medium text-teal-700">
                    <span>{calc.cta || "Open calculator"}</span>
                    <FiArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          )}
        </section>
      )}

      {/* Product catalog */}
      {showCatalog && (
        <section aria-labelledby="catalog-heading" className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-2 border-b border-neutral-200">
            <div>
              <h2 id="catalog-heading" className="text-lg font-medium text-neutral-900">
 Products
              </h2>
              <p className="text-xs text-neutral-500" aria-live="polite">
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
 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
 aria-hidden="true"
                />
                <input
 id="category-filter"
 ref={searchRef}
 type="search"
 placeholder="Filter products (press /)"
 value={searchTerm}
 onChange={(e) => setSearchTerm(e.target.value)}
 className="w-full rounded-md border border-neutral-300 bg-white py-2 pl-8 pr-8 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 [&::-webkit-search-cancel-button]:hidden"
                />
                {isFiltering && (
                  <button
 type="button"
 onClick={() => {
 setSearchTerm("");
 searchRef.current?.focus();
                    }}
 aria-label="Clear filter"
 className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-500 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
                    <FiX className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {filteredCategories.length > 0 ? (
            cleanType === "offset" || cleanType === "digital" || cleanType === "flex" ? (
              <OffsetShowcaseGrid categories={filteredCategories} />
            ) : (
              <CategoryGrid categories={filteredCategories} />
            )
          ) : (
            <div className="rounded-lg border border-dashed border-neutral-300 bg-white px-6 py-12 text-center">
              {isFiltering ? (
                <>
                  <p className="text-sm font-medium text-neutral-900">
 No products match "{searchTerm.trim()}"
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
 Check the spelling or try a shorter word.
                  </p>
                  <button
 type="button"
 onClick={() => setSearchTerm("")}
 className="mt-4 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
 Clear filter
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-neutral-900">
 No products in {activeService.name} yet
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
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