import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiHome } from "react-icons/fi";

export default function Breadcrumb({ items = [] }) {
  return (
    <nav className="flex items-center text-xs text-slate-600 mb-6 overflow-x-auto">
      <Link
        to="/"
        className="flex items-center hover:text-[#255D50] transition-colors font-medium text-slate-600"
      >
        <FiHome className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
        Dashboard
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <FiChevronRight className="w-3.5 h-3.5 mx-2 text-slate-400 flex-shrink-0" />
          {item.href ? (
            <Link
              to={item.href}
              className="hover:text-[#255D50] transition-colors font-medium text-slate-600 truncate max-w-[150px]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-900 font-semibold truncate max-w-[200px]">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
