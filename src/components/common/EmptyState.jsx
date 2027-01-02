import React from "react";
import { Link } from "react-router-dom";
import { FiInbox, FiArrowLeft } from "react-icons/fi";

export default function EmptyState({
 title = "No products found",
 message = "Try searching with a different product name, product code, or filter.",
 actionText = "Back to Dashboard",
 actionHref = "/"
}) {
 return (
    <div className="bg-white rounded-xl border border-neutral-200 p-8 text-center my-6 max-w-md mx-auto shadow-sm">
      <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-500 mx-auto mb-2">
        <FiInbox className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-medium text-neutral-800 mb-1">{title}</h3>
      <p className="text-xs text-neutral-500 mb-4 leading-relaxed">{message}</p>
      {actionHref && (
        <Link
 to={actionHref}
 className="inline-flex items-center text-xs font-medium text-teal-700 bg-teal-50 px-4 py-2 rounded-lg hover:bg-teal-100 transition-colors border border-teal-200"
        >
          <FiArrowLeft className="w-3.5 h-3.5 mr-2" />
          {actionText}
        </Link>
      )}
    </div>
  );
}
