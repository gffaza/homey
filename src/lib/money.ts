const rupiahFormatter = new Intl.NumberFormat("id-ID");

export function formatRupiah(amount: number) {
  const formatted = rupiahFormatter.format(Math.abs(amount));
  return amount < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function digitsToAmount(digits: string) {
  if (!digits) {
    return 0;
  }

  return Number(digits);
}

export function appendAmountDigits(current: string, next: string, maxDigits = 12) {
  const combined = `${current}${next}`.replace(/^0+(?=\d)/, "");
  return combined.slice(0, maxDigits);
}
