import { describe, expect, it } from "vitest";
import { JOB_STATUS_OF, jobTimestampPatch, jobTotals, lineTotal } from "./job";

const NOW = new Date("2026-12-02T10:00:00Z");
const UNSET = { startedAt: null, completedAt: null };

describe("job status mapping", () => {
  it("maps booking statuses onto GarageBuddy's New / InProgress / Completed / Cancelled", () => {
    expect(JOB_STATUS_OF.PENDING).toBe("NEW");
    expect(JOB_STATUS_OF.CONFIRMED).toBe("NEW");
    expect(JOB_STATUS_OF.IN_REPAIR).toBe("IN_PROGRESS");
    expect(JOB_STATUS_OF.READY_FOR_PICKUP).toBe("IN_PROGRESS");
    expect(JOB_STATUS_OF.COMPLETED).toBe("COMPLETED");
    expect(JOB_STATUS_OF.CANCELLED).toBe("CANCELLED");
  });
});

describe("job totals (pesewas)", () => {
  it("never lets a line go below zero", () => {
    expect(lineTotal({ qty: 1, unitCost: 100, discount: 300 })).toBe(0);
  });

  it("sums lines and counts margin only where a cost price exists", () => {
    const out = jobTotals([
      { qty: 2, unitCost: 1000, discount: 0, costPrice: 600 }, // total 2000, cost 1200, margin 800
      { qty: 1, unitCost: 500, discount: 100 }, // total 400, no cost price, no margin
    ]);
    expect(out).toEqual({ subtotal: 2500, discount: 100, total: 2400, margin: 800 });
  });
});

describe("job timestamps", () => {
  it("sets startedAt when the job first enters IN_PROGRESS", () => {
    expect(jobTimestampPatch(UNSET, "ASSIGNED", NOW)).toEqual({ startedAt: NOW });
    expect(jobTimestampPatch(UNSET, "IN_REPAIR", NOW)).toEqual({ startedAt: NOW });
  });

  it("never overwrites an existing startedAt or completedAt", () => {
    const earlier = new Date("2026-12-01T08:00:00Z");
    const set = { startedAt: earlier, completedAt: earlier };
    expect(jobTimestampPatch(set, "IN_REPAIR", NOW)).toEqual({});
    expect(jobTimestampPatch(set, "COMPLETED", NOW)).toEqual({});
  });

  it("sets completedAt on COMPLETED and leaves NEW and CANCELLED alone", () => {
    expect(jobTimestampPatch(UNSET, "COMPLETED", NOW)).toEqual({ completedAt: NOW });
    expect(jobTimestampPatch(UNSET, "PENDING", NOW)).toEqual({});
    expect(jobTimestampPatch(UNSET, "CANCELLED", NOW)).toEqual({});
  });
});
