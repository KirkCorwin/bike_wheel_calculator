import { computeTireDimensions } from "./tireDimensions";
import type { MeasurementsState, WheelSize } from "../../state/types";

export type PedalClearanceResult = {
  tireLabel: string;
  minClearanceMm: number;
  maxLeanDeg: number;
  recommendedCrankLengthMm: number;
};

export function calculatePedalClearance(
  state: MeasurementsState,
  wheelSizes: WheelSize[],
): PedalClearanceResult[] {
  // FUSION_PORT: replace this stub with Fusion model equations and map
  // crank length, q factor, spindle length, pedal stack, BB location.
  const activeTires = state.tires.filter((tire) => tire.isActive && tire.wheelSizeKey);
  return activeTires.map((tire) => {
    const dims = computeTireDimensions(tire, wheelSizes);
    const bbHeightAuto = dims.radiusMm - state.bike.bbDropPublishedMm;
    const bbHeight = state.bike.useMeasuredBbHeight ? state.bike.bbHeightMeasuredMm : bbHeightAuto;
    const contactLeverMm =
      state.pedal.crankLengthMm +
      state.pedal.pedalSpindleLengthMm +
      state.pedal.pedalThicknessMm / 2 -
      state.pedal.crankQFactorMm * 0.08;
    const minClearanceMm = bbHeight - contactLeverMm;
    const maxLeanDeg = Math.max(0, Math.min(60, 25 + minClearanceMm * 0.15));
    let recommendedCrankLengthMm = state.pedal.crankLengthMm;
    if (state.pedal.driveCrankLength) {
      recommendedCrankLengthMm = Math.max(
        130,
        bbHeight - state.pedal.pedalSpindleLengthMm - state.pedal.pedalThicknessMm / 2 - state.pedal.clearanceConstraintMm,
      );
    }
    return {
      tireLabel: tire.label,
      minClearanceMm,
      maxLeanDeg,
      recommendedCrankLengthMm,
    };
  });
}
