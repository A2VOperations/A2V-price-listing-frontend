import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  FiClock,
  FiSearch,
  FiChevronDown,
  FiChevronUp,
  FiUser,
  FiPhone,
  FiMail,
  FiBriefcase,
  FiTrash2,
  FiRefreshCw,
  FiPackage,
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
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Incoming Quotes" }]} />

      {/* Page Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
            <FiInbox className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Incoming Quotes
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Quotes sent by salespeople from the Quote Builder — review details
              and mark as Okay / Read.
            </p>
          </div>
        </div>
        {counts.pending > 0 && (
          <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-orange-100 text-orange-800 border border-orange-200 px-3 py-1 text-xs font-bold">
            <FiClock className="w-3.5 h-3.5" />
            {counts.pending} Pending Review
          </span>
        )}
      </div>

      {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Quotes
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {counts.all}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
              Pending / New
            </p>
            <p className="text-2xl font-black text-amber-600 mt-1">
              {counts.pending}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Marked Okay / Read
            </p>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              {counts.read}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Quote Value
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              ₹{totalValue.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Toolbar: Filter Tabs + Search + Refresh */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: "all", label: `All (${counts.all})` },
              { id: "pending", label: `Pending (${counts.pending})` },
              { id: "read", label: `Okay / Read (${counts.read})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <FiSearch className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder="Search salesperson, client, ref, product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={loadQuotes}
              disabled={loading}
              className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Refresh quotes"
            >
              <FiRefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 mt-3">
              Loading incoming quotes...
            </p>
          </div>
        ) : filteredQuotes.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-2">
            <FiInbox className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">
              No quotes found
            </h3>
            <p className="text-xs text-slate-500">
              {quotes.length === 0
                ? "When a salesperson clicks 'Send to Manager' on the Quote Builder, it will appear here."
                : "Try changing the filter tab or search text."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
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
                  className={`bg-white rounded-xl border transition-all overflow-hidden ${
                    isRead
                      ? "border-slate-200"
                      : "border-orange-300 ring-1 ring-orange-200/70 shadow-xs"
                  }`}
                >
                  {/* Summary Row */}
                  <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isRead
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-orange-100 text-orange-800 border border-orange-200"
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
                              New Quote
                            </>
                          )}
                        </span>

                        <span className="text-sm font-black text-slate-900">
                          {quote.quoteRef}
                        </span>

                        <span className="text-xs text-slate-500">
                          {formatDateTime(quote.createdAt)}
                        </span>
                      </div>

                      <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                          <FiUser className="w-3.5 h-3.5 text-orange-600" />
                          Sent by: {quote.salespersonName}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                          <FiPackage className="w-3.5 h-3.5" />
                          {quote.itemCount}{" "}
                          {quote.itemCount === 1 ? "Product" : "Products"}
                        </span>
                        {(quote.customer?.clientName ||
                          quote.customer?.companyName) && (
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <FiBriefcase className="w-3.5 h-3.5 text-slate-400" />
                            {quote.customer.clientName || "—"}
                            {quote.customer.companyName
                              ? ` (${quote.customer.companyName})`
                              : ""}
                          </span>
                        )}
                      </div>

                      {productPreview && (
                        <p className="text-xs text-slate-500 truncate">
                          {productPreview}
                        </p>
                      )}

                      {isRead && quote.readBy?.name && (
                        <p className="text-[11px] font-medium text-emerald-700">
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
                    <div className="flex items-center flex-wrap gap-2.5 flex-shrink-0">
                      <div className="text-right mr-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Quote Total
                        </p>
                        <p className="text-lg font-black text-slate-900">
                          ₹{Number(quote.totalAmount || 0).toLocaleString()}
                        </p>
                      </div>

                      {!isRead ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(quote, "read")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <FiCheckCircle className="w-3.5 h-3.5" />
                          Mark as Read / Okay
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(quote, "pending")}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <FiRotateCcw className="w-3.5 h-3.5" />
                          Mark Pending
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : quote._id)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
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
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete quote"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Product & Client Details */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5 space-y-4">
                      {/* Client Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-white p-3.5 rounded-lg border border-slate-200">
                        <div className="flex items-center gap-2 text-slate-700">
                          <FiUser className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            <strong>Client:</strong>{" "}
                            {quote.customer?.clientName || "Not provided"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <FiPhone className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            <strong>Phone:</strong>{" "}
                            {quote.customer?.phone || "Not provided"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <FiMail className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            <strong>Email:</strong>{" "}
                            {quote.customer?.email || "Not provided"}
                          </span>
                        </div>
                        {quote.customer?.notes && (
                          <div className="sm:col-span-3 pt-2 border-t border-slate-100 text-slate-600">
                            <strong>Salesperson Note:</strong>{" "}
                            {quote.customer.notes}
                          </div>
                        )}
                      </div>

                      {/* Itemized Products */}
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Products in this Quote ({quote.itemCount})
                        </h4>

                        {(quote.items || []).map((it, idx) => {
                          const opts = renderSelectedOptions(it.selectedOptions);
                          const itemTotal =
                            it?.calculation?.totalAmount || 0;
                          return (
                            <div
                              key={it.id || idx}
                              className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                            >
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                                    {idx + 1}
                                  </span>
                                  <h5 className="text-sm font-bold text-slate-900">
                                    {it.productName}
                                  </h5>
                                  {it.productCode && (
                                    <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                      {it.productCode}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs text-slate-600">
                                  <strong>Qty:</strong> {it.quantity}{" "}
                                  {it.unitName || "Units"}
                                </p>

                                {opts.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {opts.map(([key, val]) => (
                                      <span
                                        key={key}
                                        className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] text-slate-700"
                                      >
                                        <span className="font-semibold capitalize">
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
                                <p className="text-sm font-black text-slate-900">
                                  ₹{Number(itemTotal).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Optional Manager / Admin Note + Acknowledge */}
                      <div className="bg-white rounded-lg border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                        <input
                          type="text"
                          placeholder="Optional note (e.g. Okay, proceed with order)"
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
                          className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(quote, "read")}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white whitespace-nowrap disabled:opacity-50 cursor-pointer"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                          {isRead ? "Update Note" : "Okay / Mark as Read"}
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
