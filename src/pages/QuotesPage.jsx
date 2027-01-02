import React, { useState, useEffect, useCallback, useMemo } from "react";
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
 FiPlus,
 FiCheckCircle,
 FiClock,
 FiX,
 FiMessageCircle,
} from "react-icons/fi";

export default function QuotesPage() {
 const { quoteItems, removeFromQuote, itemCount, clientInfo } = useQuote();
 const { token, isAuthenticated } = useAuth();

 const [sentBanner, setSentBanner] = useState(null);
 const [sentQuotes, setSentQuotes] = useState([]);
 const [loadingSent, setLoadingSent] = useState(false);

 const printRef = useMemo(
    () => `Q-A2V-${String(Date.now()).slice(-4)}`,
 []
  );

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
      <Breadcrumb items={[{ label: "Quote Builder" }]} />

      {/* Success Banner after sending quote to Manager */}
      {sentBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="flex items-start gap-4">
            <FiCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-1" />
            <div>
              <p className="text-sm font-medium text-emerald-950">
 Quote {sentBanner.quoteRef} sent to Manager
              </p>
              <p className="text-xs text-emerald-800 mt-1">
                {sentBanner.itemCount || 0}{" "}
                {(sentBanner.itemCount || 0) === 1 ? "product" : "products"}
                {sentBanner.totalAmount
                  ? ` · ₹${Number(sentBanner.totalAmount).toLocaleString()}`
 : ""}
                . Status updates appear below once reviewed.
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
 className="inline-flex items-center gap-2 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-100 px-4 py-2 text-xs font-medium text-emerald-800 transition-colors cursor-pointer"
            >
              <FiMessageCircle className="w-3.5 h-3.5" />
 Send on WhatsApp
            </button>
            <button
 type="button"
 onClick={() => setSentBanner(null)}
 className="p-2 text-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer"
 aria-label="Dismiss notification"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Printable Invoice Header (Visible when printing) */}
      <div className="hidden print:block mb-8 border-b border-neutral-300 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-medium text-neutral-900">A2V PRINTS</h1>
            <p className="text-xs text-neutral-600">
 Official Product Quotation & Sales Reference
            </p>
          </div>
          <div className="text-right text-xs text-neutral-600">
            <div>
              <strong>Date:</strong> {new Date().toLocaleDateString()}
            </div>
            <div>
              <strong>Quote Ref:</strong> {printRef}
            </div>
          </div>
        </div>

        {clientInfo && (clientInfo.clientName || clientInfo.companyName) && (
          <div className="mt-4 p-4 bg-neutral-50 rounded border border-neutral-200 text-xs">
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

      {/* Page Header */}
      <div className="bg-white rounded-xl border border-neutral-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-lg font-medium text-neutral-900 tracking-tight">
 Client Quotation
            {itemCount > 0 && (
              <span className="ml-2 text-sm font-medium text-neutral-500 tabular-nums">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            )}
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
 Review configured items, add client details, and send to the manager.
          </p>
        </div>

        <Link
 to="/"
 className="inline-flex items-center justify-center px-4 h-9 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors flex-shrink-0"
        >
          <FiPlus className="w-4 h-4 mr-2" />
 Add Product
        </Link>
      </div>

      {/* Main Content Grid */}
      {itemCount > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Configured Line Items */}
          <div className="xl:col-span-7 space-y-4">
            <div className="flex items-center justify-between no-print">
              <h2 className="text-xs font-medium text-neutral-500  tracking-wider">
 Line Items
              </h2>
              <span className="text-xs text-neutral-500 tabular-nums">
                {itemCount} configured
              </span>
            </div>
            {quoteItems.map((item, idx) => (
              <QuoteItem
 key={item.id || idx}
 item={item}
 index={idx}
 onRemove={removeFromQuote}
              />
            ))}
          </div>

          {/* Right: Sticky Client Details & Summary */}
          <div className="xl:col-span-5">
            <QuoteSummary onQuoteSent={handleQuoteSent} />
          </div>
        </div>
      ) : (
        <EmptyState
 title="Your Quote Cart is Empty"
 message="You haven't added any configured products to the active client quote yet. Browse categories to add your first item."
 actionText="Browse Categories"
 actionHref="/"
        />
      )}

      {/* Recently Sent Quotes */}
      {sentQuotes.length > 0 && (
        <section className="bg-white rounded-xl border border-neutral-200 overflow-hidden no-print">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h2 className="text-sm font-medium text-neutral-900">
 Recently Sent Quotes
              <span className="ml-2 text-xs font-medium text-neutral-500 tabular-nums">
                ({sentQuotes.length})
              </span>
            </h2>
            {loadingSent && (
              <span className="text-xs text-neutral-500">Refreshing...</span>
            )}
          </div>

          <div className="divide-y divide-neutral-100">
            {sentQuotes.slice(0, 8).map((q) => {
 const isRead = q.status === "read";
 return (
                <div
 key={q._id}
 className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/70 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-medium text-neutral-900 tabular-nums">
                        {q.quoteRef}
                      </span>
                      <span className="text-neutral-500">·</span>
                      <span className="text-neutral-600 tabular-nums">
                        {q.itemCount} {q.itemCount === 1 ? "item" : "items"}
                      </span>
                      {q.customer?.clientName && (
                        <>
                          <span className="text-neutral-500">·</span>
                          <span className="text-neutral-700 font-medium">
                            {q.customer.clientName}
                            {q.customer.companyName
                              ? ` (${q.customer.companyName})`
 : ""}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 truncate">
                      {(q.items || []).map((it) => it.productName).join(", ")}
                    </p>
                    {isRead && q.readBy?.name && (
                      <p className="text-xs text-emerald-700">
 Approved by <strong>{q.readBy.name}</strong>
                        {q.managerNote ? ` — "${q.managerNote}"` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="font-medium text-neutral-900 text-sm tabular-nums">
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
 className="p-2 rounded-lg border border-neutral-200 text-neutral-500 hover:text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50 transition-colors cursor-pointer"
 title="Send quote on WhatsApp"
                    >
                      <FiMessageCircle className="w-4 h-4" />
                    </button>
                    <span
 className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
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
 Pending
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
