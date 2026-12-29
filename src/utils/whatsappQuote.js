/**
 * Formats a quote into a clean, readable WhatsApp message and opens wa.me.
 * No API key needed — user simply taps Send in WhatsApp / WhatsApp Web.
 */

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function formatOptionEntries(options) {
  if (!options || typeof options !== "object") return "";
  const parts = Object.entries(options)
    .filter(
      ([, val]) =>
        val !== null &&
        val !== undefined &&
        String(val).trim() !== "" &&
        typeof val !== "object"
    )
    .slice(0, 6)
    .map(([key, val]) => `${key}: ${val}`);
  return parts.join(" | ");
}

export function buildQuoteWhatsAppMessage({
  quoteRef = "",
  salespersonName = "",
  customer = {},
  items = [],
  totalAmount = 0,
}) {
  const lines = [];

  lines.push("*A2V PRINTS — New Quote*");
  if (quoteRef) {
    lines.push(`*Ref:* ${quoteRef}`);
  }
  lines.push(`*Date:* ${new Date().toLocaleDateString("en-IN")}`);
  if (salespersonName) {
    lines.push(`*Salesperson:* ${salespersonName}`);
  }

  const clientLines = [];
  if (customer?.clientName) clientLines.push(`Name: ${customer.clientName}`);
  if (customer?.companyName) clientLines.push(`Company: ${customer.companyName}`);
  if (customer?.phone) clientLines.push(`Phone: ${customer.phone}`);
  if (customer?.email) clientLines.push(`Email: ${customer.email}`);

  if (clientLines.length > 0) {
    lines.push("");
    lines.push("*Client Details*");
    clientLines.forEach((l) => lines.push(l));
  }

  lines.push("");
  lines.push(`*Products (${items.length})*`);
  items.forEach((it, idx) => {
    const qtyText = `${it.quantity || 1} ${it.unitName || "Units"}`;
    const price = it?.calculation?.totalAmount || 0;
    lines.push(
      `${idx + 1}. *${it.productName || "Product"}* — Qty: ${qtyText} — ${formatCurrency(price)}`
    );
    const optSummary = formatOptionEntries(it.selectedOptions);
    if (optSummary) {
      lines.push(`   _${optSummary}_`);
    }
  });

  lines.push("");
  lines.push(`*Grand Total: ${formatCurrency(totalAmount)}*`);

  if (customer?.notes) {
    lines.push("");
    lines.push(`*Note:* ${customer.notes}`);
  }

  return lines.join("\n");
}

export const DEFAULT_MANAGER_WHATSAPP = "917827901356";

export function openWhatsAppQuote(quoteData, targetPhone = DEFAULT_MANAGER_WHATSAPP) {
  const message = buildQuoteWhatsAppMessage(quoteData);
  const digits = String(targetPhone || DEFAULT_MANAGER_WHATSAPP).replace(/\D/g, "");
  const encoded = encodeURIComponent(message);
  const url = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;

  window.open(url, "_blank", "noopener,noreferrer");
}
