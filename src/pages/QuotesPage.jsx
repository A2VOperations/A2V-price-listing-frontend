import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import { fetchSubmittedQuotesApi } from "@/services/api";
import { openWhatsAppQuote } from "@/utils/whatsappQuote";
import Breadcrumb from "@/components/common/Breadcrumb";
import QuoteItem from "@/components/quote/QuoteItem";
import QuoteSummary from "@/components/quote/QuoteSummary";
import { QuoteHeading, QuoteStatus } from "@/components/quote/QuoteLayout";
import { formatCurrency } from "@/utils/formatters";
import {
 FiPlus,
 FiCheckCircle,
 FiFileText,
 FiX,
 FiMessageCircle,
} from "react-icons/fi";

export default function QuotesPage() {
 const { quoteItems, removeFromQuote, itemCount, clientInfo, totalQuoteAmount } = useQuote();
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
    <div className="space-y-5 py-2 sm:py-3">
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

      <QuoteHeading title="Quote Builder" description={itemCount
        ? "Review the products and client details before sending your quote."
        : "Choose a product and check its price to start a quote."}>
        {itemCount > 0 && (
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-[#255d50]">
            <FiPlus /> Add product
          </Link>
        )}
      </QuoteHeading>

      {/* Main Content Grid */}
      {itemCount > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left: Configured Line Items */}
          <div className="xl:col-span-7 space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 border border-neutral-200 bg-white p-4">
              <h2 className="text-lg font-semibold">Products ({itemCount})</h2>
              <div className="text-right">
                <p className="text-xs text-neutral-600">Quote total</p>
                <p className="text-2xl font-semibold text-[#255d50] tabular-nums">{formatCurrency(totalQuoteAmount)}</p>
              </div>
              <a href="#client-details" className="w-full border-t border-neutral-200 pt-3 text-sm font-semibold text-[#255d50] xl:hidden">
                Go to client details and summary
              </a>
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

          {/* Client details and summary */}
          <div className="xl:col-span-5">
            <QuoteSummary onQuoteSent={handleQuoteSent} />
          </div>
        </div>
      ) : (
        <section className="border border-neutral-200 bg-white px-4 py-10 text-center">
          <FiFileText className="mx-auto size-8 text-[#255d50]" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">No products in this quote</h2>
          <p className="mt-1 text-sm text-neutral-600">Select <strong>Add to My Quote</strong> on a product or calculator page.</p>
          <Link to="/" className="mt-5 inline-flex min-h-11 items-center gap-2 bg-[#255d50] px-4 text-sm font-semibold text-white hover:bg-[#183f35]">
            <FiPlus /> Browse printing services
          </Link>
        </section>
      )}

      {/* Recently sent quotes */}
      {sentQuotes.length > 0 && (
        <section className="bg-white border border-neutral-200 overflow-hidden no-print">
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-900">
 Recently sent quotes
              <span className="ml-2 text-xs font-medium text-neutral-500 tabular-nums">
                ({sentQuotes.length > 8 ? "8 of " : ""}{sentQuotes.length})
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
                      {(q.customer?.clientName || q.customer?.companyName) && (
                        <>
                          <span className="text-neutral-500">·</span>
                          <span className="text-neutral-700 font-medium">
                            {[q.customer.clientName, q.customer.companyName].filter(Boolean).join(" / ")}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-neutral-600 line-clamp-2">
                      {(q.items || []).map((it) => it.productName).join(", ")}
                    </p>
                    {isRead && q.readBy?.name && (
                      <p className="text-xs text-emerald-700">
 Read by <strong>{q.readBy.name}</strong>
                        {q.managerNote ? ` — "${q.managerNote}"` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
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
 className="p-3 border border-neutral-200 text-neutral-500 hover:text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50 transition-colors cursor-pointer"
 title="Send quote on WhatsApp"
                    >
                      <FiMessageCircle className="w-4 h-4" />
                    </button>
                    <QuoteStatus isRead={isRead} />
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
