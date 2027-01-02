import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiHome } from "react-icons/fi";

export default function Breadcrumb({ items = [] }) {
 return (
    <nav className="flex items-center text-xs text-neutral-600 mb-6 overflow-x-auto">
      <Link
 to="/"
 className="flex items-center hover:text-teal-700 transition-colors font-medium text-neutral-600"
      >
        <FiHome className="w-3.5 h-3.5 mr-2 text-neutral-500" />
 Dashboard
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <FiChevronRight className="w-3.5 h-3.5 mx-2 text-neutral-500 flex-shrink-0" />
          {item.href ? (
            <Link
 to={item.href}
 className="hover:text-teal-700 transition-colors font-medium text-neutral-600 truncate max-w-[150px]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-neutral-900 font-medium truncate max-w-[200px]">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
