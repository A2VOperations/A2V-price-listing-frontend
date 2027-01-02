import React from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiAlertCircle } from "react-icons/fi";
import { useData } from "@/context/DataContext";
import ProductImage from "@/components/common/ProductImage";
import { PRINTING_SERVICES } from "@/constants/printingServices";

import offsetBg from "@/assets/images/services/offset-printing.jpg";
import digitalBg from "@/assets/images/services/digital-printing.jpg";

// One single clean image and color theme per printing service
const SERVICE_CARDS_CONFIG = {
 offset: {
 image: offsetBg,
 imageAlt: "Offset printing press with bulk printed sheets",
 description:
      "Vendor work for bulk orders and fixed product sizes. Ready in 2–3 days.",
 tags: ["Vendor Work", "Bulk Orders", "2–3 Days"],
 accentColor: "#C89B7B",
 tagBg: "bg-[#C89B7B]/20 text-[#6F4B32]",
 ariaSummary:
      "Offset Printing. 2 to 3 days turnaround. Vendor work for bulk orders and fixed product sizes.",
  },
 digital: {
 image: digitalBg,
 imageAlt: "Digital printing machine with vibrant printed sheets",
 description:
      "Fast sheet printing on 12×18 & 13×19 for stickers, labels, and packaging.",
 tags: ["12×18 & 13×19", "Labels", "1–2 Days"],
 accentColor: "#5D9E9B",
 tagBg: "bg-[#5D9E9B]/20 text-[#235452]",
 ariaSummary:
      "Digital Printing. Fast 1 to 2 days turnaround. Paper sheets 12 by 18 and 13 by 19 only, for stickers, labels, and packaging.",
  },
  "mini-offset": {
 image: "/images/mini-offset/bill-book.jpg",
 imageAlt: "Printed carbonless bill books and receipt pads",
 description:
      "Dedicated mini offset production for bill books and books only.",
 tags: ["Bill Books", "Books Only", "1–2 Days"],
 accentColor: "#C25B94",
 tagBg: "bg-[#C25B94]/15 text-[#7A2A57]",
 ariaSummary:
      "Mini Offset Printing. 1 to 2 days turnaround. Bill books and book making only.",
  },
 flex: {
 images: [
      {
 src: "/images/flex/star-flex.webp",
 alt: "Star flex board",
 fit: "cover",
      },
      {
 src: "/images/standee/rollup-standee.jpg",
 alt: "Roll-up standee",
 fit: "contain",
      },
      {
 src: "/images/standee/iron-frame-standee.jpg",
 alt: "Iron frame standee",
 fit: "contain",
      },
      {
 src: "/images/standee/hut-aframe-standee.avif",
 alt: "A-Frame hut standee",
 fit: "contain",
      },
    ],
 description:
      "Outdoor flex boards and display standees supplied with frames.",
 tags: ["Flex Boards", "Standees", "With Frames"],
 accentColor: "#C99642",
 tagBg: "bg-[#C99642]/20 text-[#6E4D14]",
 ariaSummary: "Flex Printing. Flex boards and standees including frames.",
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
    <div className="@container mx-auto w-full max-w-7xl">
      <div className="grid grid-cols-1 gap-4 @min-[40rem]:grid-cols-2 @min-[54rem]:gap-6">
        {PRINTING_SERVICES.map((service) => {
 const config =
 SERVICE_CARDS_CONFIG[service.id] || SERVICE_CARDS_CONFIG.offset;

 return (
            <Link
 key={service.id}
 to={`/service/${service.slug}`}
 aria-label={config.ariaSummary}
 className="group flex min-w-0 flex-col rounded-3xl bg-neutral-100 p-1 @min-[54rem]:p-4 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              {/* Service Image (or 4-image collage for Flex Printing) with Inverted-Corner Circular Cutout */}
              <div className="relative aspect-[4/2] w-full overflow-hidden rounded-t-2xl rounded-bl-2xl bg-neutral-100">
                {config.images && config.images.length > 1 ? (
                  <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1 bg-neutral-200">
                    {config.images.slice(0, 4).map((img, idx) => (
                      <div
 key={`${img.src}-${idx}`}
 className={`relative overflow-hidden ${
 img.fit === "contain" ? "bg-white p-2" : "bg-neutral-100"
                        }`}
                      >
                        <ProductImage
 src={img.src}
 alt={img.alt}
 className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
 img.fit === "contain"
                              ? "object-contain object-center"
 : "object-cover object-center"
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <ProductImage
 src={config.image}
 alt={config.imageAlt}
 className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                )}

                {/* Smooth Notch Matching Card & Page Background (#F5F5F7) */}
                <div
 className="pointer-events-none absolute -bottom-[1px] -right-[1px] size-14 rounded-tl-[30px] sm:size-[77px] sm:rounded-tl-[40px] bg-neutral-100"
 aria-hidden="true"
                >
                  {/* Top Concave Fillet */}
                  <span
 className="absolute -top-6 right-0 h-6 w-6 rounded-br-[24px] bg-transparent"
 style={{ boxShadow: "8px 8px 0 8px #f5f5f5" }}
                  />
                  {/* Left Concave Fillet */}
                  <span
 className="absolute bottom-0 -left-6 h-6 w-6 rounded-br-[24px] bg-transparent"
 style={{ boxShadow: "8px 8px 0 8px #f5f5f5" }}
                  />
                </div>

                {/* Floating Colored Circular Arrow Button Inside Cutout */}
                <span
 className="absolute bottom-1 right-1 flex size-11 sm:size-[60px] items-center justify-center rounded-full text-white transition-transform duration-300 group-hover:scale-105"
 style={{ backgroundColor: config.accentColor }}
 aria-hidden="true"
                >
                  <FiArrowUpRight className="h-6 w-6 stroke-[2.25] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              {/* Card Text & Colored Tag Pills */}
              <div className="flex flex-1 flex-col pt-3 px-2 pb-2 sm:pt-4">
                <h2 className="text-xl sm:text-2xl font-medium text-neutral-900 tracking-tight">
                  {service.name}
                </h2>
                <p className="mt-2 text-sm text-neutral-500 leading-relaxed flex-1">
                  {config.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                  {config.tags.map((tag) => (
                    <span
 key={tag}
 className={`rounded-md px-2 py-1 text-xs font-medium  tracking-wide ${config.tagBg}`}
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
    </div>
  );
}
