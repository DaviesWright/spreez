/**
 * Money is stored as integer pesewas (GHS minor units; 1 GHS = 100 pesewas).
 * GHS is the base currency. USD is display-only, converted at a dated rate.
 * Convert to/from GHS only at the edges: form inputs and display.
 */
export const PESEWAS_PER_GHS = 100;

const ghs = new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const count = new Intl.NumberFormat("en-GH", { maximumFractionDigits: 0 });

/** A GHS amount typed by a person (e.g. "150.5") to integer pesewas, rounded to the nearest pesewa. */
export function toPesewas(amountGhs: number): number {
  if (!Number.isFinite(amountGhs)) throw new Error("Amount must be a number");
  return Math.round(amountGhs * PESEWAS_PER_GHS);
}

/** Integer pesewas to a GHS number for an input field. */
export const fromPesewas = (pesewas: number) => pesewas / PESEWAS_PER_GHS;

/** Pesewas to "GHS 1,234.50". */
export const formatGHS = (pesewas: number) => `GHS ${ghs.format(pesewas / PESEWAS_PER_GHS)}`;

/**
 * Pesewas to "USD 12.34" at a rate of USD per 1 GHS. Display only, never stored.
 * Callers must not show a USD figure when no rate exists.
 */
export function formatUSD(pesewas: number, usdPerGhs: number): string {
  return `USD ${usd.format((pesewas / PESEWAS_PER_GHS) * usdPerGhs)}`;
}

/** Plain counts (not money). */
export const formatNumber = (n: number) => count.format(n);
