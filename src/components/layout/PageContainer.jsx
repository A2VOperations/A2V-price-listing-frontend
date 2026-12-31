"use client";

import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import offsetBg from "@/assets/images/services/offset-printing.jpg";

export default function PageContainer({ children }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login" || pathname === "/admin/login";

  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased selection:bg-orange-600 selection:text-white">
        <main className="flex-1 flex flex-col min-w-0">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col font-sans text-slate-900 antialiased selection:bg-orange-600 selection:text-white bg-slate-950">
      {/* Shared glossy full-page printing press background */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden no-print" aria-hidden="true">
        <img
          src={offsetBg}
          alt=""
          className="w-full h-full object-cover object-center scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-black/25" />
      </div>

      <Header onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

      <div className="relative z-10 flex-1 flex w-full mx-auto">
        <Sidebar
          isOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 p-3 sm:p-6 lg:p-8 overflow-y-auto max-w-full min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
