"use client";

import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function PageContainer({ children }) {
 const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
 const { pathname } = useLocation();
 const isLoginPage = pathname === "/login" || pathname === "/admin/login";

 if (isLoginPage) {
 return (
      <div className="min-h-screen bg-neutral-100 flex flex-col text-neutral-900 antialiased">
        <main className="flex-1 flex flex-col min-w-0">{children}</main>
      </div>
    );
  }

 return (
    <div className="min-h-screen bg-neutral-100 flex flex-col text-neutral-900 antialiased">
      <Header onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

      <div className="flex-1 flex w-full mx-auto">
        <Sidebar
 isOpen={mobileSidebarOpen}
 onClose={() => setMobileSidebarOpen(false)}
        />

        <main className="app-content flex-1 min-w-0 max-w-full p-3 sm:p-4 xl:p-6">
          <div className="mx-auto max-w-[1360px] sm:px-2">{children}</div>
        </main>
      </div>
    </div>
  );
}
