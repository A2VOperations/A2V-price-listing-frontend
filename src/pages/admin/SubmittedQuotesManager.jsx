import React, { useState, useEffect, useCallback, useMemo } from "react";
import { QuoteHeading, QuoteStatus } from "@/components/quote/QuoteLayout";
import Breadcrumb from "@/components/common/Breadcrumb";
import { useAuth } from "@/context/AuthContext";
import {
 fetchSubmittedQuotesApi,
 updateSubmittedQuoteStatusApi,
 deleteSubmittedQuoteApi,
} from "@/services/api";
import {
 FiInbox,
 FiCheckCircle,
 FiSearch,
 FiChevronDown,
 FiChevronUp,
 FiUser,
 FiPhone,
 FiMail,
 FiTrash2,
 FiRefreshCw,
 FiAlertCircle,
 FiRotateCcw,
} from "react-icons/fi";

function formatDateTime(dateStr) {
 if (!dateStr) return "";
 const d = new Date(dateStr);
 return d.toLocaleString("en-IN", {
 day: "2-digit",
 month: "short",
 year: "numeric",
 hour: "2-digit",
 minute: "2-digit",
  });
}

function renderSelectedOptions(options) {
 if (!options || typeof options !== "object") return [];
 return Object.entries(options).filter(
    ([, val]) => val !== null && val !== undefined && String(val).trim() !== ""
  );
}

