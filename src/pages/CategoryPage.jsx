import React, { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useData } from "@/context/DataContext";
import Breadcrumb from "@/components/common/Breadcrumb";
import ProductCard from "@/components/product/ProductCard";
import EmptyState from "@/components/common/EmptyState";
import StickerCalculator from "@/components/product/StickerCalculator";
import {
 FiSearch,
 FiX,
 FiGrid,
 FiList,
} from "react-icons/fi";
import { getServiceById, normalizeCategoryServiceType } from "@/constants/printingServices";

export default function CategoryPage() {
 const { slug } = useParams();

  // Standee, Flex Board, and Stickers are custom calculator categories: redirect directly to their dedicated calculator systems
 if (slug === "standie" || slug === "standee") {
 return <Navigate to="/calculators/standee" replace />;
  }
 if (slug === "flex-board") {
 return <Navigate to="/calculators/flex-board" replace />;
  }
 if (slug === "stickers" || slug === "stickers-labels") {
 return <Navigate to="/calculators/stickers" replace />;
  }

  // Redirect singular visiting-card to plural visiting-cards
 if (slug === "visiting-card") {
 return <Navigate to="/category/visiting-cards" replace />;
  }

 return <CategoryCatalog key={slug} slug={slug} />;
}

function CategoryCatalog({ slug }) {
 const { getCategoryBySlug, getProductsByCategory, loading } = useData();
 const category = getCategoryBySlug(slug);

  // Retrieve products
 let allProducts = [];
 if (category) {
 allProducts = getProductsByCategory(category.id) || [];
  }

 const [searchQuery, setSearchQuery] = useState("");
 const [selectedSubCategory, setSelectedSubCategory] = useState("all");

 const isStickerCategory =
 category?.id === "stickers-labels" ||
 category?.slug === "stickers-labels" ||
 category?.id === "stickers" ||
 category?.slug === "stickers";

 const [activeTab, setActiveTab] = useState("products"); // 'calculator' | 'products'

 if (loading) {
 return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-neutral-500">
 Loading category from MongoDB...
        </p>
      </div>
    );
  }

 if (!category) {
 return (
      <EmptyState
 title="Category Not Found"
 message={`No category exists with slug "${slug}".`}
 actionText="Return to Dashboard"
 actionHref="/"
      />
    );
  }

 const service = getServiceById(normalizeCategoryServiceType(category));
 const query = searchQuery.trim().toLowerCase();
 const filteredProducts = allProducts.filter(product =>
   [product.name, product.code, product.subCategory, product.description, product.cardDisplay?.headerTitle]
     .some(value => String(value ?? "").toLowerCase().includes(query))
 );
 function updateSearch(value) {
   setSearchQuery(value);
   setSelectedSubCategory("all");
 }

  // Group products by subCategory if any exist
 const groupedProducts = {};
 filteredProducts.forEach((product) => {
 let subCat = product.subCategory || "General Products";

    // For Standee products, separate into distinct model subcategories (Roll-Up Standees, Iron Frame, Huts)
 if (
 product.isRollUpStandie ||
 product.slug?.includes("rollup") ||
 product.id === "STD-001"
    ) {
 subCat = "ROLL-UP STANDEES";
    } else if (
 product.isStandie ||
 product.slug?.includes("iron-frame") ||
 product.id === "STD-002"
    ) {
 subCat = "IRON FRAME STANDEES";
    } else if (
 product.isHutStandie ||
 product.slug?.includes("hut") ||
 product.id === "STD-003"
    ) {
 subCat = "STANDEE HUTS (A-FRAME)";
    }

 if (!groupedProducts[subCat]) {
 groupedProducts[subCat] = [];
    }
 groupedProducts[subCat].push(product);
  });

 const visibleCount = selectedSubCategory === "all" ? filteredProducts.length : groupedProducts[selectedSubCategory]?.length ?? 0;
 const subCategoryKeys = Object.keys(groupedProducts);
 const hasSubCategories = subCategoryKeys.some(
    (key) => key !== "General Products",
  );

 return (
    <div className="py-2 sm:py-3">
      <Breadcrumb items={[{ label: service.name, href: "/service/" + service.slug }, { label: category.name }]} />
      <div className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">{category.name}</h1>
          <span role="status" className="text-sm text-neutral-600">
            {visibleCount} {visibleCount === 1 ? "product" : "products"}
          </span>
        </div>
        {category.description && <p className="mt-1 text-sm text-neutral-600">{category.description}</p>}
        <div className="relative mt-5">
          <FiSearch aria-hidden="true" className="absolute left-4 top-4 text-neutral-500" />
          <input
            aria-label={"Search in " + category.name}
            placeholder="Find a product or code"
            value={searchQuery}
            onChange={e => updateSearch(e.target.value)}
            onKeyDown={e => { if (e.key === "Escape") updateSearch(""); }}
            className="w-full h-12 px-11 bg-white border border-neutral-300 text-sm focus:outline-[#255d50] placeholder:text-neutral-500"
          />
          {searchQuery && (
            <button type="button" aria-label="Clear search" onClick={() => updateSearch("")}
              className="absolute right-0 top-0 grid size-12 place-items-center text-neutral-600">
              <FiX />
            </button>
          )}
        </div>
      </div>

      {/* If Sticker Category: Render Tabs for Interactive Calculator & Catalog */}
      {isStickerCategory && (
        <div className="flex border-b border-neutral-200 gap-4">
          <button
 type="button"
 onClick={() => setActiveTab("products")}
 className={`pb-2 px-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
 activeTab === "products"
                ? "border-teal-600 text-teal-700"
 : "border-transparent text-neutral-500 hover:text-neutral-800"
            }`}
          >
            <FiList className="w-4 h-4" />
 Standard Products Catalog ({filteredProducts.length})
          </button>
          <button
 type="button"
 onClick={() => setActiveTab("calculator")}
 className={`pb-2 px-4 text-sm font-medium flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
 activeTab === "calculator"
                ? "border-teal-600 text-teal-700"
 : "border-transparent text-neutral-500 hover:text-neutral-800"
            }`}
          >
            <FiGrid className="w-4 h-4" />
 Sticker Sheet Calculator (12×18 &amp; 13×19)
          </button>
        </div>
      )}

      {isStickerCategory && activeTab === "calculator" ? (
        <StickerCalculator product={allProducts[0]} />
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-6 text-center text-sm">
          {query ? (
            <>
              <p>No matches in {category.name}. Try a shorter name or product code.</p>
              <button type="button" onClick={() => updateSearch("")} className="mt-3 min-h-11 px-4 bg-neutral-900 text-white">Clear search</button>
            </>
          ) : <p>No products available in this category.</p>}
        </div>
      ) : hasSubCategories ? (
        <div className="space-y-6">
          {/* Subcategory Pills Navigation Filter */}
          {subCategoryKeys.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-neutral-200">
              <button
 type="button"
 aria-pressed={selectedSubCategory === "all"}
 onClick={() => setSelectedSubCategory("all")}
 className={`min-h-11 px-3 py-2 text-sm font-medium transition-colors ${
 selectedSubCategory === "all"
                    ? "bg-[#255d50] text-white"
 : "bg-white text-neutral-700 hover:bg-[#edf4f1]"
                }`}
              >
 All ({filteredProducts.length})
              </button>
              {subCategoryKeys.map((subName) => (
                <button
 key={subName}
 type="button"
 aria-pressed={selectedSubCategory === subName}
 onClick={() => setSelectedSubCategory(subName)}
 className={`min-h-11 px-3 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
 selectedSubCategory === subName
                      ? "bg-[#255d50] text-white"
 : "bg-white text-neutral-700 hover:bg-[#edf4f1]"
                  }`}
                >
                  <span>{subName}</span>
                  <span
 className={`text-xs px-2 py-0.2 rounded-full ${
 selectedSubCategory === subName
                        ? "bg-white/20 text-white"
 : "bg-neutral-200 text-neutral-700"
                    }`}
                  >
                    {groupedProducts[subName].length}
                  </span>
                </button>
              ))}
            </div>
          )}

          {(() => {
 const preferredOrder = [
              "ROLL-UP STANDEES",
              "IRON FRAME STANDEES",
              "STANDEE HUTS (A-FRAME)",
              "FLEX BOARD PRINTING",
              "DUPLICATE NCR BILL BOOKS (2-PLY)",
              "TRIPLICATE NCR BILL BOOKS (3-PLY)",
              "RECEIPT & CASH MEMO BOOKS",
              "DELIVERY CHALLAN BOOKS",
              "NCR CARBONLESS BILL BOOKS",
              "PVC FILES",
              "SBS FILES",
              "PVC CLIP",
              "500 GSM CARDS (QTY. 500 CARDS)",
              "400 GSM CARDS (QTY. 1000 CARDS)",
              "350 GSM CARDS (QTY. 1000 CARDS)",
              "REGULAR VISITING CARDS (QTY. 1000 CARDS)",
              "NT / PVC VISITING CARDS (QTY. 100, 500 & 1000 CARDS)",
              "METAL VISITING CARDS (QTY. 10 CARDS)",
            ];

 const entries = Object.entries(groupedProducts).filter(
              ([subName]) =>
 selectedSubCategory === "all" ||
 subName === selectedSubCategory,
            );

 entries.sort((a, b) => {
 const indexA = preferredOrder.indexOf(a[0]);
 const indexB = preferredOrder.indexOf(b[0]);
 if (indexA !== -1 && indexB !== -1) return indexA - indexB;
 if (indexA !== -1) return -1;
 if (indexB !== -1) return 1;
 return a[0].localeCompare(b[0]);
            });

 return entries.map(([subCategoryName, prods]) => {
 return (
                <div key={subCategoryName} className="space-y-3">
                  <div className="border-b border-neutral-200 pb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold tracking-tight text-neutral-900  flex items-center gap-2">
                        {subCategoryName}
                      </h2>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-[#e5efeb] text-[#255d50] shrink-0">
                        {prods.length}{" "}
                        {prods.length === 1 ? "Product" : "Products"}
                      </span>
                    </div>
                  </div>

                  <div className="grid catalog-grid gap-4 pt-1">
                    {prods.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      ) : (
        // Standard Grid Layout
        <div className="grid catalog-grid gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
