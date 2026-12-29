/**
 * Guided Requirement Rules for Digital Printing (Stickers, Labels & Card Sheets).
 *
 * Maps plain-English client requirements (Industry -> Product -> Usage -> Material)
 * to the exact sheet names stored in the backend database — WITHOUT hard-coding prices.
 *
 * IMPORTANT: Salespeople only see plain-English labels and reasons.
 * Raw `sheetType` names are shown exclusively to Admins.
 */

const ALL_16_PRODUCT_IDS = [
  "food_packaging_boxes",
  "beverage_packaging",
  "food_wrapping",
  "logo_stickers",
  "product_info_labels",
  "bottle_jar_labels",
  "sealing_stickers",
  "specialty_labels",
  "promotional_stickers",
  "menu_promotional",
];

export const INDUSTRIES = [
  {
    id: "food_beverage",
    label: "Food & Beverages",
    sub: "Water, juice, bakery, spices, oil",
    icon: "FiCoffee",
    image: "/images/digital/industries/food-beverages.jpg",
    productIds: ALL_16_PRODUCT_IDS,
  },
  {
    id: "cosmetics",
    label: "Cosmetics & Care",
    sub: "Creams, soaps, perfumes, hair oil",
    icon: "FiDroplet",
    image: "/images/digital/industries/cosmetics-care.jpg",
    productIds: [
      "cos_bottle_packaging",
      "cos_jar_packaging",
      "cos_gift_packaging",
      "cos_product_labels",
      "cos_waterproof_stickers",
      "cos_branding_stickers",
      "cos_info_labels",
      "cos_security_sealing",
      "cos_promo_stickers",
    ],
  },
  {
    id: "apparel_footwear",
    label: "Clothing & Footwear",
    sub: "Boutiques, shoes, bags, fashion",
    icon: "FiShoppingBag",
    image: "/images/digital/industries/clothing-footwear.jpg",
    productIds: [
      "app_courier_packaging",
      "app_clothing_tags",
      "app_clothing_labels",
      "app_clothing_stickers",
      "app_footwear_labels",
      "app_branding_materials",
    ],
  },
  {
    id: "restaurant_cafe",
    label: "Restaurants & Cafes",
    sub: "Cloud kitchens, cafes, sweet shops",
    icon: "FiAward",
    image: "/images/digital/industries/restaurants-cafes.jpg",
    productIds: [
      "menu_promotional",
      "food_packaging_boxes",
      "food_wrapping",
      "sealing_stickers",
      "beverage_packaging",
      "logo_stickers",
      "promotional_stickers",
    ],
  },
  {
    id: "pharma",
    label: "Pharmacy & Health",
    sub: "Medicines, supplements, clinics",
    icon: "FiHeart",
    image: "/images/digital/industries/pharmacy-health.jpg",
    productIds: [
      "ph_pharma_labels",
      "ph_pharmacy_stickers",
      "ph_security_labels",
      "ph_supplement_packaging",
      "ph_hospital_printing",
      "ph_lab_labels",
      "ph_healthcare_branding",
    ],
  },
  {
    id: "gifts_events",
    label: "Gifts, Candles & Events",
    sub: "Weddings, hampers, decor, sweets",
    icon: "FiGift",
    image: "/images/digital/industries/gifts-events.jpg",
    productIds: [
      "ge_wedding_printing",
      "ge_candle_stickers",
      "ge_gift_stickers_tags",
      "ge_event_printing",
      "ge_event_stationery",
    ],
  },
  {
    id: "retail_packaging",
    label: "Retail & Packaging",
    sub: "Grocery, e-commerce, shipping",
    icon: "FiPackage",
    image: "/images/digital/industries/retail-packaging.webp",
    productIds: [
      "rp_packaging_stickers",
      "rp_price_barcode_labels",
      "rp_shipping_stickers",
      "rp_promotional_stickers",
      "rp_warehouse_labels",
      "rp_retail_branding",
    ],
  },
  {
    id: "education",
    label: "Education & Coaching",
    sub: "Schools, classes, libraries",
    icon: "FiBookOpen",
    image: "/images/digital/industries/education-coaching.jpg",
    productIds: [
      "edu_book_notebook_packaging",
      "edu_stickers",
      "edu_academic_stationery",
      "edu_admission_printing",
      "edu_certificates_awards",
      "edu_coaching_materials",
      "edu_branding",
      "edu_marketing_materials",
    ],
  },
  {
    id: "corporate",
    label: "Corporate & Construction",
    sub: "Offices, real estate, builders",
    icon: "FiBriefcase",
    image: "/assets/images/categories (5).webp",
    productIds: [
      "logo_stickers",
      "promotional_stickers",
      "specialty_labels",
      "menu_promotional",
      "sealing_stickers",
    ],
  },
  {
    id: "electronics",
    label: "Electronics & Hardware",
    sub: "Gadgets, tools, appliances",
    icon: "FiCpu",
    image: "/assets/images/categories (17).webp",
    productIds: [
      "product_info_labels",
      "food_packaging_boxes",
      "sealing_stickers",
      "logo_stickers",
      "specialty_labels",
      "promotional_stickers",
    ],
  },
  {
    id: "other",
    label: "Other / General",
    sub: "Any other business type",
    icon: "FiGrid",
    image: "/images/digital/products/logo-sticker.jpg",
    productIds: ALL_16_PRODUCT_IDS,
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
    id: "food_packaging_boxes",
    label: "Food Packaging Boxes",
    sub: "Pizza, cake, sweet, burger & tiffin box labels",
    category: "label",
    image: "/images/digital/products/food-packaging-boxes.jpg",
    step3Title: "Which food box do you need?",
    step3Prompt: "Pizza, burger, sandwich, cake, sweet, ya meal box?",
    usageOptions: [
      { id: "fpb_pizza", label: "Pizza boxes", sub: "Grease-resistant box seal & brand label", env: "water_fridge", finish: "standard" },
      { id: "fpb_burger", label: "Burger boxes", sub: "Oil & heat safe takeaway box sticker", env: "water_fridge", finish: "standard" },
      { id: "fpb_sandwich", label: "Sandwich boxes", sub: "Clean dry box label for cafes & delis", env: "dry", finish: "gloss_paper" },
      { id: "fpb_cake", label: "Cake boxes", sub: "Bright print label for bakery & cake boxes", env: "dry", finish: "gloss_paper" },
      { id: "fpb_sweet", label: "Sweet boxes", sub: "Vibrant label for festive & sweet boxes", env: "dry", finish: "gloss_paper" },
      { id: "fpb_meal", label: "Meal boxes", sub: "Durable oil & moisture-proof box label", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
    ],
    defaults: { width: 4, height: 3, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "beverage_packaging",
    label: "Beverage Packaging",
    sub: "Juice, cold brew, milk, shake & energy drink labels",
    category: "label",
    image: "/images/digital/products/beverage-packaging.jpg",
    step3Title: "Which beverage packaging do you need?",
    step3Prompt: "Paper cup, coffee cup, cup sleeve, juice bottle, water bottle, ya carton?",
    usageOptions: [
      { id: "bev_paper_cups", label: "Paper cups", sub: "Dry heat-safe logo sticker for cups", env: "dry", finish: "gloss_paper" },
      { id: "bev_coffee_cups", label: "Coffee cups", sub: "Condensation & splash resistant label", env: "water_fridge", finish: "standard" },
      { id: "bev_cup_sleeves", label: "Cup sleeves", sub: "Smooth bright branding sticker for sleeves", env: "dry", finish: "standard" },
      { id: "bev_juice_bottles", label: "Juice bottles", sub: "Waterproof chilled-bottle vinyl label", env: "water_fridge", finish: "standard" },
      { id: "bev_water_bottles", label: "Water bottle labels", sub: "100% waterproof & ice-bucket proof", env: "water_fridge", finish: "standard" },
      { id: "bev_cartons", label: "Beverage cartons", sub: "Smooth bright label for drink cartons", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '2" × 6"', w: 6, h: 2 },
      { label: '2.5" × 5"', w: 5, h: 2.5 },
    ],
    defaults: { width: 4, height: 2, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "gloss" },
  },
  {
    id: "food_wrapping",
    label: "Food Wrapping",
    sub: "Butter paper, burger/roll wrap & foil seal stickers",
    category: "sticker",
    image: "/images/digital/products/food-wrapping.jpg",
    step3Title: "Which food wrapping item do you need?",
    step3Prompt: "Burger wrap, sandwich wrap, butter paper, greaseproof, ya foil paper?",
    usageOptions: [
      { id: "fw_burger", label: "Burger wrapping paper", sub: "Oil & moisture resistant seal sticker", env: "water_fridge", finish: "standard" },
      { id: "fw_sandwich", label: "Sandwich wrapping paper", sub: "Clean dry wrap seal for delis & cafes", env: "dry", finish: "standard" },
      { id: "fw_butter", label: "Butter paper", sub: "Grease-safe sticker for butter paper wraps", env: "water_fridge", finish: "standard" },
      { id: "fw_grease", label: "Greaseproof paper", sub: "Smudge-proof vinyl seal for oily food", env: "water_fridge", finish: "standard" },
      { id: "fw_foil", label: "Foil paper", sub: "Strong-grip seal for aluminium foil wraps", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1" × 3"', w: 3, h: 1 },
      { label: '1.5" × 3"', w: 3, h: 1.5 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "water_fridge", finish: "standard", lamination: "none" },
  },
  {
    id: "logo_stickers",
    label: "Logo Stickers",
    sub: "Brand stickers, bags, boxes & giveaways",
    category: "sticker",
    image: "/images/digital/products/logo-stickers.jpg",
    step3Title: "Which logo sticker do you need?",
    step3Prompt: "Round, square, die-cut shape, ya transparent logo sticker?",
    usageOptions: [
      { id: "logo_round", label: "Round logo stickers", sub: "Smooth bright circular brand stickers", env: "dry", finish: "gloss_paper" },
      { id: "logo_square", label: "Square logo stickers", sub: "Clean crisp square stickers for packs", env: "dry", finish: "gloss_paper" },
      { id: "logo_diecut", label: "Die-cut stickers", sub: "Durable waterproof custom-shape stickers", env: "water_fridge", finish: "standard" },
      { id: "logo_transparent", label: "Transparent logo stickers", sub: "Clear background logo with no white edge", env: "transparent", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '3" × 3"', w: 3, h: 3 },
      { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "product_info_labels",
    label: "Product Information Labels",
    sub: "Ingredients, FSSAI, nutrition, MRP & expiry labels",
    category: "label",
    image: "/images/digital/products/product-info-labels.jpg",
    step3Title: "Which product info label do you need?",
    step3Prompt: "Ingredients, nutrition, barcode, MRP, mfg date, ya expiry date label?",
    usageOptions: [
      { id: "pil_ingredients", label: "Ingredients labels", sub: "Crisp fine-text print for ingredient lists", env: "dry", finish: "gloss_paper" },
      { id: "pil_nutrition", label: "Nutrition labels", sub: "Sharp mirror-coat print for tables", env: "dry", finish: "gloss_paper" },
      { id: "pil_barcode", label: "Barcode labels", sub: "Economy clean-scan barcode stickers", env: "dry", finish: "standard" },
      { id: "pil_mrp", label: "MRP labels", sub: "Budget price & batch sticker sheet", env: "dry", finish: "standard" },
      { id: "pil_mfg", label: "Manufacturing date labels", sub: "Clear writable / printed mfg date label", env: "dry", finish: "standard" },
      { id: "pil_expiry", label: "Expiry date labels", sub: "High-contrast expiry & best-before label", env: "dry", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '2" × 1.5"', w: 2, h: 1.5 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: { width: 3, height: 2, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "bottle_jar_labels",
    label: "Bottle & Jar Labels",
    sub: "Water, glass, frozen, oil bottles & jars",
    category: "label",
    image: "/images/digital/products/bottle-jar-labels.jpg",
    hasSubtypes: true,
    step3Title: "Which bottle or jar label do you need?",
    step3Prompt: "Water, juice, sauce bottle, ya honey, pickle, jam jar?",
    usageOptions: [
      { id: "bj_water", label: "Water bottle labels", sub: "100% waterproof & condensation-proof vinyl", env: "water_fridge", finish: "standard" },
      { id: "bj_juice", label: "Juice bottle labels", sub: "Chilled, fridge & ice-bucket resistant vinyl", env: "water_fridge", finish: "standard" },
      { id: "bj_sauce", label: "Sauce bottle labels", sub: "Oil, grease & smudge-proof bottle label", env: "water_fridge", finish: "standard" },
      { id: "bj_honey", label: "Honey jar labels", sub: "Clear or moisture-safe glass jar label", env: "transparent", finish: "standard" },
      { id: "bj_pickle", label: "Pickle jar labels", sub: "Oil & spice-stain proof vinyl jar label", env: "water_fridge", finish: "standard" },
      { id: "bj_jam", label: "Jam jar labels", sub: "Fridge-safe bright label for glass jam jars", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '2" × 6"', w: 6, h: 2 },
      { label: '2.5" × 5"', w: 5, h: 2.5 },
      { label: '3" × 2"', w: 3, h: 2 },
    ],
    defaults: { width: 4, height: 2, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "sealing_stickers",
    label: "Sealing Stickers",
    sub: "Food box seals, tamper seals, wraps & envelopes",
    category: "sticker",
    image: "/images/digital/products/sealing-stickers.jpg",
    step3Title: "Which sealing sticker do you need?",
    step3Prompt: "Box sealing, tamper-evident, packaging closure, ya thank-you sticker?",
    usageOptions: [
      { id: "seal_box", label: "Box sealing stickers", sub: "Economy crisp seal for bakery & gift boxes", env: "dry", finish: "standard" },
      { id: "seal_tamper", label: "Tamper-evident stickers", sub: "Strong-grip security seal for food delivery", env: "water_fridge", finish: "standard" },
      { id: "seal_closure", label: "Packaging closure stickers", sub: "Smooth bright seal for pouches & wraps", env: "dry", finish: "gloss_paper" },
      { id: "seal_thankyou", label: "Thank-you stickers", sub: "Bright custom brand thank-you seals", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1" × 3"', w: 3, h: 1 },
      { label: '1.5" × 3"', w: 3, h: 1.5 },
    ],
    defaults: { width: 1.5, height: 1.5, plotter: "round", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "specialty_labels",
    label: "Specialty Labels",
    sub: "Gold/silver foil, rainbow, frosted & clear labels",
    category: "label",
    image: "/images/digital/products/specialty-labels.jpg",
    step3Title: "Which specialty label do you need?",
    step3Prompt: "Waterproof, transparent, metallic foil, matte, ya glossy label?",
    usageOptions: [
      { id: "sl_waterproof", label: "Waterproof labels", sub: "Moisture, fridge, oil & tear-proof vinyl", env: "water_fridge", finish: "standard" },
      { id: "sl_transparent", label: "Transparent labels", sub: "Clear see-through film for glass & bottles", env: "transparent", finish: "standard" },
      { id: "sl_metallic", label: "Metallic foil labels", sub: "Gold, silver, rainbow or gray luxury sheen", env: "dry", finish: "metallic" },
      { id: "sl_matte", label: "Matte labels", sub: "Smooth glare-free frosted/matte finish", env: "frosted", finish: "standard" },
      { id: "sl_glossy", label: "Glossy labels", sub: "Bright mirror-coat glossy color print", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["metallic"],
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
      { label: '3" × 4"', w: 4, h: 3 },
    ],
    defaults: { width: 2.5, height: 2.5, plotter: "round", env: "dry", finish: "metallic", lamination: "none" },
  },
  {
    id: "promotional_stickers",
    label: "Promotional Stickers",
    sub: "Offers, discounts, QR codes & combo stickers",
    category: "sticker",
    image: "/images/digital/products/promotional-stickers.jpg",
    step3Title: "Which promotional sticker do you need?",
    step3Prompt: "New product, discount, offer, best seller, ya QR code sticker?",
    usageOptions: [
      { id: "ps_new", label: "New product stickers", sub: "Bright eye-catching launch sticker", env: "dry", finish: "gloss_paper" },
      { id: "ps_discount", label: "Discount stickers", sub: "Best budget sheet for sale price tags", env: "dry", finish: "standard" },
      { id: "ps_offer", label: "Offer stickers", sub: "Crisp combo & festive offer stickers", env: "dry", finish: "gloss_paper" },
      { id: "ps_bestseller", label: "Best Seller stickers", sub: "Premium gold/silver/metallic highlight seal", env: "dry", finish: "metallic" },
      { id: "ps_qr", label: "QR code stickers", sub: "Waterproof smudge-proof scan-ready vinyl", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '3" × 2"', w: 3, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "menu_promotional",
    label: "Menu & Promotional",
    sub: "Cafe menus, table tents, inserts & promo cards",
    category: "card",
    image: "/images/digital/products/menu-promotional.jpg",
    step3Title: "Which menu or promo card do you need?",
    step3Prompt: "Menu cards, table tents, flyers, ya promotional posters?",
    usageOptions: [
      { id: "mp_menu", label: "Menu cards", sub: "Washable waterproof non-tearable menu", cardFeel: "non_tearable" },
      { id: "mp_tent", label: "Table tents", sub: "Fold-friendly card for table stands", cardFeel: "light_fold" },
      { id: "mp_flyers", label: "Flyers", sub: "Best budget card sheet for bulk flyers", cardFeel: "standard" },
      { id: "mp_posters", label: "Promotional posters", sub: "Thick rigid print for shop walls & offers", cardFeel: "premium_thick" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: { width: 8.27, height: 5.83, plotter: "none", printSide: "both", cardFeel: "non_tearable", lamination: "matte" },
  },

  /* -------------------- Cosmetics & Care 9-Item Set -------------------- */
  {
    id: "cos_bottle_packaging",
    label: "Bottle Packaging",
    sub: "Serum, lotion, toner, spray & essential oil bottles",
    category: "label",
    image: "/images/digital/cosmetics/bottle-packaging.jpg",
    step3Title: "Which cosmetic bottle label do you need?",
    step3Prompt: "Serum, lotion, toner, spray, ya essential oil bottle?",
    usageOptions: [
      { id: "cbt_serum", label: "Serum bottles", sub: "Oil & dropper-drip resistant vinyl label", env: "water_fridge", finish: "standard" },
      { id: "cbt_lotion", label: "Lotion bottles", sub: "Waterproof wrap label for daily handling", env: "water_fridge", finish: "standard" },
      { id: "cbt_toner", label: "Toner bottles", sub: "Clear or frosted glass-ready bottle label", env: "transparent", finish: "standard" },
      { id: "cbt_spray", label: "Spray bottles", sub: "Moisture & splash-proof vinyl label", env: "water_fridge", finish: "standard" },
      { id: "cbt_essential_oil", label: "Essential oil bottles", sub: "Oil-proof small wrap label for amber bottles", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 3"', w: 3, h: 1.5 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '2.5" × 5"', w: 5, h: 2.5 },
      { label: '3" × 4"', w: 4, h: 3 },
    ],
    defaults: { width: 3, height: 1.5, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "cos_jar_packaging",
    label: "Jar Packaging",
    sub: "Face cream, body butter, hair mask, scrub & lip balm jars",
    category: "label",
    image: "/images/digital/cosmetics/jar-packaging.jpg",
    step3Title: "Which cosmetic jar label do you need?",
    step3Prompt: "Face cream, body butter, hair mask, scrub, ya lip balm jar?",
    usageOptions: [
      { id: "cj_face_cream", label: "Face cream jars", sub: "Frosted/matte or oil-safe cream jar label", env: "frosted", finish: "standard" },
      { id: "cj_body_butter", label: "Body butter jars", sub: "Oil & grease resistant vinyl jar label", env: "water_fridge", finish: "standard" },
      { id: "cj_hair_mask", label: "Hair mask jars", sub: "Shower & bathroom-proof waterproof label", env: "water_fridge", finish: "standard" },
      { id: "cj_scrub", label: "Scrub jars", sub: "Waterproof & smudge-proof tub label", env: "water_fridge", finish: "standard" },
      { id: "cj_lip_balm", label: "Lip balm jars", sub: "Tiny oil-resistant lid & wrap label", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 2"', w: 3, h: 2 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "cos_gift_packaging",
    label: "Gift Packaging",
    sub: "Beauty gift, skincare combo, subscription & hamper boxes",
    category: "label",
    image: "/images/digital/cosmetics/gift-packaging.jpg",
    step3Title: "Which beauty gift pack do you need?",
    step3Prompt: "Beauty gift boxes, skincare combo, subscription, ya cosmetic hamper box?",
    usageOptions: [
      { id: "cg_beauty", label: "Beauty gift boxes", sub: "Luxury metallic finish for gift boxes", env: "dry", finish: "metallic" },
      { id: "cg_combo", label: "Skincare combo boxes", sub: "Smooth bright label for combo kits", env: "dry", finish: "gloss_paper" },
      { id: "cg_sub", label: "Subscription boxes", sub: "Durable dry box label for monthly shipping", env: "dry", finish: "mid_durable" },
      { id: "cg_hamper", label: "Cosmetic hamper boxes", sub: "Premium seal/label for festive hampers", env: "dry", finish: "metallic" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 4"', w: 4, h: 4 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: { width: 3, height: 4, plotter: "rectangle", env: "dry", finish: "metallic", lamination: "none" },
  },
  {
    id: "cos_product_labels",
    label: "Product Labels",
    sub: "Face wash, serum, moisturizer, shampoo & lotion labels",
    category: "label",
    image: "/images/digital/cosmetics/product-labels.jpg",
    step3Title: "Which cosmetic product label do you need?",
    step3Prompt: "Face wash, serum, moisturizer, shampoo, ya lotion label?",
    usageOptions: [
      { id: "cpl_facewash", label: "Face wash labels", sub: "Waterproof bathroom-ready vinyl label", env: "water_fridge", finish: "standard" },
      { id: "cpl_serum", label: "Serum labels", sub: "Oil-proof small wrap label for droppers", env: "water_fridge", finish: "standard" },
      { id: "cpl_moisturizer", label: "Moisturizer labels", sub: "Smudge-proof smooth bottle/tube label", env: "water_fridge", finish: "standard" },
      { id: "cpl_shampoo", label: "Shampoo labels", sub: "100% shower & moisture-proof vinyl", env: "water_fridge", finish: "standard" },
      { id: "cpl_lotion", label: "Lotion labels", sub: "Waterproof & oil-resistant bottle wrap", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '2" × 6"', w: 6, h: 2 },
      { label: '2.5" × 5"', w: 5, h: 2.5 },
    ],
    defaults: { width: 4, height: 2, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "cos_waterproof_stickers",
    label: "Waterproof Stickers",
    sub: "Waterproof, oil-resistant, bathroom & vinyl stickers",
    category: "sticker",
    image: "/images/digital/cosmetics/waterproof-stickers.jpg",
    step3Title: "Which waterproof sticker do you need?",
    step3Prompt: "Waterproof bottle, oil-resistant, bathroom product, ya vinyl sticker?",
    usageOptions: [
      { id: "cw_bottle", label: "Waterproof bottle labels", sub: "100% water & splash-proof vinyl", env: "water_fridge", finish: "standard" },
      { id: "cw_oil", label: "Oil-resistant stickers", sub: "Won't peel or smear with oils & serums", env: "water_fridge", finish: "standard" },
      { id: "cw_bathroom", label: "Bathroom product labels", sub: "Steam, shower & humidity proof vinyl", env: "water_fridge", finish: "standard" },
      { id: "cw_vinyl", label: "Vinyl stickers", sub: "Durable tear-proof waterproof vinyl", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 3, height: 2, plotter: "rounded", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "cos_branding_stickers",
    label: "Branding Stickers",
    sub: "Round logo, gold/silver foil, die-cut & clear stickers",
    category: "sticker",
    image: "/images/digital/cosmetics/branding-stickers.jpg",
    step3Title: "Which branding sticker do you need?",
    step3Prompt: "Round logo, gold foil, silver foil, die-cut, ya transparent logo sticker?",
    usageOptions: [
      { id: "cbr_round", label: "Round logo stickers", sub: "Smooth bright circular brand sticker", env: "dry", finish: "gloss_paper" },
      { id: "cbr_gold", label: "Gold foil stickers", sub: "Luxury metallic gold finish", env: "dry", finish: "metallic", metallic: "golden" },
      { id: "cbr_silver", label: "Silver foil stickers", sub: "Sleek metallic silver finish", env: "dry", finish: "metallic", metallic: "silver" },
      { id: "cbr_diecut", label: "Die-cut stickers", sub: "Durable waterproof custom-shape sticker", env: "water_fridge", finish: "standard" },
      { id: "cbr_transparent", label: "Transparent logo stickers", sub: "Clear see-through background logo", env: "transparent", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2.5" × 2.5"', w: 2.5, h: 2.5 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "cos_info_labels",
    label: "Information Labels",
    sub: "Ingredients, usage instructions, batch no., MRP & barcode",
    category: "label",
    image: "/images/digital/cosmetics/information-labels.jpg",
    step3Title: "Which information label do you need?",
    step3Prompt: "Ingredients, usage instructions, batch number, MRP, ya barcode label?",
    usageOptions: [
      { id: "ci_ingredients", label: "Ingredients labels", sub: "Crisp fine-text print for INCI ingredients", env: "dry", finish: "gloss_paper" },
      { id: "ci_usage", label: "Usage instruction labels", sub: "Clear readable how-to-use back label", env: "dry", finish: "gloss_paper" },
      { id: "ci_batch", label: "Batch number labels", sub: "Economy batch & manufacturing label", env: "dry", finish: "standard" },
      { id: "ci_mrp", label: "MRP labels", sub: "Budget price sticker sheet", env: "dry", finish: "standard" },
      { id: "ci_barcode", label: "Barcode labels", sub: "High-contrast scan-ready barcode label", env: "dry", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '2" × 1.5"', w: 2, h: 1.5 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: { width: 3, height: 2, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "cos_security_sealing",
    label: "Security & Sealing",
    sub: "Tamper-proof, holographic, void & box sealing stickers",
    category: "sticker",
    image: "/images/digital/cosmetics/security-sealing.jpg",
    step3Title: "Which security or sealing sticker do you need?",
    step3Prompt: "Tamper-proof, holographic, void, ya box sealing sticker?",
    usageOptions: [
      { id: "cs_tamper", label: "Tamper-proof stickers", sub: "Strong-grip security seal vinyl", env: "water_fridge", finish: "standard" },
      { id: "cs_holo", label: "Holographic stickers", sub: "Rainbow metallic anti-fake sheen", env: "dry", finish: "metallic", metallic: "rainbow" },
      { id: "cs_void", label: "Void stickers", sub: "Specialty silver/gray security label", env: "dry", finish: "metallic", metallic: "silver" },
      { id: "cs_box_seal", label: "Box sealing stickers", sub: "Economy closure sticker for cosmetic boxes", env: "dry", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1" × 1"', w: 1, h: 1 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '1" × 3"', w: 3, h: 1 },
      { label: '2" × 2"', w: 2, h: 2 },
    ],
    defaults: { width: 1.5, height: 1.5, plotter: "round", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "cos_promo_stickers",
    label: "Promotional Stickers",
    sub: "Thank-you, new launch, discount, QR code & offer stickers",
    category: "sticker",
    image: "/images/digital/cosmetics/promotional-stickers.jpg",
    step3Title: "Which promotional sticker do you need?",
    step3Prompt: "Thank-you, new launch, discount, QR code, ya offer sticker?",
    usageOptions: [
      { id: "cpm_thankyou", label: "Thank-you stickers", sub: "Bright smooth seal for skincare parcels", env: "dry", finish: "gloss_paper" },
      { id: "cpm_launch", label: "New launch stickers", sub: "Eye-catching metallic highlight sticker", env: "dry", finish: "metallic" },
      { id: "cpm_discount", label: "Discount stickers", sub: "Best budget sticker for sales & combos", env: "dry", finish: "standard" },
      { id: "cpm_qr", label: "QR code stickers", sub: "Waterproof smudge-proof scan-ready vinyl", env: "water_fridge", finish: "standard" },
      { id: "cpm_offer", label: "Offer stickers", sub: "Crisp bright sticker for festive offers", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '3" × 2"', w: 3, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },

  /* -------------------- Clothing & Footwear 6-Item Set -------------------- */
  {
    id: "app_courier_packaging",
    label: "Courier Packaging",
    sub: "Poly mailers, garment bags & zip-lock bags",
    category: "label",
    image: "/images/digital/clothing/courier-packaging.jpg",
    step3Title: "Which courier bag label do you need?",
    step3Prompt: "Poly mailers, garment bags, ya zip-lock courier bags?",
    usageOptions: [
      { id: "acp_poly", label: "Poly Mailers", sub: "Waterproof shipping & brand label for couriers", env: "water_fridge", finish: "standard" },
      { id: "acp_garment", label: "Garment Bags", sub: "Clear or moisture-safe protective bag sticker", env: "transparent", finish: "standard" },
      { id: "acp_ziplock", label: "Zip-lock", sub: "Clean smooth brand & size sticker for zip bags", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 4, height: 6, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "none" },
  },
  {
    id: "app_clothing_tags",
    label: "Clothing Tags",
    sub: "Hang tags, price tags & size tags",
    category: "card",
    image: "/images/digital/clothing/clothing-tags.jpg",
    step3Title: "Which clothing tag do you need?",
    step3Prompt: "Hang tags, price tags, ya size tags?",
    usageOptions: [
      { id: "act_hang", label: "Hang Tags", sub: "Thick rigid premium card for boutique hang tags", cardFeel: "premium_thick" },
      { id: "act_price", label: "Price Tags", sub: "Standard budget card for bulk retail price tags", cardFeel: "standard" },
      { id: "act_size", label: "Size Tags", sub: "Non-tearable long-life tag for garments", cardFeel: "non_tearable" },
    ],
    suggestedSizes: [
      { label: '2" × 3.5"', w: 2, h: 3.5 },
      { label: '2" × 4"', w: 2, h: 4 },
      { label: '1.5" × 3"', w: 1.5, h: 3 },
      { label: '2.5" × 3.5"', w: 2.5, h: 3.5 },
    ],
    defaults: { width: 2, height: 3.5, plotter: "rounded", printSide: "both", cardFeel: "premium_thick", lamination: "matte" },
  },
  {
    id: "app_clothing_labels",
    label: "Clothing Labels",
    sub: "Neck, woven, wash care & fabric labels",
    category: "label",
    image: "/images/digital/clothing/clothing-labels.jpg",
    step3Title: "Which clothing label do you need?",
    step3Prompt: "Neck labels, woven, wash care, ya fabric labels?",
    usageOptions: [
      { id: "acl_neck", label: "Neck", sub: "Smooth fine-text brand & size label", env: "dry", finish: "gloss_paper" },
      { id: "acl_woven", label: "Woven", sub: "Stronger-grade premium brand label reference", env: "dry", finish: "mid_durable" },
      { id: "acl_washcare", label: "Wash Care", sub: "Waterproof smudge-proof care instruction label", env: "water_fridge", finish: "standard" },
      { id: "acl_fabric", label: "Fabric", sub: "Durable matte/vinyl-grade apparel label", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '1" × 2"', w: 2, h: 1 },
      { label: '1.5" × 2.5"', w: 2.5, h: 1.5 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '1" × 3"', w: 3, h: 1 },
    ],
    defaults: { width: 2, height: 1, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "none" },
  },
  {
    id: "app_clothing_stickers",
    label: "Clothing Stickers",
    sub: "Logo, barcode, size & sale stickers",
    category: "sticker",
    image: "/images/digital/clothing/clothing-stickers.jpg",
    step3Title: "Which clothing sticker do you need?",
    step3Prompt: "Logo, barcode, size, ya sale sticker?",
    usageOptions: [
      { id: "acs_logo", label: "Logo", sub: "Smooth bright circular/square brand sticker", env: "dry", finish: "gloss_paper" },
      { id: "acs_barcode", label: "Barcode", sub: "Crisp scan-ready economy barcode sheet", env: "dry", finish: "standard" },
      { id: "acs_size", label: "Size", sub: "Small round S/M/L/XL size sticker sheet", env: "dry", finish: "standard" },
      { id: "acs_sale", label: "Sale", sub: "Bright high-contrast discount & offer sticker", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1" × 1"', w: 1, h: 1 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 1"', w: 2, h: 1 },
      { label: '2" × 2"', w: 2, h: 2 },
    ],
    defaults: { width: 1.5, height: 1.5, plotter: "round", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "app_footwear_labels",
    label: "Footwear Labels",
    sub: "Size, MRP, barcode & model number labels",
    category: "label",
    image: "/images/digital/clothing/footwear-labels.jpg",
    step3Title: "Which footwear label do you need?",
    step3Prompt: "Size, MRP, barcode, ya model number label?",
    usageOptions: [
      { id: "afl_size", label: "Size", sub: "Clean crisp shoe size label (UK/EU/US)", env: "dry", finish: "standard" },
      { id: "afl_mrp", label: "MRP", sub: "Best budget MRP box-side sticker sheet", env: "dry", finish: "standard" },
      { id: "afl_barcode", label: "Barcode", sub: "High-contrast scan-ready box barcode", env: "dry", finish: "standard" },
      { id: "afl_model", label: "Model Number", sub: "Stronger-grade SKU & color/model label", env: "dry", finish: "mid_durable" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '2" × 1"', w: 2, h: 1 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 2"', w: 4, h: 2 },
    ],
    defaults: { width: 3, height: 2, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "app_branding_materials",
    label: "Branding Materials",
    sub: "Thank-you cards, inserts & loyalty cards",
    category: "card",
    image: "/images/digital/clothing/branding-materials.jpg",
    step3Title: "Which branding card do you need?",
    step3Prompt: "Thank-you cards, inserts, ya loyalty cards?",
    usageOptions: [
      { id: "abm_thankyou", label: "Thank-you Cards", sub: "Thick premium card for parcel unboxing", cardFeel: "premium_thick" },
      { id: "abm_inserts", label: "Inserts", sub: "Best budget card sheet for care/brand inserts", cardFeel: "standard" },
      { id: "abm_loyalty", label: "Loyalty Cards", sub: "Stiff reusable wallet card for repeat buyers", cardFeel: "premium_thick" },
    ],
    suggestedSizes: [
      { label: '3.5" × 2"', w: 3.5, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
    ],
    defaults: { width: 4, height: 3, plotter: "none", printSide: "both", cardFeel: "standard", lamination: "none" },
  },

  /* -------------------- Pharmacy & Health 7-Item Set -------------------- */
  {
    id: "ph_pharma_labels",
    label: "Pharmaceutical Labels",
    sub: "Bottle, strip & ointment labels",
    category: "label",
    image: "/images/digital/pharma/pharmaceutical-labels.jpg",
    step3Title: "Which pharmaceutical label do you need?",
    step3Prompt: "Bottle, strip, ya ointment label?",
    usageOptions: [
      { id: "ppl_bottle", label: "Bottle Labels", sub: "Waterproof smudge-proof syrup/drop bottle wrap", env: "water_fridge", finish: "standard" },
      { id: "ppl_strip", label: "Strip Labels", sub: "Compact sharp-text sticker for blister strips", env: "dry", finish: "standard" },
      { id: "ppl_ointment", label: "Ointment Labels", sub: "Oil & moisture-proof tube/jar label", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '1.5" × 3"', w: 3, h: 1.5 },
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '2.5" × 5"', w: 5, h: 2.5 },
      { label: '3" × 4"', w: 4, h: 3 },
    ],
    defaults: { width: 3, height: 1.5, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "ph_pharmacy_stickers",
    label: "Pharmacy Stickers",
    sub: "Barcode, MRP, batch & expiry stickers",
    category: "sticker",
    image: "/images/digital/pharma/pharmacy-stickers.jpg",
    step3Title: "Which pharmacy sticker do you need?",
    step3Prompt: "Barcode, MRP, batch, ya expiry sticker?",
    usageOptions: [
      { id: "pps_barcode", label: "Barcode", sub: "High-contrast scan-ready economy sheet", env: "dry", finish: "standard" },
      { id: "pps_mrp", label: "MRP", sub: "Best budget MRP price sticker sheet", env: "dry", finish: "standard" },
      { id: "pps_batch", label: "Batch", sub: "Crisp batch number sticker for cartons", env: "dry", finish: "standard" },
      { id: "pps_expiry", label: "Expiry", sub: "Clear bold expiry & best-before sticker", env: "dry", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '1" × 2"', w: 2, h: 1 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 1"', w: 2, h: 1 },
      { label: '2" × 1.5"', w: 2, h: 1.5 },
    ],
    defaults: { width: 2, height: 1, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "ph_security_labels",
    label: "Security Labels",
    sub: "Holographic, tamper-proof & void labels",
    category: "sticker",
    image: "/images/digital/pharma/security-labels.jpg",
    step3Title: "Which security label do you need?",
    step3Prompt: "Holographic, tamper-proof, ya void label?",
    usageOptions: [
      { id: "psl_holo", label: "Holographic", sub: "Rainbow metallic anti-counterfeit finish", env: "dry", finish: "metallic", metallic: "rainbow" },
      { id: "psl_tamper", label: "Tamper-proof", sub: "Strong-grip waterproof security seal", env: "water_fridge", finish: "standard" },
      { id: "psl_void", label: "Void", sub: "Silver metallic tamper-evident label", env: "dry", finish: "metallic", metallic: "silver" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1" × 1"', w: 1, h: 1 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '1" × 3"', w: 3, h: 1 },
      { label: '2" × 2"', w: 2, h: 2 },
    ],
    defaults: { width: 1.5, height: 1.5, plotter: "round", env: "dry", finish: "metallic", lamination: "none" },
  },
  {
    id: "ph_supplement_packaging",
    label: "Supplement Packaging",
    sub: "Protein, vitamin & herbal product labels",
    category: "label",
    image: "/images/digital/pharma/supplement-packaging.jpg",
    step3Title: "Which supplement label do you need?",
    step3Prompt: "Protein, vitamin, ya herbal product?",
    usageOptions: [
      { id: "psp_protein", label: "Protein", sub: "Large durable moisture-proof tub & pouch label", env: "water_fridge", finish: "standard" },
      { id: "psp_vitamin", label: "Vitamin", sub: "Smooth bright bottle & jar wrap label", env: "water_fridge", finish: "standard" },
      { id: "psp_herbal", label: "Herbal Products", sub: "Crisp matte/natural finish for herbal packs", env: "dry", finish: "gloss_paper" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '4" × 6"', w: 6, h: 4 },
      { label: '3" × 6"', w: 6, h: 3 },
    ],
    defaults: { width: 4, height: 3, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "ph_hospital_printing",
    label: "Hospital Printing",
    sub: "Prescription, patient files & letterheads",
    category: "card",
    image: "/images/digital/pharma/hospital-printing.jpg",
    step3Title: "Which hospital printing item do you need?",
    step3Prompt: "Prescription, patient files, ya letterheads?",
    usageOptions: [
      { id: "php_prescription", label: "Prescription", sub: "Economy clean print sheet for daily use", cardFeel: "standard" },
      { id: "php_patient_files", label: "Patient Files", sub: "Thick rigid durable folder/cover card", cardFeel: "premium_thick" },
      { id: "php_letterheads", label: "Letterheads", sub: "Crisp standard sheet for clinic branding", cardFeel: "standard" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: { width: 8.27, height: 11.69, plotter: "none", printSide: "single", cardFeel: "standard", lamination: "none" },
  },
  {
    id: "ph_lab_labels",
    label: "Laboratory Labels",
    sub: "Blood sample, test tube & specimen labels",
    category: "label",
    image: "/images/digital/pharma/laboratory-labels.jpg",
    step3Title: "Which laboratory label do you need?",
    step3Prompt: "Blood sample, test tube, ya specimen label?",
    usageOptions: [
      { id: "pll_blood", label: "Blood Sample", sub: "Cold-storage waterproof vinyl vial label", env: "water_fridge", finish: "standard" },
      { id: "pll_tube", label: "Test Tube", sub: "Smudge-proof small wrap label for lab tubes", env: "water_fridge", finish: "standard" },
      { id: "pll_specimen", label: "Specimen", sub: "Moisture & freezer-resistant lab sticker", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '1" × 2"', w: 2, h: 1 },
      { label: '1.5" × 2.5"', w: 2.5, h: 1.5 },
      { label: '2" × 1"', w: 2, h: 1 },
      { label: '2" × 3"', w: 3, h: 2 },
    ],
    defaults: { width: 2, height: 1, plotter: "rounded", env: "water_fridge", finish: "standard", lamination: "none" },
  },
  {
    id: "ph_healthcare_branding",
    label: "Healthcare Branding",
    sub: "Brochures, posters & ID cards",
    category: "card",
    image: "/images/digital/pharma/healthcare-branding.jpg",
    step3Title: "Which healthcare branding item do you need?",
    step3Prompt: "Brochures, posters, ya ID cards?",
    usageOptions: [
      { id: "phb_brochures", label: "Brochures", sub: "Fold-friendly card sheet for clinic brochures", cardFeel: "light_fold" },
      { id: "phb_posters", label: "Posters", sub: "Thick rigid print for clinic wall posters", cardFeel: "premium_thick" },
      { id: "phb_id_cards", label: "ID Cards", sub: "Waterproof non-tearable staff/patient ID card", cardFeel: "non_tearable" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '3.5" × 2" (ID)', w: 3.5, h: 2 },
    ],
    defaults: { width: 8.27, height: 5.83, plotter: "none", printSide: "both", cardFeel: "standard", lamination: "none" },
  },
  /* -------------------- Gifts, Candles & Events 5-Item Set -------------------- */
  {
    id: "ge_wedding_printing",
    label: "Wedding Printing",
    sub: "Invitations, RSVP, menu & welcome boards",
    category: "card",
    image: "/images/digital/products/invitation-card.jpg",
    step3Title: "Which wedding printing item do you need?",
    step3Prompt: "Invitations, RSVP, menu, ya welcome boards?",
    usageOptions: [
      { id: "ge_wpr_invites", label: "Invitations", sub: "Extra thick stiff card for luxury invites", cardFeel: "premium_thick" },
      { id: "ge_wpr_rsvp", label: "RSVP", sub: "Standard crisp RSVP & save-the-date card", cardFeel: "standard" },
      { id: "ge_wpr_menu", label: "Menu", sub: "Waterproof non-tearable wedding table menu", cardFeel: "non_tearable" },
      { id: "ge_wpr_welcome", label: "Welcome Boards", sub: "Rigid heavy-grade print for welcome stands", cardFeel: "premium_thick" },
    ],
    suggestedSizes: [
      { label: '5" × 7" (Invite)', w: 7, h: 5 },
      { label: '3.5" × 5" (RSVP)', w: 5, h: 3.5 },
      { label: '4" × 8" (Menu)', w: 8, h: 4 },
      { label: '12" × 18" (Board)', w: 18, h: 12 },
    ],
    defaults: { width: 7, height: 5, plotter: "none", printSide: "both", cardFeel: "premium_thick", lamination: "matte" },
  },
  {
    id: "ge_candle_stickers",
    label: "Candle Stickers",
    sub: "Logo, transparent, foil & waterproof",
    category: "sticker",
    image: "/images/digital/gifts/candle-stickers.jpg",
    step3Title: "Which candle sticker do you need?",
    step3Prompt: "Logo, transparent, foil, ya waterproof?",
    usageOptions: [
      { id: "ge_cs_logo", label: "Logo", sub: "Sharp bright paper logo sticker", env: "dry", finish: "gloss_paper" },
      { id: "ge_cs_transparent", label: "Transparent", sub: "Clear see-through sticker for glass jars", env: "transparent", finish: "standard" },
      { id: "ge_cs_foil", label: "Foil", sub: "Gold metallic luxury candle sticker", env: "dry", finish: "metallic", metallic: "golden" },
      { id: "ge_cs_waterproof", label: "Waterproof", sub: "Wax & moisture-proof vinyl sticker", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "ge_gift_stickers_tags",
    label: "Gift Stickers & Tags",
    sub: "Logo, thank-you, name & seal stickers",
    category: "sticker",
    image: "/images/digital/products/thank-you-card.jpg",
    step3Title: "Which gift sticker or tag do you need?",
    step3Prompt: "Logo, thank-you, name, ya seal sticker?",
    usageOptions: [
      { id: "ge_gst_logo", label: "Logo", sub: "Clean brand logo sticker for gifts", env: "dry", finish: "gloss_paper" },
      { id: "ge_gst_thankyou", label: "Thank-you", sub: "Smooth bright appreciation sticker", env: "dry", finish: "gloss_paper" },
      { id: "ge_gst_name", label: "Name", sub: "Writable/standard economy name sticker", env: "dry", finish: "standard" },
      { id: "ge_gst_seal", label: "Seal Stickers", sub: "Gold metallic envelope & box seal", env: "dry", finish: "metallic", metallic: "golden" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2" × 3.5"', w: 3.5, h: 2 },
      { label: '1" × 3" (Seal)', w: 3, h: 1 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "ge_event_printing",
    label: "Event Printing",
    sub: "Banners, backdrops, posters & signage",
    category: "sticker",
    image: "/images/flex/star-flex.webp",
    step3Title: "Which event print do you need?",
    step3Prompt: "Banners, backdrops, posters, ya signage?",
    usageOptions: [
      { id: "ge_ep_banners", label: "Banners", sub: "Waterproof outdoor-ready durable vinyl print", env: "water_fridge", finish: "standard" },
      { id: "ge_ep_backdrops", label: "Backdrops", sub: "Smooth vibrant print for photo & stage backdrops", env: "dry", finish: "gloss_paper" },
      { id: "ge_ep_posters", label: "Posters", sub: "Economy bright color event poster print", env: "dry", finish: "standard" },
      { id: "ge_ep_signage", label: "Signage", sub: "Wipe-clean waterproof directional event vinyl", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A3 (11.69" × 16.54")', w: 16.54, h: 11.69 },
      { label: '12" × 18"', w: 18, h: 12 },
      { label: '6" × 12"', w: 12, h: 6 },
    ],
    defaults: { width: 18, height: 12, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "ge_event_stationery",
    label: "Event Stationery",
    sub: "Invitations, table cards & event passes",
    category: "card",
    image: "/images/digital/gifts/event-stationery.jpg",
    step3Title: "Which event stationery do you need?",
    step3Prompt: "Invitations, table cards, ya event passes?",
    usageOptions: [
      { id: "ge_es_invites", label: "Invitations", sub: "Extra thick premium card for event invites", cardFeel: "premium_thick" },
      { id: "ge_es_table", label: "Table Cards", sub: "Fold-friendly crisp tent/table number card", cardFeel: "light_fold" },
      { id: "ge_es_passes", label: "Event Passes", sub: "Waterproof non-tearable entry/VIP pass", cardFeel: "non_tearable" },
    ],
    suggestedSizes: [
      { label: '5" × 7" (Invite)', w: 7, h: 5 },
      { label: '4" × 6" (Table Card)', w: 6, h: 4 },
      { label: '3.5" × 2" (Pass)', w: 3.5, h: 2 },
      { label: '3" × 4" (Badge)', w: 4, h: 3 },
    ],
    defaults: { width: 5, height: 7, plotter: "none", printSide: "both", cardFeel: "premium_thick", lamination: "matte" },
  },
  /* -------------------- Retail & Packaging 6-Item Set -------------------- */
  {
    id: "rp_packaging_stickers",
    label: "Packaging Stickers",
    sub: "Logo, die-cut, transparent & sealing",
    category: "sticker",
    image: "/images/digital/products/sealing-stickers.jpg",
    step3Title: "Which packaging sticker do you need?",
    step3Prompt: "Logo, die-cut, transparent, ya sealing sticker?",
    usageOptions: [
      { id: "rp_ps_logo", label: "Logo", sub: "Smooth bright paper brand logo sticker", env: "dry", finish: "gloss_paper" },
      { id: "rp_ps_diecut", label: "Die-cut", sub: "Custom-shape waterproof vinyl sticker", env: "water_fridge", finish: "standard" },
      { id: "rp_ps_transparent", label: "Transparent", sub: "Clear see-through film for jars & boxes", env: "transparent", finish: "standard" },
      { id: "rp_ps_sealing", label: "Sealing", sub: "Strong-grip box & bag closure seal", env: "dry", finish: "mid_durable" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1" × 3" (Seal)', w: 3, h: 1 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "rp_price_barcode_labels",
    label: "Price & Barcode Labels",
    sub: "MRP, SKU, barcode & QR code labels",
    category: "sticker",
    image: "/images/digital/products/barcode-label.webp",
    step3Title: "Which price or barcode label do you need?",
    step3Prompt: "MRP, SKU, barcode, ya QR code label?",
    usageOptions: [
      { id: "rp_pb_mrp", label: "MRP", sub: "Best budget MRP price sticker sheet", env: "dry", finish: "standard" },
      { id: "rp_pb_sku", label: "SKU", sub: "Crisp readable inventory SKU sticker", env: "dry", finish: "standard" },
      { id: "rp_pb_barcode", label: "Barcode", sub: "High-contrast scan-ready economy sheet", env: "dry", finish: "standard" },
      { id: "rp_pb_qr", label: "QR Code", sub: "Smudge-proof sharp QR sticker", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '1" × 2"', w: 2, h: 1 },
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 1"', w: 2, h: 1 },
      { label: '2" × 1.5"', w: 2, h: 1.5 },
    ],
    defaults: { width: 2, height: 1, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "rp_shipping_stickers",
    label: "Shipping Stickers",
    sub: "Address, AWB, fragile & return labels",
    category: "sticker",
    image: "/images/digital/products/warning-stickers.webp",
    step3Title: "Which shipping sticker do you need?",
    step3Prompt: "Address, AWB, fragile, ya return label?",
    usageOptions: [
      { id: "rp_ss_address", label: "Address", sub: "Best economy matte address sticker sheet", env: "dry", finish: "standard" },
      { id: "rp_ss_awb", label: "AWB", sub: "High-contrast barcode courier slip label", env: "dry", finish: "standard" },
      { id: "rp_ss_fragile", label: "Fragile", sub: "Bold weather-safe handling warning sticker", env: "water_fridge", finish: "standard" },
      { id: "rp_ss_return", label: "Return Labels", sub: "Clean smudge-free parcel return sticker", env: "dry", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: '4" × 6" (AWB)', w: 6, h: 4 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '2" × 4" (Fragile)', w: 4, h: 2 },
      { label: '3" × 5"', w: 5, h: 3 },
    ],
    defaults: { width: 4, height: 6, plotter: "rectangle", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "rp_promotional_stickers",
    label: "Promotional Stickers",
    sub: "Sale, discount & new arrival stickers",
    category: "sticker",
    image: "/images/digital/products/promotional-stickers.jpg",
    step3Title: "Which promotional sticker do you need?",
    step3Prompt: "Sale, discount, ya new arrival sticker?",
    usageOptions: [
      { id: "rp_pr_sale", label: "Sale", sub: "Bright eye-catching economy promo sticker", env: "dry", finish: "gloss_paper" },
      { id: "rp_pr_discount", label: "Discount", sub: "Sharp color percentage-off sticker", env: "dry", finish: "gloss_paper" },
      { id: "rp_pr_new", label: "New Arrival", sub: "Standout metallic/glossy launch sticker", env: "dry", finish: "metallic", metallic: "rainbow" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '2" × 3"', w: 3, h: 2 },
      { label: '3" × 3"', w: 3, h: 3 },
    ],
    defaults: { width: 2, height: 2, plotter: "round", env: "dry", finish: "gloss_paper", lamination: "none" },
  },
  {
    id: "rp_warehouse_labels",
    label: "Warehouse Labels",
    sub: "Rack, shelf, inventory & asset labels",
    category: "sticker",
    image: "/images/digital/products/product-info-labels.jpg",
    step3Title: "Which warehouse label do you need?",
    step3Prompt: "Rack, shelf, inventory, ya asset label?",
    usageOptions: [
      { id: "rp_wh_rack", label: "Rack", sub: "Durable wipe-clean waterproof rack vinyl", env: "water_fridge", finish: "standard" },
      { id: "rp_wh_shelf", label: "Shelf", sub: "Crisp readable shelf code sticker", env: "dry", finish: "mid_durable" },
      { id: "rp_wh_inventory", label: "Inventory", sub: "Best budget stock-count sticker sheet", env: "dry", finish: "standard" },
      { id: "rp_wh_asset", label: "Asset Labels", sub: "Silver metallic tamper-safe asset tag", env: "dry", finish: "metallic", metallic: "silver" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '2" × 4"', w: 4, h: 2 },
      { label: '1" × 3"', w: 3, h: 1 },
      { label: '3" × 4"', w: 4, h: 3 },
      { label: '1.5" × 3"', w: 3, h: 1.5 },
    ],
    defaults: { width: 3, height: 1.5, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "rp_retail_branding",
    label: "Retail Branding",
    sub: "Hang tags, display cards & shelf talkers",
    category: "card",
    image: "/images/digital/products/hang-tags.jpg",
    step3Title: "Which retail branding item do you need?",
    step3Prompt: "Hang tags, display cards, ya shelf talkers?",
    usageOptions: [
      { id: "rp_rb_hangtags", label: "Hang Tags", sub: "Extra thick stiff retail product hang tag", cardFeel: "premium_thick" },
      { id: "rp_rb_display", label: "Display Cards", sub: "Standard crisp backing & jewelry/item card", cardFeel: "standard" },
      { id: "rp_rb_shelf", label: "Shelf Talkers", sub: "Fold-friendly shelf edge promo card", cardFeel: "light_fold" },
    ],
    suggestedSizes: [
      { label: '2" × 3.5" (Tag)', w: 3.5, h: 2 },
      { label: '3" × 4" (Display)', w: 4, h: 3 },
      { label: '4" × 6" (Talker)', w: 6, h: 4 },
      { label: '2" × 6"', w: 6, h: 2 },
    ],
    defaults: { width: 2, height: 3.5, plotter: "none", printSide: "both", cardFeel: "premium_thick", lamination: "matte" },
  },

  /* -------------------- Education & Coaching 8-Item Set -------------------- */
  {
    id: "edu_book_notebook_packaging",
    label: "Book & Notebook Packaging",
    sub: "Book covers, sleeves & paper bands",
    category: "card",
    image: "/images/digital/products/food-wrapping.jpg",
    step3Title: "Which book or notebook print do you need?",
    step3Prompt: "Book covers, sleeves, ya paper bands?",
    usageOptions: [
      { id: "edu_bn_covers", label: "Book Covers", sub: "Thick crisp printed cover card for notebooks", cardFeel: "premium_thick" },
      { id: "edu_bn_sleeves", label: "Sleeves", sub: "Fold-friendly wrap sleeve for book bundles", cardFeel: "light_fold" },
      { id: "edu_bn_bands", label: "Paper Bands", sub: "Flexible belly band around book sets", cardFeel: "light_fold" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '3" × 9" (Band)', w: 9, h: 3 },
      { label: '2" × 8" (Sleeve)', w: 8, h: 2 },
    ],
    defaults: { width: 8.27, height: 11.69, plotter: "none", printSide: "single", cardFeel: "light_fold", lamination: "gloss" },
  },
  {
    id: "edu_stickers",
    label: "Education Stickers",
    sub: "Name, logo, reward & QR stickers",
    category: "sticker",
    image: "/images/digital/products/logo-stickers.jpg",
    step3Title: "Which education sticker do you need?",
    step3Prompt: "Name, logo, reward, ya QR sticker?",
    usageOptions: [
      { id: "edu_st_name", label: "Name", sub: "Best budget easy-write student name label", env: "dry", finish: "standard" },
      { id: "edu_st_logo", label: "Logo", sub: "Smooth bright school/institute logo sticker", env: "dry", finish: "gloss_paper" },
      { id: "edu_st_reward", label: "Reward", sub: "Eye-catching metallic star/reward sticker", env: "dry", finish: "metallic", metallic: "golden" },
      { id: "edu_st_qr", label: "QR Stickers", sub: "Smudge-proof sharp QR code vinyl sticker", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard", "metallic"],
    suggestedSizes: [
      { label: '1.5" × 1.5"', w: 1.5, h: 1.5 },
      { label: '2" × 3.5" (Name)', w: 3.5, h: 2 },
      { label: '2" × 2"', w: 2, h: 2 },
      { label: '1.5" × 3"', w: 3, h: 1.5 },
    ],
    defaults: { width: 3.5, height: 2, plotter: "rounded", env: "dry", finish: "standard", lamination: "none" },
  },
  {
    id: "edu_academic_stationery",
    label: "Academic Stationery",
    sub: "Notebooks, practical files & worksheets",
    category: "card",
    image: "/images/digital/pharma/hospital-printing.jpg",
    step3Title: "Which academic stationery do you need?",
    step3Prompt: "Notebooks, practical files, ya worksheets?",
    usageOptions: [
      { id: "edu_as_notebooks", label: "Notebooks", sub: "Standard crisp sheet for notebook covers/inserts", cardFeel: "standard" },
      { id: "edu_as_files", label: "Practical Files", sub: "Extra thick rigid front/back file cover card", cardFeel: "premium_thick" },
      { id: "edu_as_worksheets", label: "Worksheets", sub: "Economy clean sheet for classroom handouts", cardFeel: "standard" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '8.5" × 11"', w: 11, h: 8.5 },
    ],
    defaults: { width: 8.27, height: 11.69, plotter: "none", printSide: "single", cardFeel: "standard", lamination: "none" },
  },
  {
    id: "edu_admission_printing",
    label: "Admission Printing",
    sub: "Admission forms & registration forms",
    category: "card",
    image: "/images/digital/pharma/healthcare-branding.jpg",
    step3Title: "Which admission form do you need?",
    step3Prompt: "Admission forms ya registration forms?",
    usageOptions: [
      { id: "edu_adm_admission", label: "Admission Forms", sub: "Standard crisp printable admission sheet/folder", cardFeel: "standard" },
      { id: "edu_adm_registration", label: "Registration Forms", sub: "Economy clean registration slip/form", cardFeel: "standard" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '4" × 6"', w: 6, h: 4 },
    ],
    defaults: { width: 8.27, height: 11.69, plotter: "none", printSide: "both", cardFeel: "standard", lamination: "none" },
  },
  {
    id: "edu_certificates_awards",
    label: "Certificates & Awards",
    sub: "Merit, participation & appreciation",
    category: "card",
    image: "/images/digital/products/id-certificate-card.jpg",
    step3Title: "Which certificate do you need?",
    step3Prompt: "Merit, participation, ya appreciation certificate?",
    usageOptions: [
      { id: "edu_cert_merit", label: "Merit", sub: "Extra thick stiff prestige award card", cardFeel: "premium_thick" },
      { id: "edu_cert_participation", label: "Participation", sub: "Standard crisp smooth certificate sheet", cardFeel: "standard" },
      { id: "edu_cert_appreciation", label: "Appreciation", sub: "Premium thick matte-ready honor card", cardFeel: "premium_thick" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '8" × 10"', w: 10, h: 8 },
    ],
    defaults: { width: 11.69, height: 8.27, plotter: "none", printSide: "single", cardFeel: "premium_thick", lamination: "none" },
  },
  {
    id: "edu_coaching_materials",
    label: "Coaching Materials",
    sub: "Modules, booklets & test papers",
    category: "card",
    image: "/images/digital/products/menu-promotional.jpg",
    step3Title: "Which coaching material do you need?",
    step3Prompt: "Modules, booklets, ya test papers?",
    usageOptions: [
      { id: "edu_cm_modules", label: "Modules", sub: "Extra thick durable study module cover card", cardFeel: "premium_thick" },
      { id: "edu_cm_booklets", label: "Booklets", sub: "Fold-friendly crisp booklet cover/page", cardFeel: "light_fold" },
      { id: "edu_cm_tests", label: "Test Papers", sub: "Standard economy clean print sheet", cardFeel: "standard" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '7" × 9.5"', w: 9.5, h: 7 },
    ],
    defaults: { width: 8.27, height: 11.69, plotter: "none", printSide: "both", cardFeel: "light_fold", lamination: "none" },
  },
  {
    id: "edu_branding",
    label: "Educational Branding",
    sub: "Banners, flex, posters & signage",
    category: "sticker",
    image: "/images/flex/star-flex.webp",
    step3Title: "Which educational branding item do you need?",
    step3Prompt: "Banners, flex, posters, ya signage?",
    usageOptions: [
      { id: "edu_br_banners", label: "Banners", sub: "Waterproof outdoor-ready institute vinyl", env: "water_fridge", finish: "standard" },
      { id: "edu_br_flex", label: "Flex", sub: "Durable weather-safe print for gates/boards", env: "water_fridge", finish: "standard" },
      { id: "edu_br_posters", label: "Posters", sub: "Bright smooth indoor notice/promo poster", env: "dry", finish: "gloss_paper" },
      { id: "edu_br_signage", label: "Signage", sub: "Wipe-clean waterproof classroom/door vinyl", env: "water_fridge", finish: "standard" },
    ],
    finishIds: ["standard"],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A3 (11.69" × 16.54")', w: 16.54, h: 11.69 },
      { label: '12" × 18"', w: 18, h: 12 },
      { label: '6" × 12"', w: 12, h: 6 },
    ],
    defaults: { width: 12, height: 18, plotter: "rectangle", env: "water_fridge", finish: "standard", lamination: "matte" },
  },
  {
    id: "edu_marketing_materials",
    label: "Marketing Materials",
    sub: "Brochures, prospectus & flyers",
    category: "card",
    image: "/images/digital/products/promotional-stickers.jpg",
    step3Title: "Which marketing material do you need?",
    step3Prompt: "Brochures, prospectus, ya flyers?",
    usageOptions: [
      { id: "edu_mm_brochures", label: "Brochures", sub: "Fold-friendly tri-fold/bi-fold card sheet", cardFeel: "light_fold" },
      { id: "edu_mm_prospectus", label: "Prospectus", sub: "Extra thick premium glossy prospectus cover", cardFeel: "premium_thick" },
      { id: "edu_mm_flyers", label: "Flyers", sub: "Best economy bright handout flyer", cardFeel: "standard" },
    ],
    suggestedSizes: [
      { label: 'A4 (8.27" × 11.69")', w: 11.69, h: 8.27 },
      { label: 'A5 (5.83" × 8.27")', w: 8.27, h: 5.83 },
      { label: '4" × 8" (Rack)', w: 8, h: 4 },
    ],
    defaults: { width: 8.27, height: 11.69, plotter: "none", printSide: "both", cardFeel: "light_fold", lamination: "gloss" },
  },
];

export const STICKER_ENV_OPTIONS = [
  { id: "dry", label: "Dry & Indoor", sub: "Boxes, parcels, paper bags, books", image: "/images/digital/products/dry-indoor-bottle.webp" },
  { id: "water_fridge", label: "Water / Fridge / Oil", sub: "Bottles, cold storage, kitchens, outdoor", image: "/images/digital/products/water-fridge-oil.jpg" },
  { id: "transparent", label: "Clear / See-Through", sub: "Shows bottle or product behind print", image: "/images/digital/products/clear-see-through.jpg" },
  { id: "frosted", label: "Frosted Glass Look", sub: "Matte blur finish on glass or jars", image: "/images/digital/products/frosted-glass.jpg" },
];

export const STICKER_FINISH_OPTIONS = [
  { id: "standard", label: "Standard (Budget)", sub: "Best everyday value", image: "/images/digital/products/standard-budget.jpg" },
  { id: "gloss_paper", label: "Smooth & Bright", sub: "Sharper colors on dry surfaces", image: "/images/digital/products/logo-sticker.jpg" },
  { id: "mid_durable", label: "Stronger Grade", sub: "Better finish & durability for dry use", image: "/images/digital/products/stickers-labels-overview.jpg" },
  { id: "metallic", label: "Metallic / Luxury", sub: "Gold, silver, rainbow or gray", image: "/images/digital/products/metallic-luxury.jpg" },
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
  { id: "standard", label: "Standard Card", sub: "Great value for everyday cards & inserts", image: "/assets/images/categories (11).webp" },
  { id: "light_fold", label: "Flexible / Fold-Friendly", sub: "Slightly lighter feel for folded prints", image: "/assets/images/categories (19).webp" },
  { id: "premium_thick", label: "Extra Thick & Premium", sub: "Stiff, high-end feel for visiting cards & tags", image: "/assets/images/categories (5).webp" },
  { id: "non_tearable", label: "Waterproof & Non-Tearable", sub: "Long-life, tear-proof for menus & IDs", image: "/assets/images/categories (16).webp" },
];

function findByExactName(rates, targetName) {
  const upper = targetName.trim().toUpperCase();
  return rates.find((r) => String(r.sheetType || "").trim().toUpperCase() === upper) || null;
}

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
