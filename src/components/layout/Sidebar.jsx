import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiLayers,
  FiTag,
  FiBookOpen,
  FiMaximize2,
  FiFileText,
  FiInbox,
  FiSliders,
  FiX,
  FiChevronRight,
  FiUser,
  FiShield,
  FiLogOut,
  FiLogIn,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { fetchUnreadSubmittedQuotesCountApi } from "@/services/api";

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const pathname = location.pathname;
  const navigate = useNavigate();
  const { user, token, isAuthenticated, isAdmin, isManagerOrAdmin, logout } = useAuth();
  const [unreadQuotesCount, setUnreadQuotesCount] = useState(0);

  useEffect(() => {
    if (!isManagerOrAdmin || !isAuthenticated) {
      setUnreadQuotesCount(0);
      return;
    }
    let active = true;
    fetchUnreadSubmittedQuotesCountApi(token)
      .then((count) => {
        if (active) setUnreadQuotesCount(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token, isManagerOrAdmin, isAuthenticated, pathname]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to sign out?")) {
      logout();
      navigate("/login");
    }
  };

  const mainNavItems = [
    { label: "Dashboard", href: "/", icon: FiGrid },
    { label: "Quote Builder", href: "/quotes", icon: FiFileText },
    ...(isManagerOrAdmin
      ? [
          {
            label: "Incoming Quotes",
            href: "/incoming-quotes",
            icon: FiInbox,
            badge: unreadQuotesCount,
          },
          { label: "Admin Panel", href: "/admin", icon: FiSliders },
        ]
      : []),
  ];

  const serviceNavItems = [
    { label: "Offset Printing", href: "/service/offset", icon: FiLayers },
    { label: "Digital Printing", href: "/service/digital", icon: FiTag },
    { label: "Mini Offset Printing", href: "/service/mini-offset", icon: FiBookOpen },
    { label: "Flex Printing", href: "/service/flex", icon: FiMaximize2 },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-950/55 backdrop-blur-xl text-slate-200 border-r border-white/15 w-64 select-none overflow-y-auto shadow-[4px_0_24px_rgba(0,0,0,0.2)]">
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-slate-800">
        <span className="text-sm font-bold text-white uppercase tracking-wider">Navigation</span>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded-md cursor-pointer"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation: Main Menu */}
      <div className="p-3 space-y-1">
        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Main Menu
        </div>
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-md font-medium transition-all ${
                isActive
                  ? "bg-orange-600 text-white font-semibold shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span className="truncate">{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
                      isActive
                        ? "bg-white text-orange-700"
                        : "bg-orange-600 text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <FiChevronRight className={`w-4 h-4 ${isActive ? "text-white opacity-80" : "text-slate-600"}`} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Sidebar Footer with User Profile */}
      <div className="mt-auto p-3 border-t border-white/10 bg-black/20">
        {isAuthenticated ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 ${
                  isAdmin
                    ? "bg-gradient-to-tr from-purple-600 to-indigo-600 text-white"
                    : "bg-gradient-to-tr from-orange-600 to-amber-600 text-white"
                }`}
              >
                {isAdmin ? <FiShield className="w-4 h-4" /> : <FiUser className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {user?.name || user?.username}
                </p>
                <p className="text-[10px] uppercase font-bold text-orange-400">
                  {user?.role === "admin"
                    ? "Admin"
                    : user?.role === "manager"
                      ? "Manager"
                      : "Sales"}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-700/50 rounded-lg transition-colors cursor-pointer"
              title="Sign Out"
            >
              <FiLogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
          >
            <FiLogIn className="w-4 h-4" />
            Sign In to Portal
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block flex-shrink-0 h-[calc(100vh-4rem)] sticky top-16 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <div className="relative z-50 flex-1 max-w-xs w-full">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