export default function SubmittedQuotesManager() {
 const { token } = useAuth();
 const [quotes, setQuotes] = useState([]);
 const [counts, setCounts] = useState({ all: 0, pending: 0, read: 0 });
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [statusFilter, setStatusFilter] = useState("all"); // all | pending | read
 const [searchTerm, setSearchTerm] = useState("");
 const [expandedId, setExpandedId] = useState(null);
 const [noteDrafts, setNoteDrafts] = useState({});
 const [updatingId, setUpdatingId] = useState(null);

 const loadQuotes = useCallback(async () => {
 try {
 setLoading(true);
 setError("");
 const res = await fetchSubmittedQuotesApi({}, token);
 setQuotes(Array.isArray(res?.data) ? res.data : []);
 setCounts(res?.counts || { all: 0, pending: 0, read: 0 });
    } catch (err) {
 setError(err.message || "Failed to load incoming quotes.");
    } finally {
 setLoading(false);
    }
  }, [token]);

 useEffect(() => {
 loadQuotes();
  }, [loadQuotes]);

 const filteredQuotes = useMemo(() => {
 const q = searchTerm.toLowerCase().trim();
 return quotes.filter((item) => {
 if (statusFilter !== "all" && item.status !== statusFilter) return false;
 if (!q) return true;
 const productNames = (item.items || [])
        .map((it) => String(it?.productName || "").toLowerCase())
        .join(" ");
 return (
 String(item.quoteRef || "").toLowerCase().includes(q) ||
 String(item.salespersonName || "").toLowerCase().includes(q) ||
 String(item.customer?.clientName || "").toLowerCase().includes(q) ||
 String(item.customer?.companyName || "").toLowerCase().includes(q) ||
 String(item.customer?.phone || "").toLowerCase().includes(q) ||
 productNames.includes(q)
      );
    });
  }, [quotes, statusFilter, searchTerm]);

 const totalValue = useMemo(
    () => quotes.reduce((sum, q) => sum + (Number(q.totalAmount) || 0), 0),
 [quotes]
  );

 const handleToggleStatus = async (quote, targetStatus) => {
 if (updatingId) return;
 try {
 setUpdatingId(quote._id);
 const note =
 noteDrafts[quote._id] !== undefined
          ? noteDrafts[quote._id]
 : quote.managerNote || "";

 const res = await updateSubmittedQuoteStatusApi(
 quote._id,
        { status: targetStatus, managerNote: note },
 token
      );
 const updated = res?.data;

 setQuotes((prev) =>
 prev.map((q) => (q._id === quote._id ? updated : q))
      );
 setCounts((prev) => {
 if (quote.status === targetStatus) return prev;
 if (targetStatus === "read") {
 return {
            ...prev,
 pending: Math.max(0, prev.pending - 1),
 read: prev.read + 1,
          };
        }
 return {
          ...prev,
 pending: prev.pending + 1,
 read: Math.max(0, prev.read - 1),
        };
      });
    } catch (err) {
 window.alert(err.message || "Failed to update quote status.");
    } finally {
 setUpdatingId(null);
    }
  };

 const handleDelete = async (quote) => {
 if (
      !window.confirm(
        `Delete submitted quote ${quote.quoteRef}? This cannot be undone.`
      )
    ) {
 return;
    }
 try {
 setUpdatingId(quote._id);
 await deleteSubmittedQuoteApi(quote._id, token);
 setQuotes((prev) => prev.filter((q) => q._id !== quote._id));
 setCounts((prev) => ({
 all: Math.max(0, prev.all - 1),
 pending:
 quote.status === "pending"
            ? Math.max(0, prev.pending - 1)
 : prev.pending,
 read: quote.status === "read" ? Math.max(0, prev.read - 1) : prev.read,
      }));
    } catch (err) {
 window.alert(err.message || "Failed to delete quote.");
    } finally {
 setUpdatingId(null);
    }
  };

 return (
    <div className="space-y-5 py-2 sm:py-3">
      <Breadcrumb items={[{ label: "Incoming Quotes" }]} />

      <QuoteHeading title="Incoming Quotes" description="Review client details and products, then mark the quote as read.">
        <div className="sm:text-right">
          <p className="text-xs text-neutral-600">Value of all quotes</p>
          <p className="text-2xl font-semibold text-[#255d50] tabular-nums">₹{totalValue.toLocaleString()}</p>
        </div>
      </QuoteHeading>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div role="group" aria-label="Filter by status" className="grid grid-cols-3 border border-neutral-200 bg-white">
          {[
            { id: "all", label: "All" },
            { id: "pending", label: "Pending" },
            { id: "read", label: "Read" },
          ].map(tab => (
            <button key={tab.id} type="button" aria-pressed={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className="min-h-11 px-1 sm:px-4 text-sm font-semibold text-neutral-700 cursor-pointer hover:bg-[#edf4f1] aria-pressed:bg-[#255d50] aria-pressed:text-white">
              {tab.label} <span className="tabular-nums">({counts[tab.id]})</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 xl:w-[46%]">
          <div className="relative flex-1">
            <FiSearch aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input type="search" aria-label="Search incoming quotes by reference, client, phone, salesperson or product"
              placeholder="Find a quote, client or product" value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="h-11 w-full border border-neutral-300 bg-white pl-10 pr-2 text-sm focus:outline-[#255d50]" />
          </div>
          <button type="button" onClick={loadQuotes} disabled={loading} title="Refresh quotes" aria-label="Refresh quotes"
            className="grid size-11 shrink-0 place-items-center border border-neutral-300 bg-white text-[#255d50] hover:bg-[#edf4f1]">
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">{loading ? "Loading quotes" : filteredQuotes.length + " results"}</p>

        {/* Error */}
        {error && (
          <div role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="bg-white border border-neutral-200 p-12 text-center">
            <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-neutral-500 mt-2">
 Loading incoming quotes...
            </p>
          </div>
        ) : filteredQuotes.length === 0 ? (
          <div className="bg-white border border-neutral-200 px-4 py-10 text-center space-y-2">
            <FiInbox className="w-8 h-8 text-[#255d50] mx-auto" />
            <h3 className="text-lg font-semibold text-neutral-900">
 No quotes found
            </h3>
            <p className="text-sm text-neutral-600">
              {quotes.length === 0
                ? "Quotes sent by your sales team will appear here."
 : "Try a different status or search term."}
            </p>
            {(searchTerm || statusFilter !== "all") && (
              <button type="button" onClick={() => { setSearchTerm(""); setStatusFilter("all"); }}
                className="min-h-11 px-4 text-sm font-semibold text-[#255d50] hover:underline">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuotes.map((quote) => {
 const isRead = quote.status === "read";
 const isExpanded = expandedId === quote._id;
 const isBusy = updatingId === quote._id;
 const productPreview = (quote.items || [])
                .map((it) => it?.productName)
                .filter(Boolean)
                .join(", ");

 return (
                <article
 key={quote._id}
 className={`border border-neutral-200 bg-white ${!isRead ? "border-l-[3px] border-l-[#255d50]" : ""}`}
                >
                  <div className="flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                        <QuoteStatus isRead={isRead} />
                        <span className="font-semibold text-neutral-900">{quote.quoteRef}</span>
                        <span>{formatDateTime(quote.createdAt)}</span>
                      </div>
                      <h2 className="text-lg font-semibold leading-tight">
                        {[quote.customer?.clientName, quote.customer?.companyName].filter(Boolean).join(" / ") || "Client not provided"}
                      </h2>
                      <p className="text-sm text-neutral-600">
                        Sent by {quote.salespersonName}
                      </p>
                      <p className="line-clamp-2 text-sm text-neutral-700">
                        <span className="font-semibold">{quote.itemCount} {quote.itemCount === 1 ? "product" : "products"}</span>
                        {productPreview && " · " + productPreview}
                      </p>
                      {isRead && quote.readBy?.name && (
                        <p className="text-xs font-medium text-emerald-700">
 Acknowledged by <strong>{quote.readBy.name}</strong>
                          {quote.readAt
                            ? ` on ${formatDateTime(quote.readAt)}`
 : ""}
                          {quote.managerNote
                            ? ` • Note: "${quote.managerNote}"`
 : ""}
                        </p>
                      )}
                    </div>

                    {/* Right Side: Total + Quick Actions */}
                    <div className="flex flex-wrap items-center gap-2 xl:w-96 xl:shrink-0 xl:justify-end">
                      <div className="w-full xl:text-right">
                        <p className="text-xs font-medium  tracking-wider text-neutral-500">
 Quote total
                        </p>
                        <p className="text-xl font-semibold tabular-nums text-[#255d50]">
                          ₹{Number(quote.totalAmount || 0).toLocaleString()}
                        </p>
                      </div>

                      {!isRead ? (
                        <button
 type="button"
 disabled={isBusy}
 onClick={() => handleToggleStatus(quote, "read")}
 className="inline-flex items-center gap-1 min-h-11 bg-[#255d50] hover:bg-[#183f35] px-2 sm:px-3 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <FiCheckCircle className="w-3.5 h-3.5" />
 Mark as read
                        </button>
                      ) : (
                        <button
 type="button"
 disabled={isBusy}
 onClick={() => handleToggleStatus(quote, "pending")}
 className="inline-flex items-center gap-1 min-h-11 border border-neutral-300 bg-white hover:bg-neutral-50 px-2 sm:px-3 py-2 text-sm font-medium text-neutral-700 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <FiRotateCcw className="w-3.5 h-3.5" />
 Mark pending
                        </button>
                      )}

                      <button
 type="button"
 aria-expanded={isExpanded}
 onClick={() =>
 setExpandedId(isExpanded ? null : quote._id)
                        }
 className="inline-flex items-center gap-1 min-h-11 border border-neutral-200 bg-white hover:bg-neutral-100 px-2 sm:px-3 py-2 text-sm font-medium text-neutral-700 cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
 Hide <FiChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
 Details <FiChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>

                      <button
 type="button"
 disabled={isBusy}
 onClick={() => handleDelete(quote)}
 className="inline-flex items-center justify-center size-11 text-neutral-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
 title="Delete quote"
 aria-label={`Delete quote ${quote.quoteRef}`}
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Product & Client Details */}
                  {isExpanded && (
                    <div className="border-t border-neutral-100 bg-neutral-50/70 p-4 sm:p-6 space-y-4">
                      {/* Client Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm bg-white p-4 rounded-lg border border-neutral-200">
                        <div className="flex items-center gap-2 text-neutral-700">
                          <FiUser className="w-3.5 h-3.5 text-neutral-500" />
                          <span>
                            <strong>Client:</strong>{" "}
                            {quote.customer?.clientName || "Not provided"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <FiPhone className="w-3.5 h-3.5 text-neutral-500" />
                          <span>
                            <strong>Phone:</strong>{" "}
                            {quote.customer?.phone || "Not provided"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          <FiMail className="w-3.5 h-3.5 text-neutral-500" />
                          <span>
                            <strong>Email:</strong>{" "}
                            {quote.customer?.email || "Not provided"}
                          </span>
                        </div>
                        {quote.customer?.notes && (
                          <div className="sm:col-span-3 pt-2 border-t border-neutral-100 text-neutral-600">
                            <strong>Salesperson Note:</strong>{" "}
                            {quote.customer.notes}
                          </div>
                        )}
                      </div>

                      {/* Itemized Products */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-medium  tracking-wider text-neutral-600">
 Products ({quote.itemCount})
                        </h4>

                        {(quote.items || []).map((it, idx) => {
 const opts = renderSelectedOptions(it.selectedOptions);
 const itemTotal =
 it?.calculation?.totalAmount || 0;
 return (
                            <div
 key={it.id || idx}
 className="bg-white border border-neutral-200 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                            >
                              <div className="space-y-2 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-neutral-900 text-xs font-medium text-white">
                                    {idx + 1}
                                  </span>
                                  <h5 className="text-sm font-medium text-neutral-900">
                                    {it.productName}
                                  </h5>
                                  {it.productCode && (
                                    <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-1 rounded">
                                      {it.productCode}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs text-neutral-600">
                                  <strong>Qty:</strong> {it.quantity}{" "}
                                  {it.unitName || "Units"}
                                </p>

                                {opts.length > 0 && (
                                  <div className="flex flex-wrap gap-2 pt-1">
                                    {opts.map(([key, val]) => (
                                      <span
 key={key}
 className="rounded-md bg-neutral-100 border border-neutral-200 px-2 py-1 text-xs text-neutral-700"
                                      >
                                        <span className="font-medium capitalize">
                                          {key}:
                                        </span>{" "}
                                        {typeof val === "object"
                                          ? JSON.stringify(val)
 : String(val)}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="text-right flex-shrink-0">
                                <p className="text-sm font-medium text-neutral-900">
                                  ₹{Number(itemTotal).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Optional Manager / Admin Note + Acknowledge */}
                      <div className="bg-white border border-neutral-200 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                        <input
 type="text"
 aria-label="Manager note"
 placeholder="Add a manager note (optional)"
 value={
 noteDrafts[quote._id] !== undefined
                              ? noteDrafts[quote._id]
 : quote.managerNote || ""
                          }
 onChange={(e) =>
 setNoteDrafts((prev) => ({
                              ...prev,
 [quote._id]: e.target.value,
                            }))
                          }
 className="flex-1 min-h-11 px-3 py-2 text-sm border border-neutral-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <button
 type="button"
 disabled={isBusy}
 onClick={() => handleToggleStatus(quote, "read")}
 className="inline-flex items-center justify-center gap-2 min-h-11 bg-[#255d50] hover:bg-[#183f35] px-3 py-2 text-sm font-medium text-white whitespace-nowrap disabled:opacity-50 cursor-pointer"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                          {isRead ? "Save note" : "Mark as read"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
    </div>
  );
}
