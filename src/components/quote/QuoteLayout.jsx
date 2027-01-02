import React from "react";
import { FiCheckCircle, FiClock } from "react-icons/fi";

export function QuoteHeading({ title, description, children }) {
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-neutral-900">{title}</h1>
        <p className="mt-1 text-sm text-neutral-600">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function QuoteStatus({ isRead }) {
  const Icon = isRead ? FiCheckCircle : FiClock;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold ${isRead
      ? "bg-[#edf4f1] text-[#255d50]"
      : "bg-amber-50 text-amber-900"}`}>
      <Icon aria-hidden="true" /> {isRead ? "Read" : "Pending"}
    </span>
  );
}
