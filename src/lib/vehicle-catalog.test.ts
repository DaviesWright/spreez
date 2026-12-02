import { describe, expect, it } from "vitest";
import { normalizeBrands, normalizeModels, normalizeNames } from "./vehicle-catalog";

describe("vehicle catalog normalisation", () => {
  it("trims brands and drops duplicate ids and duplicate names", () => {
    const out = normalizeBrands([
      { Id: "a", BrandName: "  Subaru " },
      { Id: "a", BrandName: "Subaru" }, // same id
      { Id: "b", BrandName: "subaru" }, // same name, different case
      { Id: "c", BrandName: "   " }, // blank
      { Id: "d", BrandName: "Dodge" },
    ]);
    expect(out).toEqual([
      { id: "a", name: "Subaru" },
      { id: "d", name: "Dodge" },
    ]);
  });

  it("keeps only models of known brands and dedupes on brand + name", () => {
    const known = new Set(["a"]);
    const out = normalizeModels(
      [
        { BrandId: "a", ModelName: "Charger" },
        { BrandId: "a", ModelName: "charger " }, // duplicate after trim/case
        { BrandId: "x", ModelName: "Unknown brand" }, // brand not in catalog
        { BrandId: "a", ModelName: "" }, // blank
      ],
      known,
    );
    expect(out).toEqual([{ brandId: "a", name: "Charger" }]);
  });

  it("normalises name lists", () => {
    expect(normalizeNames([" Diesel", "diesel", "Premium  Gas", ""])).toEqual([
      "Diesel",
      "Premium Gas",
    ]);
  });
});
