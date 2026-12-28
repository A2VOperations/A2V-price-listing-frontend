/**
 * Guided Requirement Rules for Digital Printing (Stickers, Labels & Card Sheets).
 *
 * Maps plain-English client requirements (Industry -> Product -> Use Case -> Feel)
 * to the exact sheet names stored in the backend database — WITHOUT hard-coding prices.
 *
 * IMPORTANT: Salespeople only see `clientLabel` and `reason`.
 * Raw `sheetType` names are shown exclusively to Admins.
 */

export const INDUSTRIES = [
  {
    id: "food_beverage",
    label: "Food & Beverages",
    sub: "Water, juice, bakery, spices, oil",
    icon: "FiCoffee",
    image: "/images/digital/industries/food-beverages.jpg",
    productIds: [
      "bottle_label",
      "jar_label",
      "box_pouch_label",
      "seal_sticker",
      "logo_sticker",
      "thank_you_card",
      "menu_card",
      "visiting_card",
    ],
  },
  {
    id: "cosmetics",
    label: "Cosmetics & Care",
    sub: "Creams, soaps, perfumes, hair oil",
    icon: "FiDroplet",
    image: "/images/digital/industries/cosmetics-care.jpg",
    productIds: [
      "bottle_label",
      "jar_label",
      "box_pouch_label",
      "seal_sticker",
      "logo_sticker",
      "thank_you_card",
      "visiting_card",
    ],
  },
  {
    id: "apparel_footwear",
    label: "Clothing & Footwear",
    sub: "Boutiques, shoes, bags, fashion",
    icon: "FiShoppingBag",
    image: "/images/digital/industries/clothing-footwear.jpg",
    productIds: [
      "hang_tag",
      "box_pouch_label",
      "logo_sticker",
      "seal_sticker",
      "barcode_label",
      "thank_you_card",
      "visiting_card",
    ],
  },
  {
    id: "restaurant_cafe",
    label: "Restaurants & Cafes",
    sub: "Cloud kitchens, cafes, sweet shops",
    icon: "FiAward",
    image: "/images/digital/industries/restaurants-cafes.jpg",
    productIds: [
      "menu_card",
      "seal_sticker",
      "logo_sticker",
      "bottle_label",
      "loyalty_card",
      "thank_you_card",
      "visiting_card",
    ],
  },
  {
    id: "pharma",
    label: "Pharmacy & Health",
    sub: "Medicines, supplements, clinics",
    icon: "FiHeart",
    image: "/images/digital/industries/pharmacy-health.jpg",
    productIds: [
      "bottle_label",
      "jar_label",
      "box_pouch_label",
      "barcode_label",
      "warning_sticker",
      "visiting_card",
    ],
  },
  {
    id: "gifts_events",
    label: "Gifts, Candles & Events",
    sub: "Weddings, hampers, decor, sweets",
    icon: "FiGift",
    image: "/images/digital/industries/gifts-events.jpg",
    productIds: [
      "gift_sticker",
      "invitation_card",
      "thank_you_card",
      "logo_sticker",
      "jar_label",
      "seal_sticker",
      "hang_tag",
      "visiting_card",
    ],
  },
  {
    id: "retail_packaging",
    label: "Retail & Packaging",
    sub: "Grocery, e-commerce, shipping",
    icon: "FiPackage",
    image: "/images/digital/industries/retail-packaging.webp",
    productIds: [
      "box_pouch_label",
      "barcode_label",
      "seal_sticker",
      "logo_sticker",
      "thank_you_card",
      "loyalty_card",
      "visiting_card",
    ],
  },
  {
    id: "education",
    label: "Education & Coaching",
    sub: "Schools, classes, libraries",
    icon: "FiBookOpen",
    image: "/images/digital/industries/education-coaching.jpg",
    productIds: [
      "id_cert_card",
      "logo_sticker",
      "warning_sticker",
      "visiting_card",
      "thank_you_card",
      "window_sticker",
    ],
  },
  {
    id: "corporate",
    label: "Corporate & Construction",
    sub: "Offices, real estate, builders",
    icon: "FiBriefcase",
    image: "/assets/images/categories (5).webp",
    productIds: [
      "visiting_card",
      "id_cert_card",
      "logo_sticker",
      "window_sticker",
      "warning_sticker",
      "thank_you_card",
    ],
  },
  {
    id: "electronics",
    label: "Electronics & Hardware",
    sub: "Gadgets, tools, appliances",
    icon: "FiCpu",
    image: "/assets/images/categories (17).webp",
    productIds: [
      "warning_sticker",
      "barcode_label",
      "box_pouch_label",
      "logo_sticker",
      "seal_sticker",
      "visiting_card",
    ],
  },
  {
    id: "other",
    label: "Other / General",
    sub: "Any other business type",
    icon: "FiGrid",
    image: "/images/digital/products/logo-sticker.jpg",
    productIds: [
      "bottle_label",
      "jar_label",
      "box_pouch_label",
      "logo_sticker",
      "seal_sticker",
      "visiting_card",
      "thank_you_card",
      "menu_card",
      "hang_tag",
      "invitation_card",
    ],
  },
];

