import { describe, expect, it } from "vitest";
import { PESEWAS_PER_GHS, formatGHS, formatUSD, fromPesewas, toPesewas } from "./money";

describe("money (GHS base, pesewas stored)", () => {
  it("uses 100 pesewas per cedi", () => {
    expect(PESEWAS_PER_GHS).toBe(100);
  });

  it("converts typed GHS amounts to whole pesewas", () => {
    expect(toPesewas(150.5)).toBe(15050);
    expect(toPesewas(0.1 + 0.2)).toBe(30); // float noise rounds to the nearest pesewa
    expect(toPesewas(0)).toBe(0);
  });

  it("rejects non-numeric input", () => {
    expect(() => toPesewas(Number.NaN)).toThrow();
    expect(() => toPesewas(Number.POSITIVE_INFINITY)).toThrow();
  });

  it("converts pesewas back to a GHS number for input fields", () => {
    expect(fromPesewas(15050)).toBe(150.5);
    expect(fromPesewas(5)).toBe(0.05);
  });

  it("formats pesewas as GHS with two decimals", () => {
    expect(formatGHS(150000)).toBe("GHS 1,500.00");
    expect(formatGHS(5)).toBe("GHS 0.05");
  });

  it("shows USD only when given a rate, converting from pesewas", () => {
    // 1,500.00 GHS at 0.0800 USD per GHS = USD 120.00
    expect(formatUSD(150000, 0.08)).toBe("USD 120.00");
  });
});
