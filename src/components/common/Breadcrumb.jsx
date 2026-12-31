import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiHome } from "react-icons/fi";

export default function Breadcrumb({ items = [] }) {
  return (
    <nav className="inline-flex items-center text-xs text-slate-700 mb-4 overflow-x-auto px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-md border border-white/70 shadow-sm max-w-full">
      <Link
        to="/"
        className="flex items-center hover:text-orange-600 transition-colors font-semibold text-slate-700"
      >
        <FiHome className="w-3.5 h-3.5 mr-1 text-orange-600" />
        Dashboard
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <FiChevronRight className="w-3.5 h-3.5 mx-1.5 text-slate-400 flex-shrink-0" />
          {item.href ? (
            <Link
              to={item.href}
              className="hover:text-orange-600 transition-colors font-semibold text-slate-700 truncate max-w-[150px]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-950 font-bold truncate max-w-[200px]">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
