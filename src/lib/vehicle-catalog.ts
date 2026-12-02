// Pure normalisation for the vehicle catalogs seeded from GarageBuddy (MIT).
// No I/O here: the seeder reads the JSON and passes the rows through these functions.
import { z } from "zod";

export const catalogBrandSchema = z.object({
  Id: z.string().min(1),
  BrandName: z.string(),
});

export const catalogModelSchema = z.object({
  BrandId: z.string().min(1),
  ModelName: z.string(),
});

export type CatalogBrand = { id: string; name: string };
export type CatalogModel = { brandId: string; name: string };

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

/** Trim, drop blanks, keep first occurrence of each id and each (case-insensitive) name. */
export function normalizeBrands(rows: { Id: string; BrandName: string }[]): CatalogBrand[] {
  const ids = new Set<string>();
  const names = new Set<string>();
  const out: CatalogBrand[] = [];
  for (const r of rows) {
    const name = clean(r.BrandName);
    if (!name || ids.has(r.Id) || names.has(name.toLowerCase())) continue;
    ids.add(r.Id);
    names.add(name.toLowerCase());
    out.push({ id: r.Id, name });
  }
  return out;
}

/** Trim, drop blanks, drop models whose brand is unknown, dedupe on (brandId, name). */
export function normalizeModels(
  rows: { BrandId: string; ModelName: string }[],
  knownBrandIds: ReadonlySet<string>,
): CatalogModel[] {
  const seen = new Set<string>();
  const out: CatalogModel[] = [];
  for (const r of rows) {
    const name = clean(r.ModelName);
    if (!name || !knownBrandIds.has(r.BrandId)) continue;
    const key = `${r.BrandId}\u0000${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ brandId: r.BrandId, name });
  }
  return out;
}

/** Trim, drop blanks, dedupe case-insensitively. */
export function normalizeNames(names: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of names) {
    const name = clean(n);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push(name);
  }
  return out;
}
