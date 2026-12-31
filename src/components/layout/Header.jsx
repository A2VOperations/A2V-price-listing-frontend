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
      <header className="sticky top-0 z-30 bg-slate-950/60 backdrop-blur-xl text-white border-b border-white/15 shadow-[0_8px_30px_rgba(0,0,0,0.28)]">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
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
                <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-1.5 ml-2">
                  A2V PRINTS
                </div>
              </div>
            </Link>
          </div>

          {/* Center: Global Search Bar Trigger */}
          <div className="flex-1 max-w-lg hidden md:block">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg bg-white/10 border border-white/15 text-slate-200 hover:text-white hover:border-white/30 hover:bg-white/15 transition-all text-xs text-left group shadow-inner backdrop-blur-md cursor-pointer"
            >
              <span className="flex items-center">
                <FiSearch className="w-4 h-4 text-slate-400 group-hover:text-orange-400 mr-2.5 transition-colors" />
                Search product name
              </span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-900 rounded border border-slate-700">
                Ctrl + K
              </kbd>
            </button>
          </div>

          {/* Right: Quick Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Mobile Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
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
