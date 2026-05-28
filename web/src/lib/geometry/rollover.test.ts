import { describe, expect, it } from "vitest";
import { calculateApproachAngleDeg, estimateRollover } from "./rollover";

describe("rollover geometry", () => {
  it("increases approach angle with taller obstacles", () => {
    const low = calculateApproachAngleDeg(339, 15);
    const high = calculateApproachAngleDeg(339, 45);
    expect(high).toBeGreaterThan(low);
  });

  it("increases contact patch at lower pressure", () => {
    const base = {
      tireRadiusMm: 339,
      tireWidthMm: 40,
      obstacleHeightMm: 25,
      loadN: 430,
      casingFactor: 1.08,
    };
    const lowPressure = estimateRollover({ ...base, pressurePsi: 28 });
    const highPressure = estimateRollover({ ...base, pressurePsi: 42 });
    expect(lowPressure.contactPatchAreaCm2).toBeGreaterThan(highPressure.contactPatchAreaCm2);
    expect(lowPressure.contactPatchLengthCm).toBeGreaterThan(highPressure.contactPatchLengthCm);
  });

  it("keeps tangent angle complementary to approach angle", () => {
    const rollover = estimateRollover({
      tireRadiusMm: 339,
      tireWidthMm: 40,
      obstacleHeightMm: 25,
      loadN: 430,
      pressurePsi: 32,
      casingFactor: 1.08,
    });
    expect(rollover.approachAngleDeg + rollover.contactTangentAngleDeg).toBeCloseTo(90, 4);
  });
});