export const BOTTLE_SUBTYPES = [
  {
    id: "water_bottle",
    label: "Water Bottle",
    sub: "Moisture & splash resistant",
    defaults: { env: "water_fridge", finish: "standard", lamination: "gloss" },
  },
  {
    id: "glass_bottle",
    label: "Glass Bottle",
    sub: "Clear, frosted, or waterproof",
    defaults: { env: "transparent", finish: "standard", lamination: "none" },
  },
  {
    id: "frozen_bottle",
    label: "Frozen / Fridge Bottle",
    sub: "Cold storage, ice & condensation",
    defaults: { env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "oil_bottle",
    label: "Oil / Sauce / Cosmetic Bottle",
    sub: "Oil & smudge proof",
    defaults: { env: "water_fridge", finish: "standard", lamination: "matte" },
  },
];

export const DIGITAL_PRODUCTS = [
  {
    id: "bottle_label",
    label: "Bottle Label",
    sub: "Water, glass, juice, oil or frozen bottles",
    category: "label",
    image: "/images/digital/products/bottle-label.jpg",
    hasSubtypes: true,
    suggestedSizes: [
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '2" × 6"', w: 6, h: 2 },
      { label: '2.5" × 5"', w: 5, h: 2.5 },
      { label: '1.5" × 4"', w: 4, h: 1.5 },
    ],
    defaults: {
      width: 4,
      height: 2,
      plotter: "rectangle",
      env: "water_fridge",
      finish: "standard",
      lamination: "matte",
    },
  },
  {
    id: "jar_label",
    label: "Jar / Container Label",
    sub: "Honey, jam, pickles, creams, candles",
    category: "label",
    image: "/images/digital/products/jar-label.jpg",
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
    ],
    defaults: {
      width: 3,
      height: 2,
      plotter: "rounded",
      env: "water_fridge",
      finish: "standard",
      lamination: "matte",
    },
  },
  {
    id: "box_pouch_label",
    label: "Box / Pouch Label",
    sub: "Product boxes, stand-up pouches, packets",
    category: "label",
    image: "/images/digital/industries/retail-packaging.webp",
    suggestedSizes: [
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
    ],
    defaults: {
      width: 4,
      height: 3,
      plotter: "rectangle",
      env: "dry",
      finish: "gloss_paper",
      lamination: "none",
    },
  },
  {
    id: "barcode_label",
    label: "MRP / Barcode Label",
    sub: "Small price tags, SKU & shipping labels",
    category: "label",
    image: "/images/digital/products/barcode-label.webp",
    suggestedSizes: [
      { label: '2" × 1"', w: 2, h: 1 },
      { label: '2" × 1.5"', w: 2, h: 1.5 },
      { label: '3" × 2"', w: 3, h: 2 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: {
      width: 2,
      height: 1.5,
      plotter: "rectangle",
      env: "dry",
      finish: "standard",
      lamination: "none",
    },
  },
  {
    id: "logo_sticker",
    label: "Logo / Promo Sticker",
    sub: "Brand stickers, bags, giveaways",
    category: "sticker",
    image: "/images/digital/products/logo-sticker.jpg",
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '3" × 3"', w: 3, h: 3 },
      { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
    ],
    defaults: {
      width: 2,
      height: 2,
      plotter: "round",
      env: "dry",
      finish: "gloss_paper",
      lamination: "none",
    },
  },
  {
    id: "gift_sticker",
    label: "Gift & Hamper Sticker",
    sub: "Gift boxes, sweet hampers, festive packs",
    category: "sticker",
    image: "/images/digital/industries/gifts-events.jpg",
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
      { label: '3" × 2"', w: 3, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: {
      width: 2.5,
      height: 2.5,
      plotter: "round",
      env: "dry",
      finish: "metallic",
      lamination: "none",
    },
  },
  {
    id: "seal_sticker",
    label: "Seal / Tamper Sticker",
    sub: "Food box seals, gift wraps, envelopes",
    category: "sticker",
    image: "/images/digital/products/stickers-labels-overview.jpg",
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1" × 3"', w: 3, h: 1 },
      { label: '1.5" × 3"', w: 3, h: 1.5 },
    ],
    defaults: {
      width: 1.5,
      height: 1.5,
      plotter: "round",
      env: "dry",
      finish: "standard",
      lamination: "none",
    },
  },
  {
    id: "warning_sticker",
    label: "Spec / Warning Sticker",
    sub: "Machinery, gadgets, instruction stickers",
    category: "sticker",
    image: "/images/digital/products/warning-stickers.webp",
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '3" × 2"', w: 3, h: 2 },
      { label: '4" × 3"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: {
      width: 3,
      height: 2,
      plotter: "rounded",
      env: "water_fridge",
      finish: "standard",
      lamination: "matte",
    },
  },
  {
    id: "window_sticker",
    label: "Glass / Window Sticker",
    sub: "Frosted or clear glass branding",
    category: "sticker",
    image: "/images/digital/products/window-sticker.jpg",
    suggestedSizes: [
      { label: '4" × 4"', w: 4, h: 4 },
      { label: '6" × 4"', w: 6, h: 4 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
    ],
    defaults: {
      width: 6,
      height: 4,
      plotter: "rectangle",
      env: "frosted",
      finish: "standard",
      lamination: "none",
    },
  },
  {
    id: "visiting_card",
    label: "Visiting / Business Card",
    sub: "Standard & premium business cards",
    category: "card",
    image: "/assets/images/categories (5).webp",
    suggestedSizes: [
      { label: 'Visiting Card (3.5" × 2")', w: 3.5, h: 2 },
      { label: 'Square Card (2.5" × 2.5")', w: 2.5, h: 2.5 },
      { label: 'Mini Card (3" × 2")', w: 3, h: 2 },
    ],
    defaults: {
      width: 3.5,
      height: 2,
      plotter: "none",
      printSide: "both",
      cardFeel: "premium_thick",
      lamination: "matte",
    },
  },
  {
    id: "thank_you_card",
    label: "Thank-You / Insert Card",
    sub: "E-commerce & parcel thank-you cards",
    category: "card",
    image: "/images/digital/products/thank-you-card.jpg",
    suggestedSizes: [
      { label: '4" × 6"', w: 6, h: 4 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: 'Visiting Card (3.5" × 2")', w: 3.5, h: 2 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
    ],
    defaults: {
      width: 4,
      height: 3,
      plotter: "none",
      printSide: "both",
      cardFeel: "standard",
      lamination: "none",
    },
  },
  {
    id: "menu_card",
    label: "Menu / Table Tent Card",
    sub: "Cafe, hotel & restaurant menus",
    category: "card",
    image: "/images/digital/industries/restaurants-cafes.jpg",
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: {
      width: 8.27,
      height: 5.83,
      plotter: "none",
      printSide: "both",
      cardFeel: "non_tearable",
      lamination: "matte",
    },
  },
  {
    id: "invitation_card",
    label: "Invitation / Greeting Card",
    sub: "Events, weddings, festive cards",
    category: "card",
    image: "/images/digital/products/invitation-card.jpg",
    suggestedSizes: [
      { label: '5" × 7"', w: 7, h: 5 },
      { label: '4" × 6"', w: 6, h: 4 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
    ],
    defaults: {
      width: 7,
      height: 5,
      plotter: "none",
      printSide: "both",
      cardFeel: "premium_thick",
      lamination: "none",
    },
  },
  {
    id: "hang_tag",
    label: "Hang / Price Tag",
    sub: "Clothing, footwear & gift tags",
    category: "card",
    image: "/images/digital/products/hang-tags.jpg",
    suggestedSizes: [
      { label: '2" × 3.5"', w: 2, h: 3.5 },
      { label: '2" × 4"', w: 2, h: 4 },
      { label: '2.5" × 3.5"', w: 2.5, h: 3.5 },
    ],
    defaults: {
      width: 2,
      height: 3.5,
      plotter: "rounded",
      printSide: "both",
      cardFeel: "premium_thick",
      lamination: "matte",
    },
  },
  {
    id: "loyalty_card",
    label: "Loyalty / Coupon Card",
    sub: "Punch cards, discount & offer cards",
    category: "card",
    image: "/assets/images/categories (16).webp",
    suggestedSizes: [
      { label: 'Visiting Card (3.5" × 2")', w: 3.5, h: 2 },
      { label: '4" × 3"', w: 4, h: 3 },
    ],
    defaults: {
      width: 3.5,
      height: 2,
      plotter: "none",
      printSide: "both",
      cardFeel: "standard",
      lamination: "none",
    },
  },
  {
    id: "id_cert_card",
    label: "ID / Certificate Card",
    sub: "Membership, student & award cards",
    category: "card",
    image: "/images/digital/products/id-certificate-card.jpg",
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: 'Visiting Card (3.5" × 2")', w: 3.5, h: 2 },
    ],
    defaults: {
      width: 3.5,
      height: 2,
      plotter: "none",
      printSide: "both",
      cardFeel: "non_tearable",
      lamination: "none",
    },
  },
];

