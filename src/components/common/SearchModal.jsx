import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiSearch, FiX, FiArrowRight, FiTag, FiBox } from "react-icons/fi";
import { useData } from "@/context/DataContext";
import ProductImage from "./ProductImage";

export default function SearchModal({ isOpen, onClose }) {
 const [query, setQuery] = useState("");
 const [results, setResults] = useState([]);
 const { searchProducts } = useData();

 useEffect(() => {
 if (query.trim() && searchProducts) {
 setResults(searchProducts(query));
    } else {
 setResults([]);
    }
  }, [query, searchProducts]);

  // Handle ESC key press
 useEffect(() => {
 const handleKeyDown = (e) => {
 if (e.key === "Escape") onClose();
 if ((e.metaKey || e.ctrlKey) && e.key === "k") {
 e.preventDefault();
 isOpen ? onClose() : null;
      }
    };
 window.addEventListener("keydown", handleKeyDown);
 return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

 if (!isOpen) return null;

 return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[min(8dvh,4rem)] px-2 sm:px-4 bg-neutral-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-xs overflow-hidden border border-neutral-200 flex flex-col max-h-[84dvh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-2 border-b border-neutral-100 bg-neutral-50/50">
          <FiSearch className="w-5 h-5 text-neutral-500 mr-2 flex-shrink-0" />
          <input
 type="text"
 placeholder="Search products by name, code (e.g. VC-001), category, or spec..."
 className="min-w-0 flex-1 bg-transparent text-neutral-800 placeholder-neutral-400 text-base lg:text-sm focus:outline-none"
 value={query}
 onChange={(e) => setQuery(e.target.value)}
 autoFocus
          />
          {query && (
            <button
 onClick={() => setQuery("")}
 className="p-1 text-neutral-500 hover:text-neutral-600 rounded-md mr-2"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
          <button
 onClick={onClose}
 className="px-3 py-2 text-xs text-neutral-500 hover:text-neutral-700 bg-neutral-200/60 rounded font-medium"
          >
 ESC
          </button>
        </div>

        {/* Results Body */}
        <div className="overflow-y-auto p-4 flex-1">
          {query.trim() === "" ? (
            <div className="py-8 text-center text-neutral-500 text-xs">
              <FiBox className="w-8 h-8 mx-auto mb-2 opacity-50" />
 Start typing to search products across all 14 categories...
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-neutral-500 text-sm">
 No products matching &quot;
              <span className="font-medium text-neutral-800">{query}</span>
              &quot;
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs font-medium text-neutral-500  tracking-wider mb-2">
 Search Results ({results.length})
              </div>
              {results.map((product) => (
                <Link
 key={product.id}
 to={`/product/${product.slug}`}
 onClick={onClose}
 className="flex items-center p-4 rounded-lg hover:bg-teal-50/70 border border-transparent hover:border-teal-100 transition-all group"
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 mr-2 border border-neutral-200">
                    <ProductImage src={product.image} alt={product.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-1 rounded border border-teal-100">
                        {product.code}
                      </span>
                      <span className="text-sm font-medium text-neutral-800 truncate group-hover:text-teal-700 transition-colors">
                        {product.name}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-500 flex items-center mt-1 space-x-4">
                      <span>
 Min: {product.minQuantity} {product.unitName || "Units"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right ml-4 flex-shrink-0">
                    <div className="text-xs text-neutral-500">Starting</div>
                    <div className="text-sm font-medium text-neutral-900">
                      ₹{product.basePrice.toLocaleString()}
                    </div>
                  </div>
                  <FiArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-teal-700 ml-2 transition-colors" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
