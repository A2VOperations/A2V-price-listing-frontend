"use client";

import React, { useState } from "react";
import { FiImage } from "react-icons/fi";

export default function ProductImage({ src, alt, className = "w-full h-full object-cover", categoryName = "" }) {
 const [imgError, setImgError] = useState(false);

 if (imgError || !src) {
 return (
      <div className={`bg-gradient-to-b from-teal-50/60 via-neutral-50 to-teal-50/40 flex flex-col items-center justify-center text-neutral-500 p-4 select-none ${className}`}>
        <div className="w-14 h-14 rounded-full bg-white shadow-xs flex items-center justify-center text-teal-700 mb-2">
          <FiImage className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-neutral-800 text-center line-clamp-1  tracking-tight">
          {alt || categoryName || "A2V Product"}
        </span>
        <span className="text-xs text-neutral-500 font-medium mt-1">Sample Reference</span>
      </div>
    );
  }

 return (
    <img
 src={src}
 alt={alt || "Product image"}
 className={className}
 onError={() => setImgError(true)}
    />
  );
}
