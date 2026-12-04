export const PRINTING_SERVICES = [
  {
    id: "offset",
    slug: "offset",
    name: "Offset Printing",
    shortName: "Offset",
    subtitle: "Commercial product catalogs, visiting cards, envelopes, files & pamphlets",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    accentBorder: "hover:border-orange-400",
    accentBg: "bg-orange-600",
    accentText: "text-orange-600",
    softBg: "bg-orange-50",
  },
  {
    id: "digital",
    slug: "digital",
    name: "Digital Printing",
    shortName: "Digital",
    subtitle: "Sticker & label sheet nesting calculator (12×18 & 13×19) and digital catalogs",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentBorder: "hover:border-indigo-400",
    accentBg: "bg-indigo-600",
    accentText: "text-indigo-600",
    softBg: "bg-indigo-50",
  },
  {
    id: "mini-offset",
    slug: "mini-offset",
    name: "Mini Offset Printing",
    shortName: "Mini Offset",
    subtitle: "Sales bill book & commercial offset bill book calculators",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentBorder: "hover:border-emerald-400",
    accentBg: "bg-emerald-600",
    accentText: "text-emerald-600",
    softBg: "bg-emerald-50",
  },
  {
    id: "flex",
    slug: "flex",
    name: "Flex Printing",
    shortName: "Flex",
    subtitle: "Flex board framing, standee dashboard & display hardware calculators",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    accentBorder: "hover:border-amber-400",
    accentBg: "bg-amber-600",
    accentText: "text-amber-700",
    softBg: "bg-amber-50",
  },
];

export const VALID_SERVICE_IDS = PRINTING_SERVICES.map((s) => s.id);

export function getServiceById(serviceId) {
  const clean = String(serviceId || "offset").toLowerCase().trim();
  return PRINTING_SERVICES.find((s) => s.id === clean) || PRINTING_SERVICES[0];
}

export function normalizeCategoryServiceType(category) {
  const raw = String(category?.serviceType || "offset").toLowerCase().trim();
  return VALID_SERVICE_IDS.includes(raw) ? raw : "offset";
}

// Standalone calculator slugs that have dedicated custom calculators instead of standard product pages
const CALCULATOR_ONLY_SLUGS = new Set([
  "flex-board",
  "stickers-labels",
  "stickers",
  "standie",
  "standee",
]);

export function filterCategoriesForService(categories = [], serviceId) {
  const target = VALID_SERVICE_IDS.includes(serviceId) ? serviceId : "offset";
  return categories.filter((c) => {
    const cService = normalizeCategoryServiceType(c);
    if (cService !== target) return false;
    // Prevent duplicate standalone calculator-only entries from cluttering standard Offset grid
    const slug = String(c.slug || c.id || "").toLowerCase();
    if (target === "offset" && CALCULATOR_ONLY_SLUGS.has(slug)) {
      return false;
    }
    return true;
  });
}
