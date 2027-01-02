import React from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import { getServiceById } from "@/constants/printingServices";
import Breadcrumb from "@/components/common/Breadcrumb";
import FlexBoardOrderForm from "@/components/product/FlexBoardOrderForm";
import StandeeGuidedWizard from "@/components/product/StandeeGuidedWizard";
import StickerCalculator from "@/components/product/StickerCalculator";
import CommercialPrintCalculator from "@/components/product/CommercialPrintCalculator";
import SalesBillBookCalculator from "@/components/product/SalesBillBookCalculator";
import {
 FiShield,
 FiArrowLeft,
} from "react-icons/fi";

function CalculatorPage({ service, label, children }) {
  const printing = getServiceById(service);
  return (
    <div className="py-2 sm:py-3">
      <Breadcrumb items={[
        { label: printing.name, href: "/service/" + printing.slug },
        { label },
      ]} />
      {children}
    </div>
  );
}

export default function CalculatorsPage() {
 const { type } = useParams();
 const [searchParams] = useSearchParams();
 const { getProductBySlug, loading } = useData();
 const { isManagerOrAdmin } = useAuth();

  // Active section: 'sales-bill-book' | 'bill-books' | 'flex-board' | 'standee' | 'stickers'
 const validSections = [
    "sales-bill-book",
    "sales-bill-books",
    "bill-books",
    "bill-book",
    "flex-board",
    "standee",
    "stickers",
  ];
 const currentSection =
 type && validSections.includes(type.toLowerCase())
      ? type.toLowerCase()
 : searchParams.get("tab") || "standee";

 if (loading) {
 return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-neutral-500">
 Loading price calculators from database...
        </p>
      </div>
    );
  }

  // Retrieve products from database / context
 const flexProduct = getProductBySlug("flex-board-printing") ||
 getProductBySlug("flex-board") || {
 id: "FB-001",
 code: "FB-001",
 name: "Flex Board Printing & Frame Calculator",
 categoryId: "flex-board",
 subCategory: "FLEX BOARD PRINTING",
 slug: "flex-board-printing",
 description:
        "Custom Flex Board printing & framing calculator with Iron/Wooden structure options, support rods, and fitting.",
    };

 const rollupProduct = getProductBySlug("rollup-standie") ||
 getProductBySlug("STD-001") || {
 id: "STD-001",
 code: "STD-001",
 name: "Roll-Up Standee (Machine + Custom Height Banner)",
 categoryId: "flex-board",
 subCategory: "STANDIE",
 slug: "rollup-standie",
 isRollUpStandie: true,
    };

 const ironStandieProduct = getProductBySlug("iron-frame-standie") ||
 getProductBySlug("STD-002") || {
 id: "STD-002",
 code: "STD-002",
 name: "Iron Frame Standee & Flex Display Calculator",
 categoryId: "flex-board",
 subCategory: "STANDIE",
 slug: "iron-frame-standie",
 isStandie: true,
    };

 const hutStandieProduct = getProductBySlug("standee-hut") ||
 getProductBySlug("STD-003") || {
 id: "STD-003",
 code: "STD-003",
 name: "Standee Hut (A-Frame Tent Display)",
 categoryId: "flex-board",
 subCategory: "STANDIE",
 slug: "standee-hut",
 isHutStandie: true,
    };

 const stickerProduct = getProductBySlug("waterproof-vinyl-die-cut-sticker") ||
 getProductBySlug("SL-001") || {
 id: "SL-001",
 code: "SL-001",
 name: "Sticker Sheet Calculator (12×18 & 13×19)",
 categoryId: "stickers-labels",
 subCategory: "STICKERS & LABELS",
 slug: "waterproof-vinyl-die-cut-sticker",
 isSticker: true,
    };

 const billBookProduct = getProductBySlug("bill-books") ||
 getProductBySlug("bill-book") ||
 getProductBySlug("BB-001") || {
 id: "BB-001",
 code: "BB-001",
 name: "Bill Book & Commercial Printing Calculator",
 categoryId: "bill-books",
 subCategory: "BILL BOOKS",
 slug: "bill-books",
 description:
        "Smart Commercial Printing calculator for Bill Books, Receipt Books, Challans, Single/Multi-Ply with Mini Offset & Digital costing.",
    };

  // =========================================================================
  // VIEW -1: SALESPERSON BILL BOOK CALCULATOR (OPEN TO SALESPERSON, MANAGER, ADMIN)
  // =========================================================================
 if (
 currentSection === "sales-bill-book" ||
 currentSection === "sales-bill-books"
  ) {
 return (
      <CalculatorPage service="mini-offset" label="Sales bill books">
        <SalesBillBookCalculator />
      </CalculatorPage>
    );
  }

  // =========================================================================
  // VIEW 0: BILL BOOK & COMMERCIAL PRINTING CALCULATOR (DEDICATED)
  // Restrict access strictly to Admin and Manager roles
  // =========================================================================
 if (currentSection === "bill-books" || currentSection === "bill-book") {
 if (!isManagerOrAdmin) {
 return (
        <div className="space-y-6">
          <Breadcrumb
 items={[{ label: "Commercial Print & Bill Book Calculator" }]}
          />
          <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-2xl shadow-xs border border-amber-100 text-center">
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiShield className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-medium text-neutral-900 mb-2">
 Manager or Admin Access Required
            </h2>
            <p className="text-xs text-neutral-600 mb-6 leading-relaxed">
 The Commercial Print &amp; Bill Book Calculator is restricted to
 Production Managers and Administrators.
            </p>
            <Link
 to="/"
 className="inline-flex items-center gap-2 px-6 py-2 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium rounded-xl transition-all shadow-xs"
            >
              <FiArrowLeft className="w-4 h-4" /> Return to Dashboard
            </Link>
          </div>
        </div>
      );
    }

 return (
      <CalculatorPage service="mini-offset" label="Commercial bill books">
        <CommercialPrintCalculator product={billBookProduct} />
      </CalculatorPage>
    );
  }

  // =========================================================================
  // VIEW 1: FLEX BOARD CALCULATOR (DEDICATED - ONLY FLEX BOARD SHOWS)
  // =========================================================================
 if (currentSection === "flex-board") {
 return (
      <CalculatorPage service="flex" label="Flex boards">
        <FlexBoardOrderForm product={flexProduct} />
      </CalculatorPage>
    );
  }

  // =========================================================================
  // VIEW 2: STICKER SHEET CALCULATOR (DEDICATED - ONLY STICKERS SHOW)
  // =========================================================================
 if (currentSection === "stickers") {
 return (
      <CalculatorPage service="digital" label="Stickers and labels">
        <StickerCalculator product={stickerProduct} />
      </CalculatorPage>
    );
  }

  // =========================================================================
  // VIEW 3: STANDEE DISPLAYS & DEDICATED CALCULATOR SYSTEM
  // =========================================================================
 return (
    <CalculatorPage service="flex" label="Standees">
      <StandeeGuidedWizard
        rollupProduct={rollupProduct}
        ironStandieProduct={ironStandieProduct}
        hutStandieProduct={hutStandieProduct}
      />
    </CalculatorPage>
  );
}
