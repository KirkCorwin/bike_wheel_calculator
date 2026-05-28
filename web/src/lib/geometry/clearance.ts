import type { FrontClearanceMeasurements, RearClearanceMeasurements } from "../../state/types";

export type ClearanceResult = {
  verticalCurrentMm: number;
  horizontalPerSideMm: number;
  topWidthMm: number;
};

export type ClearanceStatus = "pass" | "caution" | "fail";

export function classifyClearance(result: ClearanceResult): { status: ClearanceStatus; message: string } {
  if (result.verticalCurrentMm < 4 || result.horizontalPerSideMm < 4) {
    return { status: "fail", message: "Risky (<4 mm clearance band)" };
  }
  if (result.verticalCurrentMm < 6 || result.horizontalPerSideMm < 6) {
    return { status: "caution", message: "Possible but caution (4-6 mm band)" };
  }
  return { status: "pass", message: "Recommended clearance zone" };
}

export function calculateRearClearance(
  clearance: RearClearanceMeasurements,
  _tireWidthMm: number,
): ClearanceResult {
  const topWidthMm = clearance.limitingConnectPointWidthMm;
  const horizontalPerSideMm = clearance.currentCenterClearancePerSideMm;
  return {
    verticalCurrentMm: clearance.bbBridgeSegmentDistanceMm,
    horizontalPerSideMm,
    topWidthMm,
  };
}

export function calculateFrontClearance(
  clearance: FrontClearanceMeasurements,
  tireWidthMm: number,
): ClearanceResult {
  const topWidthMm = Math.min(
    clearance.forkCrownSpacingMm,
    clearance.spacing10MmBelowCrownMm,
    clearance.spacing30MmBelowCrownMm,
  );
  const horizontalPerSideMm = (topWidthMm - tireWidthMm) / 2;
  return {
    verticalCurrentMm: 12,
    horizontalPerSideMm,
    topWidthMm,
  };
}
