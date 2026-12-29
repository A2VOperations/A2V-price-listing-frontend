import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import {
  fetchSubmittedQuotesApi,
  updateSubmittedQuoteStatusApi,
} from "@/services/api";
import AdminLayout from "./AdminLayout";
import {
  FiFolder,
  FiBox,
  FiLayers,
  FiPlus,
  FiSliders,
  FiCheckCircle,
  FiHelpCircle,
  FiInbox,
  FiClock,
} from "react-icons/fi";

export default function AdminDashboard() {
  const { categories, products, loading } = useData();
  const { token } = useAuth();

  const [incomingQuotes, setIncomingQuotes] = useState([]);
  const [quoteCounts, setQuoteCounts] = useState({
    all: 0,
    pending: 0,
    read: 0,
  });
  const [loadingQuotes, setLoadingQuotes] = useState(true);
  const [markingId, setMarkingId] = useState(null);

  const loadIncomingQuotes = useCallback(async () => {
    try {
      setLoadingQuotes(true);
      const res = await fetchSubmittedQuotesApi({}, token);
      setIncomingQuotes(Array.isArray(res?.data) ? res.data : []);
      setQuoteCounts(res?.counts || { all: 0, pending: 0, read: 0 });
    } catch (err) {
      console.error("Failed to fetch incoming quotes:", err.message);
    } finally {
      setLoadingQuotes(false);
    }
  }, [token]);

  useEffect(() => {
    loadIncomingQuotes();
  }, [loadIncomingQuotes]);

  const handleMarkAsRead = async (quote) => {
    try {
      setMarkingId(quote._id);
      const res = await updateSubmittedQuoteStatusApi(
        quote._id,
        { status: "read" },
        token
      );
      setIncomingQuotes((prev) =>
        prev.map((q) => (q._id === quote._id ? res.data : q))
      );
      setQuoteCounts((prev) => ({
        ...prev,
        pending: Math.max(0, prev.pending - 1),
        read: prev.read + 1,
      }));
    } catch (err) {
      window.alert(err.message || "Failed to mark quote as read.");
    } finally {
      setMarkingId(null);
    }
  };

  // Compute unique sub-categories
  const subCategoriesSet = new Set();
  let totalVariantsCount = 0;

  products.forEach((p) => {
    if (p.subCategory) subCategoriesSet.add(p.subCategory);
    if (p.variantCombinations && Array.isArray(p.variantCombinations)) {
      totalVariantsCount += p.variantCombinations.length;
    }
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Categories
              </p>
              {loading ? (
                <div className="w-12 h-7 bg-slate-200 rounded animate-pulse mt-1"></div>
              ) : (
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {categories.length}
                </h3>
              )}
              <Link
                to="/admin/categories"
                className="text-[11px] font-bold text-orange-600 hover:underline mt-2 inline-block"
              >
                Manage Categories &rarr;
              </Link>
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
              <FiFolder className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Sub-Categories
              </p>
              {loading ? (
                <div className="w-12 h-7 bg-slate-200 rounded animate-pulse mt-1"></div>
              ) : (
                <h3 className="text-2xl font-black text-amber-600 mt-1">
                  {subCategoriesSet.size}
                </h3>
              )}
              <span className="text-[11px] text-slate-400 mt-2 block">
                Across all product lines
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <FiLayers className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Products & Lines
              </p>
              {loading ? (
                <div className="w-12 h-7 bg-slate-200 rounded animate-pulse mt-1"></div>
              ) : (
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {products.length}
                </h3>
              )}
              <Link
                to="/admin/products"
                className="text-[11px] font-bold text-orange-600 hover:underline mt-2 inline-block"
              >
                Manage Products &rarr;
              </Link>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <FiBox className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-orange-200 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-orange-700 uppercase tracking-wider">
                Incoming Quotes
              </p>
              {loadingQuotes ? (
                <div className="w-12 h-7 bg-slate-200 rounded animate-pulse mt-1"></div>
              ) : (
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {quoteCounts.pending}
                  <span className="text-xs font-semibold text-slate-400 ml-1.5">
                    / {quoteCounts.all} total
                  </span>
                </h3>
              )}
              <Link
                to="/incoming-quotes"
                className="text-[11px] font-bold text-orange-600 hover:underline mt-2 inline-block"
              >
                Review Quotes &rarr;
              </Link>
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
              <FiInbox className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Recent Incoming Quotes from Salespeople */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FiInbox className="w-5 h-5 text-orange-600" />
              <h2 className="font-bold text-base text-slate-900">
                Recent Quotes Sent by Salespeople
              </h2>
              {quoteCounts.pending > 0 && (
                <span className="rounded-full bg-orange-100 text-orange-800 px-2.5 py-0.5 text-[11px] font-bold">
                  {quoteCounts.pending} new
                </span>
              )}
            </div>
            <Link
              to="/incoming-quotes"
              className="text-xs font-bold text-orange-600 hover:underline whitespace-nowrap"
            >
              View All Quotes &rarr;
            </Link>
          </div>

          {loadingQuotes ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Loading incoming quotes...
            </div>
          ) : incomingQuotes.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No quotes submitted yet. Quotes sent from the Quote Builder will
              appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {incomingQuotes.slice(0, 5).map((q) => {
                const isRead = q.status === "read";
                return (
                  <div
                    key={q._id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center flex-wrap gap-2 text-xs">
                        <span className="font-black text-slate-900">
                          {q.quoteRef}
                        </span>
                        <span className="font-semibold text-slate-700">
                          {q.salespersonName}
                        </span>
                        <span className="text-indigo-700 font-semibold">
                          • {q.itemCount}{" "}
                          {q.itemCount === 1 ? "product" : "products"}
                        </span>
                        {q.customer?.clientName && (
                          <span className="text-slate-500">
                            • {q.customer.clientName}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {(q.items || []).map((it) => it.productName).join(", ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm font-black text-slate-900">
                        ₹{Number(q.totalAmount || 0).toLocaleString()}
                      </span>

                      {isRead ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold">
                          <FiCheckCircle className="w-3 h-3" />
                          Okay
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={markingId === q._id}
                          onClick={() => handleMarkAsRead(q)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <FiCheckCircle className="w-3 h-3" />
                          Mark Okay
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* System Hierarchy Overview */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-slate-900 font-bold text-base">
            <FiHelpCircle className="w-5 h-5 text-orange-600" />
            <h2>Catalog Structure & Editing Guide</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                1. Category Level
              </span>
              <h3 className="font-bold text-xs text-slate-800">
                Main Categories
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                e.g. <em>Visiting Cards</em>, <em>Flex Board</em>,{" "}
                <em>ATM Pouches</em>. Appears on the home dashboard grid.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-700">
                2. Sub-Category Level
              </span>
              <h3 className="font-bold text-xs text-slate-800">
                Sub-Category Grouping
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                e.g. <em>500 GSM CARDS (QTY. 500 CARDS)</em>,{" "}
                <em>400 GSM CARDS</em>. Groups cards on category pages with
                custom color banners.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                3. Product & Sub-Sub Variations
              </span>
              <h3 className="font-bold text-xs text-slate-800">
                Variations & Options
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                e.g. <em>500 GSM + Velvet + Die Cut</em>. Includes dropdown
                choices, custom pricing tiers, and specs.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Action Navigation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/admin/categories"
            className="p-5 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 transition-all flex items-center justify-between text-orange-950 group"
          >
            <div>
              <h3 className="font-bold text-sm">Main Categories</h3>
              <p className="text-xs text-orange-700 mt-1">
                Catalog category hierarchy.
              </p>
            </div>
            <FiPlus className="w-5 h-5 group-hover:scale-125 transition-transform" />
          </Link>

          <Link
            to="/admin/products"
            className="p-5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-all flex items-center justify-between text-emerald-900 group"
          >
            <div>
              <h3 className="font-bold text-sm">Products & Tiers</h3>
              <p className="text-xs text-emerald-700 mt-1">
                Variants, specs & retail prices.
              </p>
            </div>
            <FiPlus className="w-5 h-5 group-hover:scale-125 transition-transform" />
          </Link>

          <Link
            to="/admin/printing-rates"
            className="p-5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 transition-all flex items-center justify-between text-amber-950 group"
          >
            <div>
              <h3 className="font-bold text-sm">Printing Masters</h3>
              <p className="text-xs text-amber-700 mt-1">
                Paper, offset, digital & binding.
              </p>
            </div>
            <FiPlus className="w-5 h-5 group-hover:scale-125 transition-transform" />
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
