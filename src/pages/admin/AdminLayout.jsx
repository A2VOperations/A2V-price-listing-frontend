import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
 FiGrid,
 FiFolder,
 FiBox,
 FiUsers,
 FiArrowLeft,
 FiCheckCircle,
 FiAlertCircle,
 FiRefreshCw,
 FiLogOut,
 FiUser,
 FiShield,
 FiSliders,
} from "react-icons/fi";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";

export default function AdminLayout({ children }) {
 const location = useLocation();
 const pathname = location.pathname;
 const navigate = useNavigate();
 const { isBackendConnected, refreshData, loading } = useData();
 const { user, logout } = useAuth();

 const handleLogout = () => {
 if (
 window.confirm("Are you sure you want to sign out from the Admin Portal?")
    ) {
 logout();
 navigate("/login");
    }
  };

 const navItems = [
    { label: "Dashboard", href: "/admin", icon: FiGrid },
    { label: "Categories", href: "/admin/categories", icon: FiFolder },
    { label: "Products & Subcategories", href: "/admin/products", icon: FiBox },
    {
 label: "Printing Masters & Rates",
 href: "/admin/printing-rates",
 icon: FiSliders,
    },
    { label: "User Management", href: "/admin/users", icon: FiUsers },
  ];

 return (
    <div className="space-y-6">
      {/* Admin Top Header Banner */}
      <div className="bg-neutral-900 text-white rounded-2xl p-6 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="hidden sm:block p-4 bg-gradient-to-tr from-teal-600 to-amber-600 rounded-xl text-white font-medium shadow-xs">
            <FiGrid className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-medium tracking-tight">
 Admin & Database Manager
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-2 text-xs text-neutral-300 bg-neutral-800 px-2 py-1 rounded-lg border border-neutral-700">
                <FiShield className="w-3 h-3 text-teal-400" />
                <span>
                  {user?.role === "manager" ? "Manager" : "Admin"}:{" "}
                  <strong className="text-white">
                    {user?.name || user?.username || "admin"}
                  </strong>
                </span>
              </span>

              {isBackendConnected ? (
                <span className="inline-flex items-center gap-1 text-xs  font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded-full">
                  <FiCheckCircle className="w-3 h-3" /> Live MongoDB Database
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs  font-medium bg-red-500/20 text-red-300 border border-red-500/30 px-2 py-1 rounded-full">
                  <FiAlertCircle className="w-3 h-3" /> MongoDB Disconnected
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
 onClick={() => refreshData()}
 disabled={loading}
 className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl border border-neutral-700 transition-colors cursor-pointer"
          >
            <FiRefreshCw
 className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
 Refresh
          </button>

          <Link
 to="/"
 className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl border border-neutral-700 transition-colors"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
 Store View
          </Link>

          <button
 onClick={handleLogout}
 className="flex items-center gap-2 px-4 py-2 text-xs font-medium bg-rose-600/90 hover:bg-rose-600 text-white rounded-xl transition-colors shadow-xs cursor-pointer"
 title="Sign out from portal"
          >
            <FiLogOut className="w-3.5 h-3.5" />
 Sign Out
          </button>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 pb-2 overflow-x-auto">
        {navItems.map((item) => {
 const Icon = item.icon;
 const isActive =
 pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));
 return (
            <Link
 key={item.href}
 to={item.href}
 className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
 isActive
                  ? "bg-teal-700 text-white shadow-xs"
 : "bg-white text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 border border-neutral-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div>{children}</div>
    </div>
  );
}
