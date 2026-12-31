import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import { fetchSubmittedQuotesApi } from "@/services/api";
import { openWhatsAppQuote } from "@/utils/whatsappQuote";
import Breadcrumb from "@/components/common/Breadcrumb";
import QuoteItem from "@/components/quote/QuoteItem";
import QuoteSummary from "@/components/quote/QuoteSummary";
import EmptyState from "@/components/common/EmptyState";
import {
  FiFileText,
  FiPlus,
  FiCheckCircle,
  FiClock,
  FiSend,
  FiX,
  FiMessageCircle,
} from "react-icons/fi";

export default function QuotesPage() {
  const { quoteItems, removeFromQuote, itemCount, clientInfo } = useQuote();
  const { token, isAuthenticated } = useAuth();

  const [sentBanner, setSentBanner] = useState(null);
  const [sentQuotes, setSentQuotes] = useState([]);
  const [loadingSent, setLoadingSent] = useState(false);

  const loadSentQuotes = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoadingSent(true);
      const res = await fetchSubmittedQuotesApi({}, token);
      setSentQuotes(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch sent quotes:", err.message);
    } finally {
      setLoadingSent(false);
    }
  }, [token, isAuthenticated]);

  useEffect(() => {
    loadSentQuotes();
  }, [loadSentQuotes]);

  const handleQuoteSent = (savedQuote) => {
    setSentBanner(savedQuote || { quoteRef: "Submitted" });
    loadSentQuotes();
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: "Client Quotation Manager" }]} />

      {/* Success Banner after sending quote to Manager */}
      {sentBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start justify-between gap-3 no-print">
          <div className="flex items-start gap-3">
            <FiCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-emerald-900">
                Quote {sentBanner.quoteRef} sent to Manager & Admin!
              </p>
              <p className="text-xs text-emerald-700 mt-0.5">
                {sentBanner.itemCount || 0}{" "}
                {(sentBanner.itemCount || 0) === 1 ? "product" : "products"} submitted
                {sentBanner.totalAmount
                  ? ` • Total ₹${Number(sentBanner.totalAmount).toLocaleString()}`
                  : ""}
                . You can track when it is marked as Okay / Read below.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() =>
                openWhatsAppQuote({
                  quoteRef: sentBanner.quoteRef,
                  salespersonName: sentBanner.salespersonName,
                  customer: sentBanner.customer,
                  items: sentBanner.items || [],
                  totalAmount: sentBanner.totalAmount,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb858] px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <FiMessageCircle className="w-3.5 h-3.5" />
              Send on WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setSentBanner(null)}
              className="p-1 text-emerald-600 hover:bg-emerald-100 rounded-lg cursor-pointer"
              aria-label="Dismiss notification"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Printable Invoice Header (Visible when printing) */}
      <div className="hidden print:block mb-8 border-b border-slate-300 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900">A2V PRINTS</h1>
            <p className="text-xs text-slate-600">
              Official Product Quotation & Sales Reference
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div>
              <strong>Date:</strong> {new Date().toLocaleDateString()}
            </div>
            <div>
              <strong>Quote Ref:</strong> Q-A2V-
              {Math.floor(1000 + Math.random() * 9000)}
            </div>
          </div>
        </div>

        {clientInfo && (clientInfo.clientName || clientInfo.companyName) && (
          <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-200 text-xs">
            <div>
              <strong>Client:</strong> {clientInfo.clientName || "N/A"}
            </div>
            <div>
              <strong>Company:</strong> {clientInfo.companyName || "N/A"}
            </div>
            <div>
              <strong>Contact:</strong> {clientInfo.phone || "N/A"} |{" "}
              {clientInfo.email || "N/A"}
            </div>
          </div>
        )}
      </div>

      {/* Standard Web Page Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FiFileText className="w-5 h-5 text-orange-600" />
            Client Quotation Cart ({itemCount}{" "}
            {itemCount === 1 ? "Item" : "Items"})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Compile configured printing products, review itemized breakdown, and
            send directly to Manager & Admin.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg shadow-xs transition-colors"
        >
          <FiPlus className="w-4 h-4 mr-1.5" />
          Add More Products
        </Link>
      </div>

      {/* Main Quote Content Grid */}
      {itemCount > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Configured Quote Items List (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="inline-block rounded-lg bg-white/85 backdrop-blur-md border border-white/70 px-3 py-1.5 text-xs font-bold text-slate-900 uppercase tracking-wider shadow-sm no-print">
              Configured Line Items
            </h3>
            {quoteItems.map((item, idx) => (
              <QuoteItem
                key={item.id || idx}
                item={item}
                index={idx}
                onRemove={removeFromQuote}
              />
            ))}
          </div>

          {/* Client Info & Financial Totals Sidebar (5 Cols) */}
          <div className="lg:col-span-5">
            <QuoteSummary onQuoteSent={handleQuoteSent} />
          </div>
        </div>
      ) : (
        <EmptyState
          title="Your Quote Cart is Empty"
          message="You haven't added any configured products to the active client quote yet. Browse categories or search products to begin."
          actionText="Browse Categories"
          actionHref="/"
        />
      )}

      {/* Sent Quotes History (Salesperson sees status: Pending vs Okay / Read) */}
      {sentQuotes.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden no-print">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FiSend className="w-4 h-4 text-emerald-600" />
              Recently Sent Quotes ({sentQuotes.length})
            </h2>
            {loadingSent && (
              <span className="text-xs text-slate-400">Refreshing...</span>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {sentQuotes.slice(0, 8).map((q) => {
              const isRead = q.status === "read";
              return (
                <div
                  key={q._id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900">
                        {q.quoteRef}
                      </span>
                      <span className="text-slate-500">
                        • {q.itemCount}{" "}
                        {q.itemCount === 1 ? "Product" : "Products"}
                      </span>
                      {q.customer?.clientName && (
                        <span className="text-slate-600">
                          • {q.customer.clientName}
                          {q.customer.companyName
                            ? ` (${q.customer.companyName})`
                            : ""}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {(q.items || []).map((it) => it.productName).join(", ")}
                    </p>
                    {isRead && q.readBy?.name && (
                      <p className="text-[11px] text-emerald-700">
                        Marked Okay by <strong>{q.readBy.name}</strong>
                        {q.managerNote ? ` — "${q.managerNote}"` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="font-bold text-slate-900 text-sm">
                      ₹{Number(q.totalAmount || 0).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsAppQuote({
                          quoteRef: q.quoteRef,
                          salespersonName: q.salespersonName,
                          customer: q.customer,
                          items: q.items || [],
                          totalAmount: q.totalAmount,
                        })
                      }
                      className="p-1.5 rounded-lg bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20 transition-colors cursor-pointer"
                      title="Send quote on WhatsApp"
                    >
                      <FiMessageCircle className="w-4 h-4" />
                    </button>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isRead
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {isRead ? (
                        <>
                          <FiCheckCircle className="w-3 h-3" />
                          Okay / Read
                        </>
                      ) : (
                        <>
                          <FiClock className="w-3 h-3" />
                          Pending Review
                        </>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
