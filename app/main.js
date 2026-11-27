// Ember Friday — bootstrap and state.
// One state object, one render pass per change, hash routing for
// list / detail / compare views, and filters kept in the URL hash
// so a filtered view is shareable. No fetch, no cookies, no
// service worker: everything the page shows is already in data.js.

import { deals, CATEGORIES, STORES, CHECKED_LABEL, SALE_ENDS } from "./data.js";
import { applyFilters, sortDeals, compareGroups } from "./filters.js";
import { renderGrid, renderStats } from "./render.js";
import { detailHTML } from "./detail.js";
import { discountPct } from "./verdict.js";

const state = { query: "", category: "All", store: "All", minDiscount: 0, verdict: "all", maxPrice: 0, sort: "score" };

const $ = (sel) => document.querySelector(sel);
const app = $("#app");
const grid = $("#grid");
const stats = $("#stats");
const resultCount = $("#result-count");

function readHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  if (params.get("q")) state.query = params.get("q");
  if (params.get("cat")) state.category = params.get("cat");
  if (params.get("store")) state.store = params.get("store");
  if (params.get("min")) state.minDiscount = Number(params.get("min")) || 0;
  if (params.get("verdict")) state.verdict = params.get("verdict");
  if (params.get("max")) state.maxPrice = Number(params.get("max")) || 0;
  if (params.get("sort")) state.sort = params.get("sort");
  return path;
}

function writeHash(path) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.verdict !== "all") params.set("verdict", state.verdict);
  if (state.maxPrice) params.set("max", String(state.maxPrice));
  if (state.sort !== "score") params.set("sort", state.sort);
  const qs = params.toString();
  history.replaceState(null, "", "#/" + path + (qs ? "?" + qs : ""));
}

function syncControls() {
  $("#search").value = state.query;
  $("#category").value = state.category;
  $("#store").value = state.store;
  $("#min-discount").value = String(state.minDiscount);
  $("#verdict").value = state.verdict;
  $("#max-price").value = state.maxPrice ? String(state.maxPrice) : "";
  $("#sort").value = state.sort;
}

function renderList() {
  const filtered = applyFilters(deals, state);
  const sorted = sortDeals(filtered, state.sort);
  renderGrid(grid, sorted);
  renderStats(stats, deals, sorted.length);
  resultCount.textContent = sorted.length + " of " + deals.length + " deals";
  $("#list-view").hidden = false;
  $("#detail-view").hidden = true;
}

function renderDetail(id) {
  const deal = deals.find((d) => d.id === id);
  const detailView = $("#detail-view");
  if (!deal) {
    detailView.innerHTML = "<p class=\"empty\">That deal is not on the board. <a href=\"#/\">Back to all deals</a></p>";
  } else {
    const group = compareGroups(deals).find((g) => g.product === deal.product);
    detailView.innerHTML = detailHTML(deal, deals, group ? group.rows : null);
  }
  $("#list-view").hidden = true;
  detailView.hidden = false;
  window.scrollTo({ top: 0 });
}

function renderCompare() {
  const groups = compareGroups(deals);
  const detailView = $("#detail-view");
  const rows = groups.map((g) => {
    const best = g.rows[0];
    const worst = g.rows[g.rows.length - 1];
    return "<li><b>" + escapeHtml(best.title) + "</b> — cheapest " + escapeHtml(best.store) + " " + best.price
      + ", dearest " + escapeHtml(worst.store) + " " + worst.price
      + " (spread $" + (worst.price - best.price).toFixed(2) + ") — <a href=\"#/deal/" + best.id + "\">cheapest deal</a></li>";
  }).join("");
  detailView.innerHTML = "<article class=\"detail\"><p><a href=\"#/\">← Back to all deals</a></p>"
    + "<h2>Compared across stores</h2>"
    + "<p>" + groups.length + " products on this board are sold by more than one store. The cheapest price wins — the spread is what a shopper saves by checking twice.</p>"
    + "<ul class=\"compare-list\">" + rows + "</ul></article>";
  $("#list-view").hidden = true;
  detailView.hidden = false;
  window.scrollTo({ top: 0 });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function route() {
  const path = readHash();
  syncControls();
  if (path === "compare") { renderCompare(); return; }
  if (path.startsWith("deal/")) { renderDetail(path.slice(5)); return; }
  writeHash("");
  renderList();
}

function buildOptions() {
  const cat = $("#category");
  const store = $("#store");
  const count = (list, key) => { const n = {}; for (const d of deals) n[d[key]] = (n[d[key]] || 0) + 1; return n; };
  const catN = count(deals, "category");
  const storeN = count(deals, "store");
  for (const c of CATEGORIES) { const o = document.createElement("option"); o.value = c; o.textContent = c === "All" ? "All categories (" + deals.length + ")" : c + " (" + (catN[c] || 0) + ")"; cat.appendChild(o); }
  for (const s of STORES) { const o = document.createElement("option"); o.value = s; o.textContent = s === "All" ? "All stores (" + deals.length + ")" : s + " (" + (storeN[s] || 0) + ")"; store.appendChild(o); }
}

function bindControls() {
  let timer = 0;
  $("#search").addEventListener("input", (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.query = e.target.value; writeHash(""); renderList(); }, 120);
  });
  $("#category").addEventListener("change", (e) => { state.category = e.target.value; writeHash(""); renderList(); });
  $("#store").addEventListener("change", (e) => { state.store = e.target.value; writeHash(""); renderList(); });
  $("#min-discount").addEventListener("change", (e) => { state.minDiscount = Number(e.target.value) || 0; writeHash(""); renderList(); });
  $("#verdict").addEventListener("change", (e) => { state.verdict = e.target.value; writeHash(""); renderList(); });
  $("#max-price").addEventListener("change", (e) => { state.maxPrice = Number(e.target.value) || 0; writeHash(""); renderList(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; writeHash(""); renderList(); });
  $("#clear-filters").addEventListener("click", () => {
    Object.assign(state, { query: "", category: "All", store: "All", minDiscount: 0, verdict: "all", maxPrice: 0, sort: "score" });
    syncControls(); writeHash(""); renderList();
  });
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.getAttribute("data-copy");
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { btn.textContent = "Copied ✓"; setTimeout(() => { btn.textContent = "Copy store link"; }, 1500); });
  });
}

function startCountdown() {
  const end = new Date("2026-11-30T23:59:59Z").getTime();
  const el = $("#countdown");
  if (!el) return;
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const h = Math.floor(left / 3600000);
    const m = Math.floor((left % 3600000) / 60000);
    const s = Math.floor((left % 60000) / 1000);
    el.textContent = h + "h " + String(m).padStart(2, "0") + "m " + String(s).padStart(2, "0") + "s left until Cyber Monday ends";
  };
  tick();
  setInterval(tick, 1000);
}

$("#checked-line").textContent = CHECKED_LABEL + " · Sale runs through " + SALE_ENDS + " · Prices in USD.";
buildOptions();
bindControls();
startCountdown();
window.addEventListener("hashchange", route);
route();
