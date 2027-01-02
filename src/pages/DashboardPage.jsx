import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiAlertCircle } from "react-icons/fi";
import { useData } from "@/context/DataContext";
import ProductImage from "@/components/common/ProductImage";
import { PRINTING_SERVICES } from "@/constants/printingServices";

import offsetBg from "@/assets/images/services/offset-printing.jpg";
import digitalBg from "@/assets/images/services/digital-printing.jpg";

const services = {
  offset: {
    image: offsetBg,
    products: "Visiting cards, envelopes, files and pamphlets",
    time: "2–3 days",
  },
  digital: {
    image: digitalBg,
    products: "Stickers, labels and packaging on 12×18 or 13×19 sheets",
    time: "1–2 days",
  },
  "mini-offset": {
    image: "/images/mini-offset/bill-book.jpg",
    products: "Bill books, receipt pads and duplicate copies",
    time: "1–2 days",
  },
  flex: {
    image: "/images/flex/star-flex.webp",
    products: "Flex boards, roll-up standees and framed displays",
  },
};

export default function DashboardPage() {
 const { categories, loading, error, refreshData } = useData();

 if (loading) {
 return (
      <div
 className="flex flex-col items-center justify-center py-24 space-y-4"
 role="status"
 aria-live="polite"
      >
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-neutral-500">
 Loading printing categories...
        </p>
      </div>
    );
  }

 if (error && categories.length === 0) {
 return (
      <div
 role="alert"
 className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center space-y-4 max-w-lg mx-auto my-12"
      >
        <FiAlertCircle
 className="w-8 h-8 mx-auto text-red-500"
 aria-hidden="true"
        />
        <h1 className="text-sm font-medium text-red-900">
 Database Connection Error
        </h1>
        <p className="text-sm text-red-700">{error}</p>
        <button
 type="button"
 onClick={refreshData}
 className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
 Retry Connection
        </button>
      </div>
    );
  }

  return (
    <section className="@container py-2 sm:py-3" aria-labelledby="services-heading">
      <h1 id="services-heading" className="text-2xl sm:text-[28px] font-semibold tracking-tight">
        Printing services
      </h1>
      <p className="mt-1 mb-5 text-sm text-neutral-600">
        Choose a service to check prices and build a quote.
      </p>
      <div className="grid gap-4 @min-[38rem]:grid-cols-2 @min-[54rem]:gap-5">
        {PRINTING_SERVICES.map(({ id, name, slug }) => {
          const details = services[id];
          return (
            <Link
              key={id}
              to={`/service/${slug}`}
              className="group flex @min-[38rem]:flex-col bg-white border border-neutral-200 hover:border-[#255d50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#255d50] transition-colors"
            >
              <div className="relative w-[30%] shrink-0 @min-[38rem]:w-full @min-[38rem]:h-[clamp(116px,18dvh,190px)] overflow-hidden bg-neutral-200">
                <ProductImage src={details.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold leading-tight group-hover:text-[#255d50]">{name}</h2>
                  <FiArrowRight aria-hidden="true" className="size-5 shrink-0 text-[#255d50] motion-safe:transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-1 text-sm leading-5 text-neutral-600">{details.products}</p>
                {details.time && (
                  <p className="mt-auto pt-2 text-xs font-semibold text-[#255d50]">Turnaround · {details.time}</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
