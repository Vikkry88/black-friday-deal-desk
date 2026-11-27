// Rendering: the deal grid, the deal detail page and the stats strip.
// Everything shown comes from deals.js; nothing is fetched at run time.

import { DEALS, CATEGORIES, STORES, SALE_WINDOWS, CHECKED_LABEL } from "./deals.js";
import { discountPct, savedDollars, money, moneyShort, verdictOf } from "./verdicts.js";
import { applyFilters, sameProductElsewhere } from "./filters.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function statsLine() {
  const totalSaved = DEALS.reduce((a, d) => a + savedDollars(d), 0);
  const avgPct = Math.round(DEALS.reduce((a, d) => a + discountPct(d), 0) / DEALS.length);
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  const stores = new Set(DEALS.map((d) => d.store)).size;
  return [
    { n: String(DEALS.length), t: "deals checked" },
    { n: String(stores), t: "stores" },
    { n: String(newLows), t: "new lows" },
    { n: avgPct + "%", t: "average cut" },
    { n: moneyShort(Math.round(totalSaved)), t: "total savings" },
  ];
}

export function dealCard(deal) {
  const v = verdictOf(deal);
  const pct = discountPct(deal);
  return (
    '<article class="card" data-id="' + deal.id + '">' +
    '<div class="card-top"><span class="cat">' + esc(deal.category) + '</span>' +
    '<span class="store">' + esc(deal.store) + '</span></div>' +
    '<h3 class="card-title"><a href="#/deal/' + deal.id + '">' + esc(deal.title) + "</a></h3>" +
    '<div class="price-row"><span class="price">' + moneyShort(deal.price) + '</span>' +
    '<span class="was">' + money(deal.was) + '</span>' +
    '<span class="pct">-' + pct + "%</span></div>" +
    '<div class="save-line">You save ' + money(savedDollars(deal)) + "</div>" +
    '<div class="verdict ' + v.cls + '"><span class="v-label">' + v.label + "</span>" +
    '<span class="v-short">' + v.short + "</span></div>" +
    '<p class="evidence">' + esc(deal.evidence) + "</p>" +
    '<div class="meta">Checked ' + CHECKED_LABEL + "<br>Source: " + esc(deal.source) + "</div>" +
    '<a class="buy" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " &rarr;</a>" +
    "</article>"
  );
}

export function renderGrid(state, root) {
  const list = applyFilters(DEALS, state);
  const total = DEALS.length;
  let html = '<p class="count" id="result-count">Showing <strong>' + list.length + "</strong> of " + total + " deals";
  if (list.length !== total) html += ' — <button class="linklike" id="clear-filters" type="button">clear filters</button>';
  html += "</p>";
  html += '<div class="grid">' + list.map(dealCard).join("") + "</div>";
  if (!list.length) {
    html += '<div class="empty"><p><strong>No deals match those filters.</strong></p><p>Try a different search, a lower minimum discount, or another store.</p></div>';
  }
  root.innerHTML = html;
}

export function renderDetail(deal, root) {
  const v = verdictOf(deal);
  const pct = discountPct(deal);
  const others = sameProductElsewhere(deal, DEALS);
  let html = '<p class="back"><a href="#/">&larr; All deals</a></p>';
  html += '<article class="detail">';
  html += '<div class="detail-top"><span class="cat">' + esc(deal.category) + '</span><span class="store">' + esc(deal.store) + "</span></div>";
  html += "<h2>" + esc(deal.title) + "</h2>";
  html += '<div class="detail-prices"><span class="price big">' + moneyShort(deal.price) + '</span>' +
    '<span class="was big">' + money(deal.was) + '</span>' +
    '<span class="pct big">-' + pct + "%</span></div>";
  html += '<p class="save-line big">You save ' + money(savedDollars(deal)) + " (" + pct + "% off)</p>";
  html += '<div class="verdict ' + v.cls + ' big"><span class="v-label">' + v.label + "</span>" +
    '<span class="v-short">' + v.short + "</span></div>";
  html += '<p class="evidence big">' + esc(deal.evidence) + "</p>";
  html += '<dl class="facts">' +
    "<dt>Store</dt><dd>" + esc(deal.store) + "</dd>" +
    "<dt>Sale price</dt><dd>" + money(deal.price) + "</dd>" +
    "<dt>Usual price</dt><dd>" + money(deal.was) + "</dd>" +
    "<dt>Checked</dt><dd>" + CHECKED_LABEL + "</dd>" +
    "<dt>Price read at</dt><dd>" + esc(deal.source) + "</dd>" +
    "</dl>";
  html += '<a class="buy big" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " &rarr;</a>";
  if (others.length) {
    html += '<h3 class="same-head">Same product at other stores</h3><table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Cut</th><th></th></tr></thead><tbody>';
    const all = [deal, ...others].sort((a, b) => a.price - b.price);
    for (const o of all) {
      const best = o.price === all[0].price;
      html += "<tr" + (o.id === deal.id ? ' class="this-row"' : "") + "><td>" + esc(o.store) + (best ? ' <span class="best">cheapest</span>' : "") + "</td>" +
        "<td><strong>" + money(o.price) + "</strong></td><td>" + money(o.was) + "</td><td>-" + discountPct(o) + "%</td>" +
        '<td><a href="' + esc(o.url) + '" target="_blank" rel="noopener">View &rarr;</a></td></tr>';
    }
    html += "</tbody></table>";
  }
  html += "</article>";
  root.innerHTML = html;
}

export function renderStats(root) {
  root.innerHTML = statsLine()
    .map((s) => '<div class="stat"><span class="stat-n">' + s.n + '</span><span class="stat-t">' + s.t + "</span></div>")
    .join("");
}

export function renderSaleWindows(root) {
  root.innerHTML = SALE_WINDOWS.map((s) => "<span><strong>" + esc(s.store) + ":</strong> " + esc(s.window) + "</span>").join(" · ");
}

export { CATEGORIES, STORES };
