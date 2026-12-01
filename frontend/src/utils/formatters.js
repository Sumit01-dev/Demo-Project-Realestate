export function formatINR(amount, listingType = "BUY") {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "Price on Request";
  const suffix = listingType === "RENT" ? " / mo" : "";

  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr${suffix}`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")} L${suffix}`;
  }
  return `₹${num.toLocaleString("en-IN")}${suffix}`;
}

export function formatArea(area, unit = "SQ_FT") {
  const num = Number(area);
  if (!Number.isFinite(num)) return "-";
  const labels = {
    SQ_FT: "sq.ft",
    SQ_YD: "sq.yd",
    ACRES: "acres",
  };
  return `${num.toLocaleString("en-IN")} ${labels[unit] || unit}`;
}

export function formatDate(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function labelize(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const LEAD_STATUS_STYLES = {
  NEW: "bg-sky-50 text-sky-700 border-sky-200",
  CONTACTED: "bg-amber-50 text-amber-700 border-amber-200",
  INTERESTED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  CONVERTED: "bg-teal-50 text-teal-700 border-teal-200",
  LOST: "bg-rose-50 text-rose-700 border-rose-200",
};

export const PRIORITY_STYLES = {
  HIGH: "bg-rose-50 text-rose-700 border-rose-200",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
  LOW: "bg-slate-100 text-slate-600 border-slate-200",
};
