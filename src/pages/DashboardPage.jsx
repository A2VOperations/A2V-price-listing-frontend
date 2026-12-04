import React from "react";
import { Link } from "react-router-dom";
import {
  FiLayers,
  FiTag,
  FiBookOpen,
  FiMaximize2,
  FiArrowRight,
  FiAlertCircle,
} from "react-icons/fi";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import {
  PRINTING_SERVICES,
  filterCategoriesForService,
} from "@/constants/printingServices";

import offsetBg from "@/assets/images/services/offset-printing.jpg";
import digitalBg from "@/assets/images/services/digital-printing.jpg";
import miniOffsetBg from "@/assets/images/services/mini-offset-printing.jpg";
import flexBg from "@/assets/images/services/flex-printing.jpg";

const SERVICE_ICONS = {
  offset: FiLayers,
  digital: FiTag,
  "mini-offset": FiBookOpen,
  flex: FiMaximize2,
};

const SERVICE_BACKGROUNDS = {
  offset: offsetBg,
  digital: digitalBg,
  "mini-offset": miniOffsetBg,
  flex: flexBg,
};

export default function DashboardPage() {
  const { categories, loading, error, refreshData } = useData();
  const { isManagerOrAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-500">
          Loading printing divisions...
        </p>
      </div>
    );
  }

  if (error && categories.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center space-y-3 max-w-lg mx-auto my-12">
        <FiAlertCircle className="w-8 h-8 mx-auto text-red-500" />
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

  const getServiceMeta = (serviceId) => {
    const cats = filterCategoriesForService(categories, serviceId);
    const catCount = cats.length;

    switch (serviceId) {
      case "offset":
        return {
          badge: `${catCount} ${catCount === 1 ? "Category" : "Categories"}`,
          highlights: cats.slice(0, 4).map((c) => c.name),
          extraCount: Math.max(0, catCount - 4),
        };
      case "digital":
        return {
          badge:
            catCount > 0
              ? `1 Calculator • ${catCount} ${catCount === 1 ? "Category" : "Categories"}`
              : "1 Calculator",
          highlights: [
            "Stickers & Labels (12×18 & 13×19)",
            ...cats.slice(0, 3).map((c) => c.name),
          ],
          extraCount: Math.max(0, catCount - 3),
        };
      case "mini-offset":
        return {
          badge: isManagerOrAdmin
            ? `2 Calculators${catCount > 0 ? ` • ${catCount} Categories` : ""}`
            : `1 Calculator${catCount > 0 ? ` • ${catCount} Categories` : ""}`,
          highlights: [
            "Sales Bill Book Calculator",
            ...(isManagerOrAdmin ? ["Commercial & Admin Bill Book"] : []),
            ...cats.slice(0, 2).map((c) => c.name),
          ],
          extraCount: Math.max(0, catCount - 2),
        };
      case "flex":
        return {
          badge: `2 Calculators${catCount > 0 ? ` • ${catCount} Categories` : ""}`,
          highlights: [
            "Flex Board Framing & Print",
            "Standee Dashboard (Roll-Up, Iron, Hut)",
            ...cats.slice(0, 2).map((c) => c.name),
          ],
          extraCount: Math.max(0, catCount - 2),
        };
      default:
        return { badge: "", highlights: [], extraCount: 0 };
    }
  };

  return (
    <div className="space-y-6 mx-auto">
      {/* 2x2 Grid of the 4 Main Printing Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PRINTING_SERVICES.map((service) => {
          const Icon = SERVICE_ICONS[service.id] || FiLayers;
          const bgImage = SERVICE_BACKGROUNDS[service.id];
          const meta = getServiceMeta(service.id);

          return (
            <Link
              key={service.id}
              to={`/service/${service.slug}`}
              className={`group relative overflow-hidden rounded-2xl border border-slate-800 ${service.accentBorder} p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center min-h-80 bg-slate-900`}
            >
              {/* Background Machine Image */}
              {bgImage && (
                <img
                  src={bgImage}
                  alt={service.name}
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              )}

              {/* Dark Legibility Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-slate-900/65 group-hover:via-slate-950/70 transition-colors" />

              <div className="relative z-10 space-y-4">
                <div className="flex justify-center items-center gap-4">
                  <div className="flex justify-center items-center gap-3.5">
                    <div
                      className={`w-16 h-16 rounded-xl bg-white/10 backdrop-blur-md text-white flex items-center justify-center flex-shrink-0 border border-white/20`}
                    >
                      <Icon className="w-8 h-8" />
                    </div>
                    <div>
                      <h2 className="font-['Poppins',sans-serif] text-2xl sm:text-4xl font-extrabold text-white group-hover:text-orange-400 transition-colors">
                        {service.name}
                      </h2>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