export const STICKER_ENV_OPTIONS = [
  {
    id: "dry",
    label: "Dry & Indoor",
    sub: "Boxes, parcels, paper bags, books",
    image: "/assets/images/categories (13).webp",
  },
  {
    id: "water_fridge",
    label: "Water / Fridge / Oil",
    sub: "Bottles, cold storage, kitchens, outdoor",
    image: "/images/digital/products/bottle-label.jpg",
  },
  {
    id: "transparent",
    label: "Clear / See-Through",
    sub: "Shows bottle or product behind print",
    image: "/images/digital/products/jar-label.jpg",
  },
  {
    id: "frosted",
    label: "Frosted Glass Look",
    sub: "Matte blur finish on glass or jars",
    image: "/assets/images/categories (14).webp",
  },
];

export const STICKER_FINISH_OPTIONS = [
  {
    id: "standard",
    label: "Standard (Budget)",
    sub: "Best everyday value",
    image: "/assets/images/categories (1).webp",
  },
  {
    id: "gloss_paper",
    label: "Smooth & Bright",
    sub: "Sharper colors on dry surfaces",
    image: "/images/digital/products/logo-sticker.jpg",
  },
  {
    id: "mid_durable",
    label: "Stronger Grade",
    sub: "Better finish & durability for dry use",
    image: "/images/digital/products/stickers-labels-overview.jpg",
  },
  {
    id: "metallic",
    label: "Metallic / Luxury",
    sub: "Gold, silver, rainbow or gray",
    image: "/assets/images/categories (17).webp",
  },
];

