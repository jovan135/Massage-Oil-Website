const formatter = new Intl.NumberFormat("en-TT", {
  style: "currency",
  currency: "TTD",
  minimumFractionDigits: 2
});

export function formatCurrency(cents: number) {
  return formatter.format(cents / 100);
}
