// Filtering and sorting: pure functions over the deals list.
// Search matches title, store and category. All filters combine
// with AND; sorting never mutates the input array.

import { discountPct, dealScore, verdictFor } from "./verdict.js";

export function applyFilters(list, state) {
  const q = (state.query || "").trim().toLowerCase();
  return list.filter((d) => {
    if (state.category && state.category !== "All" && d.category !== state.category) return false;
    if (state.store && state.store !== "All" && d.store !== state.store) return false;
    if (state.minDiscount && discountPct(d) < state.minDiscount) return false;
    if (state.verdict && state.verdict !== "all" && verdictFor(d).key !== state.verdict) return false;
    if (state.maxPrice && d.price > state.maxPrice) return false;
    if (q) {
      const hay = (d.title + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(list, sort) {
  const arr = list.slice();
  if (sort === "discount") return arr.sort((a, b) => discountPct(b) - discountPct(a) || b.was - a.was);
  if (sort === "savings") return arr.sort((a, b) => (b.was - b.price) - (a.was - a.price));
  if (sort === "price-asc") return arr.sort((a, b) => a.price - b.price || discountPct(b) - discountPct(a));
  if (sort === "price-desc") return arr.sort((a, b) => b.price - a.price);
  if (sort === "new-low") return arr.sort((a, b) => verdictFor(b).rank - verdictFor(a).rank || discountPct(b) - discountPct(a));
  return arr.sort((a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a));
}

// Same product at more than one store, cheapest first. Used for the
// "compared across stores" strip on a deal's detail page.
export function compareGroups(list) {
  const byProduct = new Map();
  for (const d of list) {
    if (!byProduct.has(d.product)) byProduct.set(d.product, []);
    byProduct.get(d.product).push(d);
  }
  const out = [];
  for (const [product, rows] of byProduct) {
    if (rows.length < 2) continue;
    out.push({ product, rows: rows.slice().sort((a, b) => a.price - b.price) });
  }
  return out.sort((a, b) => b.rows.length - a.rows.length);
}

export function cheapestOf(list, product) {
  const rows = list.filter((d) => d.product === product);
  if (!rows.length) return null;
  return rows.reduce((best, d) => (d.price < best.price ? d : best), rows[0]);
}