export const METALLIC_OPTIONS = [
  {
    id: "silver",
    label: "Silver",
    sheetName: "SILVER SHEET",
    swatch: "from-slate-200 via-slate-100 to-slate-400",
    clientLabel: "Metallic Silver Finish",
    reason: "Reflective silver finish ideal for electronics, cosmetics & premium labels.",
  },
  {
    id: "golden",
    label: "Golden",
    sheetName: "GOLDEN SHEET",
    swatch: "from-amber-300 via-yellow-200 to-amber-500",
    clientLabel: "Metallic Gold Finish",
    reason: "Rich gold metallic finish ideal for sweets, gifting, weddings & luxury brands.",
  },
  {
    id: "rainbow",
    label: "Rainbow",
    sheetName: "RAINBOW METALLIC SHEET",
    swatch: "from-pink-300 via-sky-200 to-emerald-300",
    clientLabel: "Rainbow Metallic Finish",
    reason: "Eye-catching holographic rainbow sheen for promo stickers & special packaging.",
  },
  {
    id: "gray",
    label: "Gray",
    sheetName: "GRAY SHEET",
    swatch: "from-slate-400 via-slate-500 to-slate-600",
    clientLabel: "Specialty Gray Finish",
    reason: "Sleek modern gray base for minimalist branding & premium labels.",
  },
];

