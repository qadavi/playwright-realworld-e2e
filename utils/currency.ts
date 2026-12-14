/** Converts text such as "$1,509.53" into cents (150953). */
export function parseCurrencyToCents(text: string): number {
  const value = Number(text.replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(value)) {
    throw new Error(`Cannot parse currency value: "${text}"`);
  }
  return Math.round(value * 100);
}
