const LOCALE = "en-IN";

const integerFormatter = new Intl.NumberFormat(LOCALE, {
 maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat(LOCALE, {
 minimumFractionDigits: 2,
 maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
 style: "currency",
 currency: "INR",
 maximumFractionDigits: 0,
});

const currencyDecimalFormatter = new Intl.NumberFormat(LOCALE, {
 style: "currency",
 currency: "INR",
 minimumFractionDigits: 2,
 maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat(LOCALE, {
 style: "percent",
 minimumFractionDigits: 0,
 maximumFractionDigits: 1,
});

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
 day: "2-digit",
 month: "short",
 year: "numeric",
});

/** Format whole numbers in en-IN locale (e.g. 1,23,456). */
export function formatNumber(value, decimals = 0) {
 const num = Number(value);
 if (!Number.isFinite(num)) return "0";
 return decimals > 0
    ? decimalFormatter.format(num)
 : integerFormatter.format(num);
}

/** Format INR currency in en-IN locale (e.g. ₹1,23,456 or ₹12.50). */
export function formatCurrency(value, { decimals = 0 } = {}) {
 const num = Number(value);
 if (!Number.isFinite(num)) return decimals > 0 ? "₹0.00" : "₹0";
 return decimals > 0
    ? currencyDecimalFormatter.format(num)
 : currencyFormatter.format(num);
}

/** Format a percentage ratio (0.125 -> "12.5%"). Pass isPercent=true for 12.5 -> "12.5%". */
export function formatPercent(value, { isPercent = false } = {}) {
 const num = Number(value);
 if (!Number.isFinite(num)) return "0%";
 return percentFormatter.format(isPercent ? num / 100 : num);
}

/** Format a date in en-IN locale (e.g. "01 Jan 2027"). */
export function formatDate(value) {
 if (!value) return "—";
 const date = value instanceof Date ? value : new Date(value);
 if (Number.isNaN(date.getTime())) return "—";
 return dateFormatter.format(date);
}