export const PRINT_SIDE_OPTIONS = [
  { id: "single", label: "Single Side", sub: "Print on front only" },
  { id: "both", label: "Both Sides", sub: "Front & back print" },
];

export const CARD_FEEL_OPTIONS = [
  {
    id: "standard",
    label: "Standard Card",
    sub: "Great value for everyday cards & inserts",
    image: "/assets/images/categories (11).webp",
  },
  {
    id: "light_fold",
    label: "Flexible / Fold-Friendly",
    sub: "Slightly lighter feel for folded prints",
    image: "/assets/images/categories (19).webp",
  },
  {
    id: "premium_thick",
    label: "Extra Thick & Premium",
    sub: "Stiff, high-end feel for visiting cards & tags",
    image: "/assets/images/categories (5).webp",
  },
  {
    id: "non_tearable",
    label: "Waterproof & Non-Tearable",
    sub: "Long-life, tear-proof for menus & IDs",
    image: "/assets/images/categories (16).webp",
  },
];

/**
 * Helper to match a backend sheet name case-insensitively.
 */
function findByExactName(rates, targetName) {
  const upper = targetName.trim().toUpperCase();
  return rates.find((r) => String(r.sheetType || "").trim().toUpperCase() === upper) || null;
}

/**
 * Resolves the best sheet type + plain-English client description from live backend rates.
 *
 * Returns:
 * - targetSheetType: exact backend sheetType string (ADMIN ONLY)
 * - clientMaterialLabel: plain-English material name (SAFE FOR SALESPERSON & PDF)
 * - reason: 1-line explanation of why this material fits the client's requirement
 * - lockedSheetSize: optional sheet size lock (e.g. "13x19" for NT 270 GSM)
 */
export function resolveRequirementRecommendation({
  category,
  env = "dry",
  finish = "standard",
  metallic = "silver",
  printSide = "single",
  cardFeel = "standard",
}) {
  if (category === "card") {
    const sideWord = printSide === "both" ? "Both Card" : "Single Card";
    const sideLabel = printSide === "both" ? "Both Sides" : "Single Side";

    if (cardFeel === "non_tearable") {
      return {
        targetSheetType: `NT 270 GSM (${sideWord})`,
        clientMaterialLabel: `Waterproof Non-Tearable Card (${sideLabel})`,
        reason: "Tear-proof & water-resistant — best for restaurant menus, ID cards & long-life tags.",
        lockedSheetSize: "13x19",
      };
    }
    if (cardFeel === "premium_thick") {
      return {
        targetSheetType: `400 GSM (${sideWord})`,
        clientMaterialLabel: `Extra Thick Premium Card (${sideLabel})`,
        reason: "Stiff, heavy-weight feel that makes visiting cards, invitations & hang tags feel high-end.",
        lockedSheetSize: null,
      };
    }
    if (cardFeel === "light_fold") {
      return {
        targetSheetType: `280 GSM (${sideWord})`,
        clientMaterialLabel: `Flexible Fold-Friendly Card (${sideLabel})`,
        reason: "Easy to fold cleanly without cracking — ideal for tent cards, sleeves & folded inserts.",
        lockedSheetSize: null,
      };
    }
    return {
      targetSheetType: `300 GSM (${sideWord})`,
      clientMaterialLabel: `Standard Quality Card (${sideLabel})`,
      reason: "Balanced thickness & best price for everyday cards, inserts, coupons & flyers.",
      lockedSheetSize: null,
    };
  }

  // Stickers & Labels
  if (finish === "metallic") {
    const chosen = METALLIC_OPTIONS.find((m) => m.id === metallic) || METALLIC_OPTIONS[0];
    return {
      targetSheetType: chosen.sheetName,
      clientMaterialLabel: chosen.clientLabel,
      reason: chosen.reason,
      lockedSheetSize: null,
    };
  }

  if (env === "transparent") {
    return {
      targetSheetType: "TP GUMMING SHEET",
      clientMaterialLabel: "Clear See-Through Film",
      reason: "Transparent background lets the glass bottle or product color show right through.",
      lockedSheetSize: null,
    };
  }

  if (env === "frosted") {
    return {
      targetSheetType: "TP GLASS BLUR GUMMING SHEET",
      clientMaterialLabel: "Frosted Glass Effect Film",
      reason: "Translucent matte blur finish designed for glass bottles, jars & window branding.",
      lockedSheetSize: null,
    };
  }

  if (env === "water_fridge") {
    return {
      targetSheetType: "(D) VENYL SHEET",
      clientMaterialLabel: "Waterproof & Cold-Storage Vinyl",
      reason: "Moisture, ice, oil & tear resistant — ideal for water bottles, fridge/frozen items & outdoor use.",
      lockedSheetSize: null,
    };
  }

  // Dry & Indoor
  if (finish === "mid_durable") {
    return {
      targetSheetType: "BETA SHEET",
      clientMaterialLabel: "Stronger-Grade Dry Sticker",
      reason: "Upgraded dry-use material with stronger finish & durability than standard paper.",
      lockedSheetSize: null,
    };
  }

  if (finish === "gloss_paper") {
    return {
      targetSheetType: "GUMMING MC SHEET",
      clientMaterialLabel: "Smooth Bright-Color Paper",
      reason: "Smooth mirror-coat surface gives sharper, brighter colors for boxes, pouches & parcels.",
      lockedSheetSize: null,
    };
  }

  return {
    targetSheetType: "NORMAL GUMMING SHEET",
    clientMaterialLabel: "Standard Economy Paper",
    reason: "Most economical option for dry indoor surfaces like shipping boxes, parcels & bags.",
    lockedSheetSize: null,
  };
}

