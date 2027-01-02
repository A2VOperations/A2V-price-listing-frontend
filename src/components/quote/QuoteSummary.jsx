"use client";

import React, { useState } from "react";
import {
 FiPrinter,
 FiTrash2,
 FiUser,
 FiBriefcase,
 FiPhone,
 FiMail,
 FiSend,
 FiAlertCircle,
 FiMessageCircle,
} from "react-icons/fi";
import { useQuote } from "@/context/QuoteContext";
import { useAuth } from "@/context/AuthContext";
import { submitQuoteToManagerApi } from "@/services/api";
import { openWhatsAppQuote } from "@/utils/whatsappQuote";
import { formatCurrency } from "@/utils/formatters";

const INPUT_CLASS =
  "w-full h-11 pl-10 pr-2 border border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-500 focus:bg-white focus:border-[#255d50] focus:ring-2 focus:ring-neutral-900/5 focus:outline-none transition-colors";

export default function QuoteSummary({ onQuoteSent }) {
 const {
 quoteItems,
 clientInfo,
 updateClientInfo,
 subtotalQuoteAmount,
 totalGstAmount,
 totalQuoteAmount,
 clearQuote,
 itemCount,
  } = useQuote();
 const { user, token } = useAuth();

 const [sending, setSending] = useState(false);
 const [sendError, setSendError] = useState("");

 const handlePrint = () => {
 window.print();
  };

 const handleShareWhatsApp = () => {
 if (itemCount === 0) return;
 openWhatsAppQuote({
 salespersonName: user?.name || user?.username || "",
 customer: clientInfo,
 items: quoteItems,
 totalAmount: totalQuoteAmount,
    });
  };

 const handleSendToManager = async () => {
 if (itemCount === 0 || sending) return;
 setSendError("");

 try {
 setSending(true);
 const result = await submitQuoteToManagerApi(
        {
 customer: clientInfo,
 items: quoteItems,
 subtotalAmount: subtotalQuoteAmount,
 gstAmount: totalGstAmount,
 totalAmount: totalQuoteAmount,
        },
 token
      );

 clearQuote();
 if (onQuoteSent) {
 onQuoteSent(result?.data);
      }
    } catch (err) {
 setSendError(err.message || "Failed to send quote to manager.");
    } finally {
 setSending(false);
    }
  };

 return (
    <div className="space-y-4 scroll-mt-20" id="client-details">
      {/* Client Information Card */}
      <div className="bg-white border border-neutral-200 p-4 sm:p-5 space-y-4">
        <div className="border-b border-neutral-100 pb-2">
          <h3 className="text-lg font-semibold text-neutral-900">
 Client details
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
 Optional. These details go to the manager with the quote.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quote-name" className="block text-sm font-medium text-neutral-700 mb-1">
 Contact name
            </label>
            <div className="relative">
              <input id="quote-name"
 type="text"
 placeholder="Rajesh Kumar"
 value={clientInfo.clientName}
 onChange={(e) => updateClientInfo({ clientName: e.target.value })}
 className={INPUT_CLASS}
              />
              <FiUser className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="quote-company" className="block text-sm font-medium text-neutral-700 mb-1">
 Company
            </label>
            <div className="relative">
              <input id="quote-company"
 type="text"
 placeholder="Apex Enterprises"
 value={clientInfo.companyName}
 onChange={(e) => updateClientInfo({ companyName: e.target.value })}
 className={INPUT_CLASS}
              />
              <FiBriefcase className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="quote-phone" className="block text-sm font-medium text-neutral-700 mb-1">
 Phone
            </label>
            <div className="relative">
              <input id="quote-phone"
 type="tel"
 placeholder="+91 98765 43210"
 value={clientInfo.phone}
 onChange={(e) => updateClientInfo({ phone: e.target.value })}
 className={INPUT_CLASS}
              />
              <FiPhone className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="quote-email" className="block text-sm font-medium text-neutral-700 mb-1">
 Email
            </label>
            <div className="relative">
              <input id="quote-email"
 type="email"
 placeholder="client@company.com"
 value={clientInfo.email}
 onChange={(e) => updateClientInfo({ email: e.target.value })}
 className={INPUT_CLASS}
              />
              <FiMail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="quote-notes" className="block text-sm font-medium text-neutral-700 mb-1">
 Notes
            </label>
            <textarea id="quote-notes"
 rows={2}
 placeholder="Delivery timeline, advance terms, or special instructions"
 value={clientInfo.notes}
 onChange={(e) => updateClientInfo({ notes: e.target.value })}
 className="w-full px-4 py-2 border border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-500 focus:bg-white focus:border-[#255d50] focus:ring-2 focus:ring-neutral-900/5 focus:outline-none resize-y transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Summary & Actions Card */}
      <div className="bg-white border border-neutral-200 p-4 sm:p-5 space-y-6">
        <div className="border-b border-neutral-100 pb-2">
          <h3 className="text-lg font-semibold text-neutral-900">
 Quote summary
          </h3>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center text-neutral-600">
            <span>Products</span>
            <span className="font-medium text-neutral-900 tabular-nums">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="flex justify-between items-center text-neutral-600">
            <span>Subtotal</span>
            <span className="font-medium text-neutral-900 tabular-nums">
              {formatCurrency(subtotalQuoteAmount)}
            </span>
          </div>

          <div className="p-3 bg-[#edf4f1] flex flex-wrap gap-2 justify-between items-center">
            <div>
              <div className="text-sm font-medium text-neutral-900">Total payable</div>
              <div className="text-xs text-neutral-500">
 Includes all selected option fees
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#255d50] tabular-nums">
              {formatCurrency(totalQuoteAmount)}
            </div>
          </div>
        </div>

        {sendError && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-1" />
            <span>{sendError}</span>
          </div>
        )}

        {/* Clear Action Hierarchy */}
        <div className="space-y-2 pt-1">
          <button
 type="button"
 onClick={handleSendToManager}
 disabled={itemCount === 0 || sending}
 className="w-full min-h-12 px-4 font-semibold text-sm bg-[#255d50] text-white hover:bg-[#183f35] disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {sending ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <FiSend className="w-4 h-4" />
                <span>Send to manager</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
 type="button"
 onClick={handleShareWhatsApp}
 disabled={itemCount === 0}
 className="min-h-11 px-2 font-medium text-sm border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <FiMessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>

            <button
 type="button"
 onClick={handlePrint}
 disabled={itemCount === 0}
 className="min-h-11 px-2 font-medium text-sm border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <FiPrinter className="w-4 h-4" />
              <span>Print quote</span>
            </button>
          </div>

          <button
 type="button"
 onClick={clearQuote}
 disabled={itemCount === 0 || sending}
 className="w-full min-h-11 text-sm font-medium text-neutral-500 hover:text-rose-600 disabled:opacity-40 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
            <span>Clear quote</span>
          </button>
        </div>
      </div>
    </div>
  );
}
