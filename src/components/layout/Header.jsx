import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
 FiSearch,
 FiFileText,
 FiMenu,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import SearchModal from "../common/SearchModal";
const Logo = "/logo/A2V  Groups Logo.png";

export default function Header({ onToggleMobileSidebar }) {
 const [isSearchOpen, setIsSearchOpen] = useState(false);
 const { itemCount } = useQuote();
 useEffect(() => {
   function openSearch(event) {
     if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
       event.preventDefault();
       setIsSearchOpen(true);
     }
   }
   window.addEventListener("keydown", openSearch);
   return () => window.removeEventListener("keydown", openSearch);
 }, []);

 return (
    <>
      <header className="app-header sticky top-0 z-30 border-b border-black/10 bg-white text-neutral-900">
        <div className="mx-auto px-2 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-1 sm:gap-4">
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center gap-1 sm:gap-4">
            <button
 onClick={onToggleMobileSidebar}
 className="lg:hidden p-3 text-neutral-300 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
 aria-label="Toggle Navigation Menu"
            >
              <FiMenu className="w-5 h-5" />
            </button>

            <Link to="/" className="flex items-center group">
              <img
 src={Logo}
 alt=""
 className="w-9 h-9 min-[360px]:w-12 min-[360px]:h-12 sm:w-14 sm:h-14 object-contain"
              />
              <div>
                <div className="text-lg sm:text-2xl font-medium tracking-tight whitespace-nowrap flex items-center gap-2 ml-2">
 A2V PRINTS
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Global Search Bar Trigger */}
          <div className="min-w-0 flex-1 max-w-lg hidden md:block">
            <button
 onClick={() => setIsSearchOpen(true)}
 className="product-search w-full flex items-center justify-between px-4 py-2 rounded-sm bg-white/10 border border-white/15 text-neutral-200 hover:text-white hover:border-white/30 hover:bg-white/15 transition-colors text-xs text-left group cursor-pointer"
            >
              <span className="flex items-center">
                <FiSearch className="w-4 h-4 text-neutral-500 group-hover:text-teal-400 mr-2 transition-colors" />
 Search by product name or code
              </span>
              <kbd className="hidden lg:inline-block px-2 py-1 text-xs font-medium text-neutral-500 bg-neutral-900 rounded border border-neutral-700">
 Ctrl + K
              </kbd>
            </button>
          </div>

          {/* Right: Quick Actions */}
          <div className="flex items-center gap-0 sm:gap-2">
            <Link to="/quotes" aria-label={`My Quote, ${itemCount} items`}
              className="flex items-center justify-center gap-2 bg-neutral-900 text-white min-h-11 px-3 sm:px-4 text-sm font-medium hover:bg-[#255d50]">
              <FiFileText aria-hidden="true" className="size-4" />
              <span className="hidden min-[420px]:inline">My Quote</span>
              <span className="tabular-nums">{itemCount}</span>
            </Link>
            <button
 onClick={() => setIsSearchOpen(true)}
 aria-label="Search products"
 className="md:hidden p-3 text-neutral-300 hover:text-white rounded-lg hover:bg-neutral-800 cursor-pointer"
            >
              <FiSearch className="w-5 h-5" />
            </button>
          
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <SearchModal
 isOpen={isSearchOpen}
 onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
