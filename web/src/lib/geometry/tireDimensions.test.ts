import { describe, expect, it } from "vitest";
import {
  formatRoundedPressureRange,
  computeTireSectionMetrics,
  computeTireVolumeMetrics,
  estimateContactPatch,
  estimatePressureRangePsi,
} from "./tireDimensions";

describe("tireDimensions helpers", () => {
  it("increases torus volume with larger section", () => {
    const small = computeTireVolumeMetrics(680, 622);
    const large = computeTireVolumeMetrics(720, 622);
    expect(large.volumeCm3).toBeGreaterThan(small.volumeCm3);
  });

  it("computes expected section area", () => {
    const section = computeTireSectionMetrics(678, 622); // diameter diff 56 -> section diameter 28 -> r 14
    expect(section.sectionAreaMm2).toBeCloseTo(Math.PI * 14 * 14, 5);
    expect(section.sectionAreaCm2).toBeCloseTo(section.sectionAreaMm2 / 100, 5);
  });

  it("keeps pressure trend with mass increase", () => {
    const light = estimatePressureRangePsi(
      {
        riderWeightKg: 60,
        bikeAndGearWeightKg: 9,
        weightInputUnit: "kg",
        weightDistributionPreset: "cruiser_42_58",
        frontWeightDistributionPct: 44,
        surfaceType: "mixed",
        tireSetup: "tubeless",
        ridingPriority: "balanced",
        highPrecisionPsi: false,
      },
      40,
    );
    const heavy = estimatePressureRangePsi(
      {
        riderWeightKg: 95,
        bikeAndGearWeightKg: 12,
        weightInputUnit: "kg",
        weightDistributionPreset: "cruiser_42_58",
        frontWeightDistributionPct: 44,
        surfaceType: "mixed",
        tireSetup: "tubeless",
        ridingPriority: "balanced",
        highPrecisionPsi: false,
      },
      40,
    );
    expect(heavy.rearPsiMin).toBeGreaterThan(light.rearPsiMin);
    expect(heavy.frontPsiMin).toBeGreaterThan(light.frontPsiMin);
  });

  it("matches A≈F/P area while using diameter-sensitive chord length", () => {
    const pressureModel = {
      riderWeightKg: 80,
      bikeAndGearWeightKg: 10,
      weightInputUnit: "kg" as const,
      weightDistributionPreset: "cruiser_42_58" as const,
      frontWeightDistributionPct: 45,
      surfaceType: "mixed" as const,
      tireSetup: "tubeless" as const,
      ridingPriority: "balanced" as const,
      highPrecisionPsi: false,
    };
    const pressure = {
      frontPsiMin: 30,
      frontPsiMax: 34,
      rearPsiMin: 34,
      rearPsiMax: 38,
    };
    const tireWidthMm = 28;
    const patch = estimateContactPatch(pressureModel, 678, tireWidthMm, pressure);
    const totalMassKg = pressureModel.riderWeightKg + pressureModel.bikeAndGearWeightKg;
    const frontLoadN = totalMassKg * 9.80665 * 0.45;
    const frontPressurePa = ((pressure.frontPsiMin + pressure.frontPsiMax) / 2) * 6894.75729;
    const expectedAreaCm2 = (frontLoadN / frontPressurePa) * 1.08 * 10000;

    expect(patch.frontAreaCm2).toBeCloseTo(expectedAreaCm2, 0);
    expect(patch.frontLengthCm).toBeGreaterThan(3);
    expect(patch.frontLengthCm).toBeLessThan(18);
    expect(patch.frontWidthCm).toBeGreaterThan(0.9);
    expect(patch.frontWidthCm).toBeLessThan(tireWidthMm / 10);
    expect((patch.frontDropMm / tireWidthMm) * 100).toBeGreaterThan(8);
    expect((patch.frontDropMm / tireWidthMm) * 100).toBeLessThan(30);
    expect(patch.frontAreaCm2).toBeGreaterThan(8);
    expect(patch.frontAreaCm2).toBeLessThan(25);
    expect(patch.frontLengthCm).toBeGreaterThan(patch.frontWidthCm);
  });

  it("applies psi rounding policy", () => {
    const rounded = formatRoundedPressureRange(
      {
        riderWeightKg: 80,
        bikeAndGearWeightKg: 10,
        weightInputUnit: "kg",
        weightDistributionPreset: "cruiser_42_58",
        frontWeightDistributionPct: 45,
        surfaceType: "mixed",
        tireSetup: "tubeless",
        ridingPriority: "balanced",
        highPrecisionPsi: false,
      },
      {
        frontPsiMin: 28.24,
        frontPsiMax: 29.74,
        rearPsiMin: 34.2,
        rearPsiMax: 35.8,
      },
    );
    expect(rounded.frontPsiMin).toBe(28);
    expect(rounded.frontPsiMax).toBe(29.5);
    expect(rounded.rearPsiMin).toBe(34);
    expect(rounded.rearPsiMax).toBe(36);
  });

  it("gives larger-wheel footprint a wider shape at equal psi and width", () => {
    const pressureModel = {
      riderWeightKg: 80,
      bikeAndGearWeightKg: 10,
      weightInputUnit: "kg" as const,
      weightDistributionPreset: "cruiser_42_58" as const,
      frontWeightDistributionPct: 45,
      surfaceType: "mixed" as const,
      tireSetup: "tubeless" as const,
      ridingPriority: "balanced" as const,
      highPrecisionPsi: false,
    };
    const fixedPressure = {
      frontPsiMin: 22,
      frontPsiMax: 22,
      rearPsiMin: 22,
      rearPsiMax: 22,
    };
    const tireWidthMm = 50;
    const patch26 = estimateContactPatch(pressureModel, 659, tireWidthMm, fixedPressure);
    const patch36 = estimateContactPatch(pressureModel, 887, tireWidthMm, fixedPressure);
    expect(patch36.frontWidthCm).toBeGreaterThan(patch26.frontWidthCm);
    expect(patch36.frontAreaCm2).toBeGreaterThanOrEqual(patch26.frontAreaCm2);
  });
});
