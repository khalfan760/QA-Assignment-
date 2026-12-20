/** "Sauce Labs Backpack" -> "sauce-labs-backpack" (matches saucedemo's data-test ids). */
export function toSlug(productName: string): string {
  return productName.toLowerCase().replace(/\s+/g, '-');
}

/** Extracts the number from text such as "$29.99" or "Item total: $39.98". */
export function parsePrice(text: string): number {
  const match = text.match(/\$?(\d+(?:\.\d+)?)/);
  if (!match) {
    throw new Error(`Could not find a price in "${text}"`);
  }
  return Number(match[1]);
}

/** Rounds to 2 decimal places, as money is shown on the site. */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
