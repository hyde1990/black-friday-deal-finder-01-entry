// Rendering: turns a filtered deal list into DOM cards.
// One DocumentFragment per render, event delegation on the grid
// (no per-card listeners), and a text-only tile per deal — no
// product photos are fetched, so the first load stays tiny and
// nothing can show a borrowed image.

import { discountPct, savings, formatMoney, verdictFor, dealScore, lowBadgeHTML, formatChecked } from "./verdict.js";
import { escapeHtml, escapeAttr } from "./compare.js";

const CATEGORY_HUE = {
  Audio: 262, Tech: 210, TV: 18, Gaming: 150, Home: 96,
  Kitchen: 32, "Smart home": 190, Toys: 330, Fashion: 288,
};

export function tileInitials(title) {
  return title.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

export function cardHTML(d) {
  const pct = discountPct(d);
  const v = verdictFor(d);
  const hue = CATEGORY_HUE[d.category] ?? 220;
  return "<article class=\"card\" data-id=\"" + escapeAttr(d.id) + "\">"
    + "<div class=\"thumb\" style=\"--hue:" + hue + "\" aria-hidden=\"true\">"
    + "<span class=\"thumb-letters\">" + escapeHtml(tileInitials(d.title)) + "</span>"
    + "<span class=\"thumb-cat\">" + escapeHtml(d.category) + "</span></div>"
    + "<div class=\"card-body\">"
    + "<div class=\"card-top\"><span class=\"store\">" + escapeHtml(d.store) + "</span>"
    + "<span class=\"badge badge-" + v.key + "\">" + v.label + "</span>" + lowBadgeHTML(d) + "</div>"
    + "<h3><a href=\"#/deal/" + escapeAttr(d.id) + "\">" + escapeHtml(d.title) + "</a></h3>"
    + "<p class=\"prices\"><span class=\"price\">" + formatMoney(d.price) + "</span>"
    + "<span class=\"was\">" + formatMoney(d.was) + "</span>"
    + "<span class=\"pct\">−" + pct + "%</span></p>"
    + "<p class=\"save\">Save " + formatMoney(savings(d)) + " · Score " + dealScore(d) + "/100</p>"
    + "<p class=\"note\">" + escapeHtml(d.note) + "</p>"
    + "<p class=\"checked\">Checked " + formatChecked(d.checked) + " · " + escapeHtml(d.source) + "</p>"
    + "<div class=\"card-actions\"><a class=\"btn\" href=\"" + escapeAttr(d.url) + "\" target=\"_blank\" rel=\"noopener\">Shop at " + escapeHtml(d.store) + " ↗</a>"
    + "<a class=\"btn btn-ghost\" href=\"#/deal/" + escapeAttr(d.id) + "\">Details</a></div>"
    + "</div></article>";
}

export function renderGrid(grid, list) {
  if (!list.length) {
    grid.innerHTML = "<p class=\"empty\">No deals match those filters. Clear the search or lower the minimum discount.</p>";
    return;
  }
  const frag = document.createDocumentFragment();
  const tmp = document.createElement("div");
  for (const d of list) {
    tmp.innerHTML = cardHTML(d);
    frag.appendChild(tmp.firstElementChild);
  }
  grid.replaceChildren(frag);
}

export function renderStats(el, all, shown) {
  const totalSaved = all.reduce((s, d) => s + savings(d), 0);
  const avgPct = all.length ? Math.round(all.reduce((s, d) => s + discountPct(d), 0) / all.length) : 0;
  const best = all.slice().sort((a, b) => discountPct(b) - discountPct(a))[0];
  el.innerHTML = "<div class=\"stat\"><b>" + all.length + "</b><span>deals checked</span></div>"
    + "<div class=\"stat\"><b>" + avgPct + "%</b><span>average discount</span></div>"
    + "<div class=\"stat\"><b>" + formatMoney(Math.round(totalSaved)) + "</b><span>total savings if you bought one of each</span></div>"
    + "<div class=\"stat\"><b>" + (best ? "−" + discountPct(best) + "%" : "—") + "</b><span>deepest cut · " + escapeHtml(best ? best.title : "") + "</span></div>"
    + "<div class=\"stat\"><b>" + shown + "</b><span>showing now</span></div>";
}
