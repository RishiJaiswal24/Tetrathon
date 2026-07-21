import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(value);
}

/**
 * Compact formatter for large financial figures (market cap, revenue, etc),
 * e.g. 1234567890 -> "1.23B". Returns "—" for null/undefined/NaN.
 */
export function formatCompact(value, currency) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const formatted = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
  return currency ? `${currency} ${formatted}` : formatted;
}

/**
 * Formats a percentage value that may be null (e.g. missing Yahoo Finance field).
 */
export function formatPercent(value, { signed = false } = {}) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const sign = signed && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Maps a credit score (0-100 in this prototype's scale) to a category and color.
 */
export function scoreToCategory(score) {
  if (score >= 80) return { label: "Excellent", color: "#10b981" };
  if (score >= 65) return { label: "Good", color: "#22c55e" };
  if (score >= 50) return { label: "Fair", color: "#f59e0b" };
  if (score >= 35) return { label: "Poor", color: "#f97316" };
  return { label: "Very Poor", color: "#ef4444" };
}

export function riskToColor(risk) {
  const map = {
    Low: "#10b981",
    Medium: "#f59e0b",
    High: "#ef4444",
  };
  return map[risk] || "#6366f1";
}

/**
 * Monthly-compounding SIP (Systematic Investment Plan) future-value calculator.
 * FV = P * [ ((1+r)^n - 1) / r ] * (1+r)
 * @param {number} monthlyAmount
 * @param {number} years
 * @param {number} annualRatePct - annual rate of return as a percentage, e.g. 12
 */
export function calculateSIPGrowth(monthlyAmount, years, annualRatePct) {
  const months = years * 12;
  const r = annualRatePct / 100 / 12;
  const series = [];
  let invested = 0;
  for (let m = 1; m <= months; m++) {
    invested += monthlyAmount;
    const fv =
      r === 0
        ? monthlyAmount * m
        : monthlyAmount * ((Math.pow(1 + r, m) - 1) / r) * (1 + r);
    if (m % 12 === 0 || m === months) {
      series.push({
        year: Math.ceil(m / 12),
        invested: Math.round(invested),
        value: Math.round(fv),
      });
    }
  }
  return series;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
