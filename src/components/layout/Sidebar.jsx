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
 const calculator = pathname.match(/^\/calculators?(?:\/([^/]+))?\/?$/);
 const section = calculator && (calculator[1] || new URLSearchParams(location.search).get("tab") || "standee");
 const activeCalculator = section === "sales-bill-books" ? "sales-bill-book" : section;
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
    <div className="illustrated-sidebar flex flex-col h-full text-white/90 border-r border-white/10 w-full lg:w-64 select-none overflow-y-auto overscroll-contain">
      {/* Mobile Drawer Header */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-neutral-800">
        <span className="text-sm font-medium text-white  tracking-wider">Navigation</span>
        <button
 onClick={onClose}
 aria-label="Close navigation"
 className="p-3 text-neutral-300 hover:text-white rounded-md cursor-pointer"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation: Main Menu */}
      <div className="p-4 space-y-1">
        <div className="px-4 py-2 text-xs font-medium  tracking-wider text-neutral-500">
 Main Menu
        </div>
        {mainNavItems.map((item) => {
 const Icon = item.icon;
 const isActive = pathname === item.href || (item.href === "/admin" && pathname.startsWith("/admin/"));
 return (
            <Link
 key={item.href}
 to={item.href}
 aria-current={isActive ? "page" : undefined}
 onClick={onClose}
 className={`flex items-center justify-between min-h-11 px-4 py-2 rounded-sm text-sm font-medium transition-colors ${
 isActive
                  ? "bg-teal-700 text-white font-medium"
 : "text-neutral-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <div className="flex items-center space-x-2 min-w-0">
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-neutral-500"}`} />
                <span className="truncate">{item.label}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {item.badge > 0 && (
                  <span
 className={`rounded-full px-2 py-1 text-xs font-medium leading-none ${
 isActive
                        ? "bg-white text-teal-700"
 : "bg-teal-700 text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <FiChevronRight className={`w-4 h-4 ${isActive ? "text-white/80" : "text-neutral-500"}`} />
              </div>
            </Link>
          );
        })}
      </div>

      <nav className="px-4 pt-2" aria-label="Price calculators">
        <h2 className="px-4 py-2 text-xs font-semibold tracking-wider text-white/75">Price calculators</h2>
        {[
          ["stickers", "Stickers", FiTag],
          ["sales-bill-book", "Bill books", FiBookOpen],
          ["flex-board", "Flex boards", FiMaximize2],
          ["standee", "Standees", FiLayers],
        ].map(([slug, label, Icon]) => (
          <Link key={slug} to={`/calculators/${slug}`} onClick={onClose}
            aria-current={activeCalculator === slug ? "page" : undefined}
            className="flex items-center gap-2 rounded-sm min-h-11 px-4 text-sm text-white hover:bg-white/10 focus-visible:outline-white">
            <Icon aria-hidden="true" />{label}
          </Link>
        ))}
      </nav>

      {/* Sidebar Footer with User Profile */}
      <div className="mt-auto p-4 border-t border-white/10">
        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-sm font-medium  text-neutral-100 flex-shrink-0">
                {(user?.name || user?.username || "U")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")}
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-lg font-medium text-neutral-100 truncate">
                  {user?.name || user?.username}
                </p>
                <p className="text-sm text-neutral-500">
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
 className="p-2 text-neutral-500 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
 title="Sign out"
 aria-label="Sign out"
            >
              <FiLogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
 to="/login"
 onClick={onClose}
 className="flex items-center justify-center gap-2 w-full py-2 px-4 bg-gradient-to-r from-teal-600 to-amber-600 hover:from-teal-500 hover:to-amber-500 text-white text-xs font-medium rounded-xl shadow-xs transition-all"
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
      <aside className="hidden lg:block flex-shrink-0 h-[calc(100dvh-4rem)] sticky top-16 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
 className="fixed inset-0 bg-neutral-900/70 backdrop-blur-xs transition-opacity"
 onClick={onClose}
          />
          <div className="relative z-50 w-72 max-w-[88vw]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
