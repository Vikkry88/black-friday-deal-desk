// The Deal Desk: a Black Friday deal finder that runs from static files.
// Routes: #/ is the searchable, filterable board; #/deal/<id> is one deal
// with its verdict, its evidence and the same product at other stores.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { DEALS, CATEGORIES, STORES, CHECKED_LABEL } from "./deals.js";
import { SORTS, defaultState } from "./filters.js";
import { renderGrid, renderDetail, renderStats, renderSaleWindows } from "./views.js";

const app = document.getElementById("app");
const state = defaultState();

function chipRow(id, label, values, current, onPick) {
  const wrap = document.getElementById(id);
  wrap.innerHTML =
    '<span class="ctl-label">' + label + "</span>" +
    values
      .map(
        (v) =>
          '<button type="button" class="chip' + (v === current ? " on" : "") + '" data-v="' + v + '">' + v + "</button>",
      )
      .join("");
  wrap.querySelectorAll(".chip").forEach((b) =>
    b.addEventListener("click", () => {
      onPick(b.dataset.v);
      render();
    }),
  );
}

function buildControls() {
  chipRow("cat-chips", "Category:", ["All", ...CATEGORIES], state.category, (v) => {
    state.category = v;
  });
  const storeSel = document.getElementById("store-sel");
  storeSel.innerHTML = ["All", ...STORES].map((s) => '<option value="' + s + '"' + (s === state.store ? " selected" : "") + ">" + (s === "All" ? "All stores" : s) + "</option>").join("");
  const pctSel = document.getElementById("pct-sel");
  pctSel.innerHTML = [0, 20, 30, 40, 50]
    .map((p) => '<option value="' + p + '"' + (p === state.minPct ? " selected" : "") + ">" + (p === 0 ? "Any discount" : p + "% off or more") + "</option>")
    .join("");
  const sortSel = document.getElementById("sort-sel");
  sortSel.innerHTML = Object.entries(SORTS)
    .map(([k, s]) => '<option value="' + k + '"' + (k === state.sort ? " selected" : "") + ">" + s.label + "</option>")
    .join("");
  const realOnly = document.getElementById("real-only");
  realOnly.checked = state.realOnly;
  document.getElementById("q").value = state.q;
}

function bindControls() {
  document.getElementById("q").addEventListener("input", (e) => {
    state.q = e.target.value;
    renderGrid(state, app);
    bindClear();
  });
  document.getElementById("store-sel").addEventListener("change", (e) => {
    state.store = e.target.value;
    render();
  });
  document.getElementById("pct-sel").addEventListener("change", (e) => {
    state.minPct = Number(e.target.value);
    render();
  });
  document.getElementById("sort-sel").addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });
  document.getElementById("real-only").addEventListener("change", (e) => {
    state.realOnly = e.target.checked;
    render();
  });
}

function bindClear() {
  const btn = document.getElementById("clear-filters");
  if (btn) {
    btn.addEventListener("click", () => {
      Object.assign(state, defaultState());
      document.getElementById("q").value = "";
      render();
    });
  }
}

function stateFromHash() {
  // Shareable filtered views: #/?q=tv&cat=TVs&store=Amazon&min=40&sort=saved&real=1
  const q = location.hash.match(/^#\/\?(.*)$/);
  if (!q) return;
  const p = new URLSearchParams(q[1]);
  if (p.get("q")) state.q = p.get("q");
  if (p.get("cat")) state.category = p.get("cat");
  if (p.get("store")) state.store = p.get("store");
  if (p.get("min")) state.minPct = Number(p.get("min")) || 0;
  if (p.get("sort") && SORTS[p.get("sort")]) state.sort = p.get("sort");
  if (p.get("real") === "1") state.realOnly = true;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  document.getElementById("controls").style.display = match ? "none" : "";
  document.getElementById("stats").style.display = match ? "none" : "";
  if (match) {
    const found = DEALS.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = (found ? found.title : "Not found") + " | The Deal Desk";
    app.innerHTML = "";
    if (found) renderDetail(found, app);
    else app.innerHTML = '<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>';
  } else {
    document.title = "The Deal Desk — Black Friday 2026";
    buildControls();
    renderGrid(state, app);
    bindClear();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

renderStats(document.getElementById("stats"));
renderSaleWindows(document.getElementById("sale-windows"));
document.getElementById("checked-line").textContent = "Every price checked " + CHECKED_LABEL + " — read at the store or in a deals source that names the store.";
bindControls();
window.addEventListener("hashchange", () => {
  stateFromHash();
  render();
});
stateFromHash();
render();
