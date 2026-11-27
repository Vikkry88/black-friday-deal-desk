// Search, filter and sort. One place owns the rules so the grid, the count
// and the detail page's "same product elsewhere" list all agree.

import { discountPct, savedDollars } from "./verdicts.js";

export const SORTS = {
  discount: { label: "Biggest discount first", key: "discount" },
  saved: { label: "Biggest $ saved first", key: "saved" },
  price: { label: "Lowest price first", key: "price" },
  newlow: { label: "New lows first", key: "newlow" },
};

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };

export function defaultState() {
  return { q: "", category: "All", store: "All", minPct: 0, sort: "discount", realOnly: false };
}

export function matchDeal(deal, state) {
  if (state.category !== "All" && deal.category !== state.category) return false;
  if (state.store !== "All" && deal.store !== state.store) return false;
  if (discountPct(deal) < state.minPct) return false;
  if (state.realOnly && (deal.verdict === "routine" || deal.verdict === "inflated")) return false;
  if (state.q) {
    const hay = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.every((w) => hay.includes(w))) return false;
  }
  return true;
}

export function applyFilters(deals, state) {
  const list = deals.filter((d) => matchDeal(d, state));
  const by = state.sort;
  list.sort((a, b) => {
    if (by === "discount") return discountPct(b) - discountPct(a) || savedDollars(b) - savedDollars(a);
    if (by === "saved") return savedDollars(b) - savedDollars(a);
    if (by === "price") return a.price - b.price;
    if (by === "newlow") return VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a);
    return 0;
  });
  return list;
}

// Other stores selling the same product (same title), cheapest first.
export function sameProductElsewhere(deal, deals) {
  return deals
    .filter((d) => d.id !== deal.id && d.title === deal.title)
    .sort((a, b) => a.price - b.price);
}
