import { describe, expect, it } from "vitest";
import { calculateTrailMm } from "./trail";

describe("calculateTrailMm", () => {
  it("computes a realistic positive trail", () => {
    const trail = calculateTrailMm(678, 73, 45);
    expect(trail).toBeGreaterThan(40);
    expect(trail).toBeLessThan(90);
  });
});
