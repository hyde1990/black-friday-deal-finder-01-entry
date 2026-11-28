// Detail view: one deal on its own page (hash route #/deal/<id>).
// Shows the full evidence — price maths, verdict, source, check
// time, cross-store comparison and a copyable link — then a strip
// of similar deals in the same category.

import { discountPct, savings, formatMoney, verdictFor, dealScore, lowBadgeHTML, formatChecked } from "./verdict.js";
import { compareTableHTML, escapeHtml, escapeAttr } from "./compare.js";
import { cheapestOf } from "./filters.js";

export function detailHTML(deal, all, compareRows) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const cheapest = cheapestOf(all, deal.product);
  const cheapestNote = !cheapest || cheapest.id === deal.id
    ? "<p class=\"alert alert-good\">This is the cheapest price for this product on the board today.</p>"
    : cheapest.price < deal.price
      ? "<p class=\"alert\">Cheaper elsewhere: <a href=\"#/deal/" + escapeAttr(cheapest.id) + "\">" + escapeHtml(cheapest.store) + " has it for " + formatMoney(cheapest.price) + "</a> — " + formatMoney(Math.round((deal.price - cheapest.price) * 100) / 100) + " less.</p>"
      : "<p class=\"alert\">Tied for cheapest: <a href=\"#/deal/" + escapeAttr(cheapest.id) + "\">" + escapeHtml(cheapest.store) + "</a> also has it for " + formatMoney(cheapest.price) + ".</p>";
  const similar = all.filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 4);
  const similarHTML = similar.map((d) => "<li><a href=\"#/deal/" + escapeAttr(d.id) + "\">" + escapeHtml(d.title) + "</a> — <b>" + formatMoney(d.price) + "</b> at " + escapeHtml(d.store) + " (−" + discountPct(d) + "%)</li>").join("");
  return "<article class=\"detail\">"
    + "<p><a href=\"#/\">← Back to all deals</a></p>"
    + "<div class=\"detail-top\"><span class=\"store\">" + escapeHtml(deal.store) + " · " + escapeHtml(deal.category) + "</span>"
    + "<span class=\"badge badge-" + v.key + "\">" + v.label + "</span>" + lowBadgeHTML(deal) + "</div>"
    + "<h2>" + escapeHtml(deal.title) + "</h2>"
    + "<p class=\"prices big\"><span class=\"price\">" + formatMoney(deal.price) + "</span>"
    + "<span class=\"was\">" + formatMoney(deal.was) + "</span>"
    + "<span class=\"pct\">−" + pct + "% · save " + formatMoney(savings(deal)) + "</span></p>"
    + "<p>Deal score <b>" + dealScore(deal) + "/100</b> — " + escapeHtml(deal.note) + "</p>"
    + cheapestNote
    + "<dl class=\"facts\">"
    + "<div><dt>Store</dt><dd>" + escapeHtml(deal.store) + "</dd></div>"
    + "<div><dt>Sale price</dt><dd>" + formatMoney(deal.price) + "</dd></div>"
    + "<div><dt>Usual price</dt><dd>" + formatMoney(deal.was) + "</dd></div>"
    + "<div><dt>Discount</dt><dd>−" + pct + "% (" + formatMoney(savings(deal)) + " saved)</dd></div>"
    + "<div><dt>Checked</dt><dd>" + formatChecked(deal.checked) + "</dd></div>"
    + "<div><dt>Price read at</dt><dd>" + escapeHtml(deal.source) + "</dd></div>"
    + "</dl>"
    + "<div class=\"card-actions\"><a class=\"btn\" href=\"" + escapeAttr(deal.url) + "\" target=\"_blank\" rel=\"noopener\">Shop at " + escapeHtml(deal.store) + " ↗</a>"
    + "<button class=\"btn btn-ghost\" type=\"button\" data-copy=\"" + escapeAttr(deal.url) + "\">Copy store link</button></div>"
    + compareTableHTML(compareRows, deal.id)
    + "<section class=\"similar\"><h3>More in " + escapeHtml(deal.category) + "</h3><ul>" + similarHTML + "</ul></section>"
    + "</article>";
}