/**
 * Finds the matching backend rate document for a given recommendation and preferred sheetSize.
 */
export function matchRateDocForRecommendation(sheetRates, category, sheetSize, targetSheetType) {
  const pool = sheetRates.filter(
    (r) => r.category === category && r.sheetSize === sheetSize,
  );
  if (pool.length === 0) return null;
  if (targetSheetType) {
    const exact = findByExactName(pool, targetSheetType);
    if (exact) return exact;
  }
  return pool[0];
}

/**
 * Given any raw backend sheetType string (for example when an Admin manually overrides),
 * return a safe salesperson-friendly label without exposing the internal sheet name.
 */
export function getSafeMaterialLabel(sheetType = "") {
  const upper = String(sheetType).toUpperCase();
  if (upper.includes("NT 270")) {
    return upper.includes("BOTH")
      ? "Waterproof Non-Tearable Card (Both Sides)"
      : "Waterproof Non-Tearable Card (Single Side)";
  }
  if (upper.includes("400 GSM")) {
    return upper.includes("BOTH")
      ? "Extra Thick Premium Card (Both Sides)"
      : "Extra Thick Premium Card (Single Side)";
  }
  if (upper.includes("300 GSM")) {
    return upper.includes("BOTH")
      ? "Standard Quality Card (Both Sides)"
      : "Standard Quality Card (Single Side)";
  }
  if (upper.includes("280 GSM")) {
    return upper.includes("BOTH")
      ? "Flexible Fold-Friendly Card (Both Sides)"
      : "Flexible Fold-Friendly Card (Single Side)";
  }
  if (upper.includes("RAINBOW")) return "Rainbow Metallic Finish";
  if (upper.includes("SILVER")) return "Metallic Silver Finish";
  if (upper.includes("GOLDEN")) return "Metallic Gold Finish";
  if (upper.includes("GRAY")) return "Specialty Gray Finish";
  if (upper.includes("GLASS BLUR")) return "Frosted Glass Effect Film";
  if (upper.includes("TP GUMMING")) return "Clear See-Through Film";
  if (upper.includes("VENYL") || upper.includes("VINYL")) return "Waterproof & Cold-Storage Vinyl";
  if (upper.includes("BETA")) return "Stronger-Grade Dry Sticker";
  if (upper.includes("MC")) return "Smooth Bright-Color Paper";
  if (upper.includes("NORMAL")) return "Standard Economy Paper";
  return "Recommended Print Material";
}
