import type { FrontClearanceMeasurements, RearClearanceMeasurements } from "../../state/types";

export type ClearanceResult = {
  verticalMm: number;
  horizontalPerSideMm: number;
  fits: boolean;
};

export type ClearanceStatus = "pass" | "caution" | "fail";

export function classifyClearance(result: ClearanceResult): { status: ClearanceStatus; message: string } {
  if (result.verticalMm <= 0 || result.horizontalPerSideMm <= 0) {
    const limiter = result.verticalMm <= result.horizontalPerSideMm ? "vertical" : "lateral";
    return { status: "fail", message: `Fail (${limiter} limiter)` };
  }
  if (result.verticalMm < 4 || result.horizontalPerSideMm < 4) {
    return { status: "caution", message: "Caution (tight margin <4 mm)" };
  }
  return { status: "pass", message: "Pass" };
}

export function calculateRearClearance(
  clearance: RearClearanceMeasurements,
  tireRadiusMm: number,
  tireWidthMm: number,
): ClearanceResult {
  const verticalMm = clearance.limitingVerticalClearanceMm - tireRadiusMm;
  const horizontalPerSideMm = (clearance.stayWidthMm - tireWidthMm) / 2;
  return { verticalMm, horizontalPerSideMm, fits: verticalMm > 0 && horizontalPerSideMm > 0 };
}

export function calculateFrontClearance(
  clearance: FrontClearanceMeasurements,
  tireRadiusMm: number,
  tireWidthMm: number,
): ClearanceResult {
  const verticalMm = clearance.limitingVerticalClearanceMm - tireRadiusMm;
  const narrowestForkWidthMm = Math.min(
    clearance.forkCrownSpacingMm,
    clearance.spacing10MmBelowCrownMm,
    clearance.spacing30MmBelowCrownMm,
  );
  const horizontalPerSideMm = (narrowestForkWidthMm - tireWidthMm) / 2;
  return { verticalMm, horizontalPerSideMm, fits: verticalMm > 0 && horizontalPerSideMm > 0 };
}
