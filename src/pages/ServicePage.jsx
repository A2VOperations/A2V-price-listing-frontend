import React, { useState, useMemo } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import {
  FiSearch,
  FiLayers,
  FiTag,
  FiBookOpen,
  FiMaximize2,
  FiTv,
  FiBox,
  FiArrowRight,
  FiGrid,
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

import flexImg from "@/assets/images/categories (14).webp";
import stickersImg from "@/assets/images/categories (9).webp";
import standieImg from "@/assets/images/luxury-standie.jpg";
import billBookImg from "@/assets/images/categories (8).webp";

// Preferred display order for Offset Printing categories
const OFFSET_CATEGORY_ORDER = [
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
];

export default function ServicePage() {
  const { serviceType } = useParams();
  const cleanType = String(serviceType || "").toLowerCase().trim();

  if (!VALID_SERVICE_IDS.includes(cleanType)) {
    return <Navigate to="/" replace />;
  }

  const { categories, loading, error, refreshData } = useData();
  const { isManagerOrAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const activeService = getServiceById(cleanType);

  const serviceCategories = useMemo(() => {
    const list = filterCategoriesForService(categories, cleanType);
    if (cleanType === "offset") {
      return [...list].sort((a, b) => {
        const indexA = OFFSET_CATEGORY_ORDER.indexOf(a.id || a.slug);
        const indexB = OFFSET_CATEGORY_ORDER.indexOf(b.id || b.slug);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return (a.name || "").localeCompare(b.name || "");
      });
    }
    return [...list].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [categories, cleanType]);

  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) return serviceCategories;
    const q = searchTerm.toLowerCase().trim();
    return serviceCategories.filter(
      (c) =>
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [serviceCategories, searchTerm]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-500">
          Loading {activeService.name}...
        </p>
      </div>
    );
  }

  if (error && categories.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center space-y-3 max-w-lg mx-auto my-12">
        <h3 className="text-base font-bold">Database Connection Error</h3>
        <p className="text-xs text-red-600">{error}</p>
        <button
          onClick={refreshData}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Service-specific calculators
  const getCalculatorsForService = () => {
    if (cleanType === "digital") {
      return [
        {
          id: "stickers-labels",
          slug: "stickers-labels",
          destination: "/calculators/stickers",
          name: "Stickers & Labels Calculator",
          image: stickersImg,
          badge: "12×18 & 13×19",
          description:
            "Custom die-cut paper, waterproof vinyl, and transparent sticker sheet nesting calculator.",
        },
      ];
    }

    if (cleanType === "mini-offset") {
      const items = [
        {
          id: "sales-bill-book",
          slug: "sales-bill-book",
          destination: "/calculators/sales-bill-book",
          name: "Bill Book (Sales Counter)",
          image: billBookImg,
          badge: "Sales Ready",
          description:
            "Fast customer quotations for A4, A5, 4.5×11 & Legal bill books with automated sheet rules & live admin rates.",
        },
      ];

      if (isManagerOrAdmin) {
        items.push({
          id: "bill-books",
          slug: "bill-books",
          destination: "/calculators/bill-books",
          name: "Admin & Commercial Bill Book",
          image: billBookImg,
          badge: "Admin & Manager",
          description:
            "Commercial Printing calculator for Bill Books, Receipt Books, Challans, Single/Multi-Ply with Mini Offset & Digital costing.",
        });
      }

      return items;
    }

    if (cleanType === "flex") {
      return [
        {
          id: "flex-board",
          slug: "flex-board",
          destination: "/calculators/flex-board",
          name: "Flex Board Calculator",
          image: flexImg,
          badge: "Frame / Sq.Ft",
          description:
            "Custom Flex Board printing & framing calculator with Iron/Wooden structure options, support rods, and fitting.",
        },
        {
          id: "standie",
          slug: "standie",
          destination: "/calculators/standee",
          name: "Standee Dashboard & Displays",
          image: standieImg,
          badge: "3 Models",
          description:
            "Portable Roll-Up Standees, Heavy-Duty MS Iron Frame Standees, and A-Frame Tent Easel Huts.",
        },
      ];
    }

    return [];
  };

  const calculators = getCalculatorsForService();

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: activeService.name }]} />

      {/* Service Header + Quick Switcher Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {activeService.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {activeService.subtitle}
            </p>
          </div>

          {serviceCategories.length > 0 && (
            <div className="relative max-w-xs w-full">
              <input
                type="text"
                placeholder={`Filter ${activeService.shortName.toLowerCase()} categories...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 focus:bg-white border border-slate-300 rounded-lg text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
              <FiSearch className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          )}
        </div>
      </div>

      {/* Calculators Section (Digital, Mini Offset, Flex) */}
      {calculators.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Price Calculators &amp; Displays
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              calculators.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2 max-w-4xl"
            } gap-5`}
          >
            {calculators.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>

          {/* Direct Standee Display Shortcuts for Flex Printing */}
          {cleanType === "flex" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Standee Display Models
                </h3>
                <Link
                  to="/calculators/standee"
                  className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1"
                >
                  Open Standee Dashboard <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Link
                  to="/calculators/standee?model=rollup"
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 transition-all flex items-center gap-3 group"
                >
                  <span className="p-2 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <FiTv className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Roll-Up Standee
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Aluminium Cassette (2.5 / 3 Ft)
                    </div>
                  </div>
                </Link>

                <Link
                  to="/calculators/standee?model=iron-frame"
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 transition-all flex items-center gap-3 group"
                >
                  <span className="p-2 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <FiBox className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Iron Frame Standee
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Heavy-Duty Welded MS Pipe
                    </div>
                  </div>
                </Link>

                <Link
                  to="/calculators/standee?model=hut"
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/40 transition-all flex items-center gap-3 group"
                >
                  <span className="p-2 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <FiLayers className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Standee Hut (A-Frame)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Dual-Sided Tent Display
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Product Categories Catalog for this Service */}
      {(cleanType === "offset" || serviceCategories.length > 0) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiGrid className="w-4 h-4 text-slate-600" />
              <h2 className="text-base font-bold text-slate-900">
                Product Categories ({filteredCategories.length})
              </h2>
            </div>
          </div>

          <CategoryGrid categories={filteredCategories} />
        </section>
      )}
    </div>
  );
}
