// Cross-store comparison: builds the compare table for one product.
// Pure string building — render.js inserts the result, main.js wires
// the buttons. No network, no DOM reads here.

import { discountPct, formatMoney, verdictFor } from "./verdict.js";

export function compareTableHTML(rows, currentId) {
  if (!rows || rows.length < 2) return "";
  const cheapest = rows[0];
  const lines = rows.map((d) => {
    const v = verdictFor(d);
    const save = d.price === cheapest.price
      ? "<b>Cheapest today</b>"
      : "Pays " + formatMoney(Math.round((d.price - cheapest.price) * 100) / 100) + " more";
    const here = d.id === currentId ? " aria-current=\"true\"" : "";
    return "<tr" + here + "><td>" + escapeHtml(d.store) + "</td>"
      + "<td><b>" + formatMoney(d.price) + "</b></td>"
      + "<td>" + discountPct(d) + "% off</td>"
      + "<td><span class=\"badge badge-" + v.key + "\">" + v.label + "</span></td>"
      + "<td>" + save + "</td>"
      + "<td><a class=\"btn btn-small\" href=\"" + escapeAttr(d.url) + "\" target=\"_blank\" rel=\"noopener\">Shop at " + escapeHtml(d.store) + "</a></td></tr>";
  }).join("");
  return "<section class=\"compare\" aria-label=\"Same product at other stores\">"
    + "<h3>Same product, compared across stores</h3>"
    + "<p class=\"muted\">Every price below was checked at the same time, 27 Nov 2026, 19:30 UTC.</p>"
    + "<div class=\"table-wrap\"><table><thead><tr><th>Store</th><th>Price</th><th>Discount</th><th>Verdict</th><th>Difference</th><th></th></tr></thead>"
    + "<tbody>" + lines + "</tbody></table></div></section>";
}

export function compareSummary(rows) {
  if (!rows || rows.length < 2) return null;
  const cheapest = rows[0];
  const dearest = rows[rows.length - 1];
  return {
    cheapest,
    spread: Math.round((dearest.price - cheapest.price) * 100) / 100,
    stores: rows.length,
  };
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, "&quot;");
}
