import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useData } from "@/context/DataContext";
import Breadcrumb from "@/components/common/Breadcrumb";
import EmptyState from "@/components/common/EmptyState";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import ProductOrderForm from "@/components/product/ProductOrderForm";
import StandieOrderForm from "@/components/product/StandieOrderForm";
import RollUpStandieOrderForm from "@/components/product/RollUpStandieOrderForm";
import StandieHutOrderForm from "@/components/product/StandieHutOrderForm";
import StandeeGuidedWizard from "@/components/product/StandeeGuidedWizard";
import FlexBoardOrderForm from "@/components/product/FlexBoardOrderForm";
import StickerCalculator from "@/components/product/StickerCalculator";
import StandieTypeTabs from "@/components/product/StandieTypeTabs";
import { TbCalculator } from "react-icons/tb";
import { FiArrowRight } from "react-icons/fi";

export default function ProductPage() {
 const { slug } = useParams();
 const navigate = useNavigate();
 const { getProductBySlug, getCategoryBySlug, loading } = useData();
 const rawProduct = getProductBySlug(slug);
 const category = rawProduct ? getCategoryBySlug(rawProduct.categoryId) : null;

 const [selectedVariantName, setSelectedVariantName] = useState("");

 if (loading) {
 return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-neutral-500">
 Loading product from MongoDB...
        </p>
      </div>
    );
  }

 if (!rawProduct) {
 return (
      <EmptyState
 title="Product Not Found"
 message={`No product exists with slug "${slug}".`}
 actionText="Back to Dashboard"
 actionHref="/"
      />
    );
  }

  // If a variant is selected and has variant-specific details, merge them dynamically!
 const activeVariantDetails =
 rawProduct.variantDetails && rawProduct.variantDetails[selectedVariantName]
      ? rawProduct.variantDetails[selectedVariantName]
 : null;

 const product = activeVariantDetails
    ? {
        ...rawProduct,
        ...activeVariantDetails,
 image: activeVariantDetails.image || rawProduct.image,
 images:
 activeVariantDetails.images && activeVariantDetails.images.length > 0
            ? activeVariantDetails.images
 : rawProduct.images && rawProduct.images.length > 0
              ? rawProduct.images
 : rawProduct.image
                ? [rawProduct.image]
 : [],
 code: activeVariantDetails.code || rawProduct.code,
 basePrice:
 activeVariantDetails.basePrice !== undefined
            ? activeVariantDetails.basePrice
 : rawProduct.basePrice,
 quantityPricingTiers:
 activeVariantDetails.quantityPricingTiers &&
 activeVariantDetails.quantityPricingTiers.length > 0
            ? activeVariantDetails.quantityPricingTiers
 : rawProduct.quantityPricingTiers,
 quantityType:
 activeVariantDetails.quantityType ||
 rawProduct.quantityType ||
          "incremental",
 fixedQuantities:
 activeVariantDetails.fixedQuantities &&
 activeVariantDetails.fixedQuantities.length > 0
            ? activeVariantDetails.fixedQuantities
 : rawProduct.fixedQuantities || [],
 minQuantity: activeVariantDetails.minQuantity || rawProduct.minQuantity,
 quantityStep:
 activeVariantDetails.quantityStep || rawProduct.quantityStep,
 options: activeVariantDetails.options || rawProduct.options,
 specifications:
 activeVariantDetails.specifications || rawProduct.specifications,
 ourSpecialization:
 activeVariantDetails.ourSpecialization ||
 rawProduct.ourSpecialization,
 productSpecialization:
 activeVariantDetails.productSpecialization ||
 rawProduct.productSpecialization,
 importantNotes:
 activeVariantDetails.importantNotes || rawProduct.importantNotes,
 fileRequirements:
 activeVariantDetails.fileRequirements || rawProduct.fileRequirements,
      }
 : {
        ...rawProduct,
 images:
 rawProduct.images && rawProduct.images.length > 0
            ? rawProduct.images
 : rawProduct.image
              ? [rawProduct.image]
 : [],
      };

 const breadcrumbItems = [
    {
 label: category ? category.name : "Category",
 href: category ? `/category/${category.slug}` : "/",
    },
    { label: product.name },
  ];

 const isSticker =
 product.categoryId === "stickers-labels" ||
 product.isSticker ||
 product.slug?.includes("sticker");

 if (isSticker) {
 return (
      <div className="py-2 sm:py-3 space-y-5">
        <ProductHeading product={product} items={breadcrumbItems} calculator="/calculators/stickers" />
        <StickerCalculator product={product} />
        <ProductInfo product={product} />
      </div>
    );
  }

 const isRollUpStandie =
 product.isRollUpStandie ||
 product.slug?.includes("rollup") ||
    (product.id === "STD-001" && !product.isIronStandie);

 const isHutStandie =
 product.isHutStandie ||
 product.id === "STD-003" ||
 product.slug?.includes("hut") ||
 product.name?.toLowerCase().includes("hut");

 const isIronStandie =
 product.isStandie ||
 product.id === "STD-002" ||
 product.subCategory?.toUpperCase().includes("STANDIE") ||
 product.slug?.includes("standie");

 const isAnyStandie = isRollUpStandie || isHutStandie || isIronStandie;

 if (isAnyStandie) {
 let currentStandeeType = "rollup";
 if (isHutStandie) currentStandeeType = "hut";
 else if (isIronStandie && !isRollUpStandie) currentStandeeType = "iron-frame";

 const handleSelectStandeeType = (typeId) => {
 if (typeId === "rollup") navigate("/product/rollup-standie");
 else if (typeId === "iron-frame") navigate("/product/iron-frame-standie");
 else if (typeId === "hut") navigate("/product/standee-hut");
    };

 return (
      <div className="py-2 sm:py-3 space-y-5">
        <ProductHeading product={product} items={breadcrumbItems} calculator="/calculators/standee" />

        <StandeeGuidedWizard
 initialModel={currentStandeeType}
 rollupProduct={product}
 ironStandieProduct={product}
 hutStandieProduct={product}
        />

        <ProductInfo product={product} />
      </div>
    );
  }

 const isFlexBoard =
 product.isFlexBoard ||
 product.categoryId === "flex-board" ||
 product.slug?.includes("flex");

 if (isFlexBoard) {
 return (
      <div className="py-2 sm:py-3 space-y-5">
        <ProductHeading product={product} items={breadcrumbItems} calculator="/calculators/flex-board" />

        <FlexBoardOrderForm product={product} />
        <ProductInfo product={product} />
      </div>
    );
  }

 return (
    <div className="py-2 sm:py-3">
      <ProductHeading product={product} items={breadcrumbItems} />
      <div className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 min-w-0">
          <ProductOrderForm product={product} onVariantSelect={setSelectedVariantName} />
        </div>
        <section id="product-details" aria-label="Product details" className="xl:col-span-5 space-y-4 min-w-0 scroll-mt-20">
          <ProductGallery product={product} />
          <ProductInfo product={product} />
          <a href="#product-options" className="inline-flex items-center min-h-11 text-sm font-semibold text-[#255d50] xl:hidden">
            Back to pricing
          </a>
        </section>
      </div>
    </div>
  );
}

function ProductHeading({ product, items, calculator }) {
  return (
    <div>
      <Breadcrumb items={items} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight">{product.name}</h1>
          {product.code && <p className="mt-1 text-sm font-semibold text-[#255d50]">Product code {product.code}</p>}
        </div>
        {calculator ? (
          <Link to={calculator} className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-[#255d50]">
            <TbCalculator /> Open calculator <FiArrowRight />
          </Link>
        ) : (
          <a href="#product-details" className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-[#255d50] xl:hidden">
            Photos and specifications <FiArrowRight />
          </a>
        )}
      </div>
      {product.description && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-600">{product.description}</p>}
    </div>
  );
}
