import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
 FiSearch,
 FiFileText,
 FiMenu,
 FiUser,
 FiShield,
 FiLogOut,
 FiLogIn,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import SearchModal from "../common/SearchModal";
const Logo = "/logo/A2V  Groups Logo.png";

export default function Header({ onToggleMobileSidebar }) {
 const [isSearchOpen, setIsSearchOpen] = useState(false);
 const { itemCount } = useQuote();
 const { user, isAuthenticated, isAdmin, logout } = useAuth();
 const navigate = useNavigate();

 const handleLogout = () => {
 if (window.confirm("Are you sure you want to sign out?")) {
 logout();
 navigate("/login");
    }
  };

 return (
    <>
      <header className="sticky top-0 z-30 bg-neutral-900 text-white border-b border-black/10">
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
 alt="logo"
 className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
              />
              <div>
                <div className="text-lg sm:text-2xl font-medium tracking-tight text-white flex items-center gap-2 ml-2">
 A2V PRINTS
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Global Search Bar Trigger */}
          <div className="min-w-0 flex-1 max-w-lg hidden md:block">
            <button
 onClick={() => setIsSearchOpen(true)}
 className="w-full flex items-center justify-between px-4 py-2 rounded-sm bg-white/10 border border-white/15 text-neutral-200 hover:text-white hover:border-white/30 hover:bg-white/15 transition-colors text-xs text-left group cursor-pointer"
            >
              <span className="flex items-center">
                <FiSearch className="w-4 h-4 text-neutral-500 group-hover:text-teal-400 mr-2 transition-colors" />
 Search product name
              </span>
              <kbd className="hidden lg:inline-block px-2 py-1 text-xs font-medium text-neutral-500 bg-neutral-900 rounded border border-neutral-700">
 Ctrl + K
              </kbd>
            </button>
          </div>

          {/* Right: Quick Actions */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Mobile Search Button */}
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
