// Display formatting the slides share.

const MONEY = new Intl.NumberFormat("en-US");

/** "$210,000" from a digit string; a non-numeric display price ("Sold",
 *  "$1.2m") passes through untouched. */
export function formatPrice(value: string): string {
  const digits = value.replace(/[,$\s]/g, "");
  return /^\d+(\.\d+)?$/.test(digits) ? `$${MONEY.format(Number(digits))}` : value;
}

/** "example.com/path" from a full URL: the scheme and trailing slash are
 *  browser chrome, not something a reader types. */
export function displayUrl(value: string): string {
  return value.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}
