// Verdicts: the "is it really a deal" signal. One label per deal, plus the
// evidence that backs it. The maths is the same everywhere: the discount
// always comes from the two prices, never typed in by hand.

export const VERDICTS = {
  "new-low": { label: "NEW LOW", short: "Lowest price yet", cls: "v-newlow" },
  strong: { label: "STRONG DEAL", short: "A genuinely big cut", cls: "v-strong" },
  routine: { label: "ROUTINE SALE", short: "A small or familiar cut", cls: "v-routine" },
  inflated: { label: "WEAK DEAL", short: "Mostly a raised list price", cls: "v-inflated" },
};

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedDollars(deal) {
  return deal.was - deal.price;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return n % 1 === 0 ? "$" + n.toLocaleString("en-US") : money(n);
}

export function verdictOf(deal) {
  return VERDICTS[deal.verdict];
}
