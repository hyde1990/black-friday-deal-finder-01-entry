// Verdicts: pure maths over a deal, no DOM, no network.
// The discount is always computed from price/was so the badge on the
// card can never disagree with the two prices printed beside it.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, Math.round((deal.was - deal.price) * 100) / 100);
}

export function formatMoney(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}

// Verdict ladder, honest by construction:
// NEW LOW — a source called it a lowest/best price of 2026 and the cut is deep.
// STRONG DEAL — 45%+ off, or a lowest-price flag with a 30%+ cut.
// GOOD DEAL — 30–44% off. FAIR DEAL — 20–29% off.
// ROUTINE SALE — under 20%: the price is real, the bargain is not.
export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (deal.low && pct >= 30) return { key: "new-low", label: "NEW LOW", rank: 4 };
  if (pct >= 45) return { key: "strong", label: "STRONG DEAL", rank: 3 };
  if (pct >= 30) return { key: "good", label: "GOOD DEAL", rank: 2 };
  if (pct >= 20) return { key: "fair", label: "FAIR DEAL", rank: 1 };
  return { key: "routine", label: "ROUTINE SALE", rank: 0 };
}

// One number for "best first" sorting: discount matters most, then
// dollars saved, then a lowest-price flag. Capped at 100.
export function dealScore(deal) {
  const pct = discountPct(deal);
  const dollars = Math.min(savings(deal) / 10, 20);
  const lowBonus = deal.low ? 10 : 0;
  return Math.min(100, Math.round(pct * 0.7 + dollars + lowBonus));
}

// Second badge for deals a source called a lowest/best price of 2026.
// Shown alongside the discount verdict, never instead of it: a deal can
// be an all-time low and still only a FAIR or ROUTINE bargain by percent.
export function lowBadgeHTML(deal) {
  return deal.low ? "<span class=\"badge badge-low\">ALL-TIME LOW</span>" : "";
}

// Format an ISO check timestamp as "28 Nov 2026, 02:06 UTC", so each deal
// shows its own check time instead of the board-wide check date.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function formatChecked(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear() + ", "
    + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " UTC";
}

export function verdictCounts(list) {
  const out = { "new-low": 0, strong: 0, good: 0, fair: 0, routine: 0 };
  for (const d of list) out[verdictFor(d).key] += 1;
  return out;
}
