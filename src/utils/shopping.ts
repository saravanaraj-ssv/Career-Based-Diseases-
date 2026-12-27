/**
 * Vendor-neutral shopping search link builders.
 * Uses generic product search terms so workers anywhere can compare
 * affordable options locally or online without affiliate lock-in.
 */
export function buildShoppingQuery(name: string): string {
  // Strip parenthetical qualifiers that make shopping searches overly narrow
  return name
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getGoogleShoppingUrl(productName: string): string {
  const q = encodeURIComponent(buildShoppingQuery(productName));
  return `https://www.google.com/search?tbm=shop&q=${q}`;
}

export function getAmazonSearchUrl(productName: string): string {
  const q = encodeURIComponent(buildShoppingQuery(productName));
  return `https://www.amazon.com/s?k=${q}`;
}
