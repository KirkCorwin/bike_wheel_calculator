import { resolveTireBsdMm } from "../../data/wheelSizeSelection";
import { toMm } from "../units";
import type { PressureModel, TireSlot, WheelSize } from "../../state/types";

function rimWidthFactor(_rimInternalMm: number): number {
  return 1;
}

export type TireComputed = {
  slotId: number;
  isUsable: boolean;
  widthMm: number;
  bsdMm: number;
  radiusMm: number;
  outerDiameterMm: number;
};

export type RimFitAssessment = {
  status: "optimal_round" | "suboptimal_lightbulb" | "suboptimal_bell";
  message: string;
  recommendedMinWidthMm: number;
  recommendedMaxWidthMm: number;
};

export type TireSectionMetrics = {
  sectionDiameterMm: number;
  sectionAreaMm2: number;
  sectionAreaCm2: number;
};

export type TireVolumeMetrics = {
  majorRadiusMm: number;
  minorRadiusMm: number;
  volumeCm3: number;
};

export type PressureEstimate = {
  frontPsiMin: number;
  frontPsiMax: number;
  rearPsiMin: number;
  rearPsiMax: number;
};

export type ContactPatchEstimate = {
  frontAreaCm2: number;
  rearAreaCm2: number;
  frontWidthCm: number;
  rearWidthCm: number;
  frontLengthCm: number;
  rearLengthCm: number;
  frontDropMm: number;
  rearDropMm: number;
};

export function assessRimFit(tireWidthMm: number, rimInternalMm: number): RimFitAssessment {
  // Practical heuristic band for modern tire profiles.
  const recommendedMinWidthMm = rimInternalMm * 1.4;
  const recommendedMaxWidthMm = rimInternalMm * 2.4;
  if (tireWidthMm > recommendedMaxWidthMm) {
    return {
      status: "suboptimal_lightbulb",
      message: "Suboptimal (lightbulb): tire too wide for rim",
      recommendedMinWidthMm,
      recommendedMaxWidthMm,
    };
  }
  if (tireWidthMm < recommendedMinWidthMm) {
    return {
      status: "suboptimal_bell",
      message: "Suboptimal (bell): tire too narrow for rim",
      recommendedMinWidthMm,
      recommendedMaxWidthMm,
    };
  }
  return {
    status: "optimal_round",
    message: "Optimal (round): tire/rim pairing in recommended range",
    recommendedMinWidthMm,
    recommendedMaxWidthMm,
  };
}

export function computeTireDimensions(slot: TireSlot, wheelSizes: WheelSize[]): TireComputed {
  if (!slot.wheelSizeKey) {
    return {
      slotId: slot.id,
      isUsable: false,
      widthMm: 0,
      bsdMm: 0,
      radiusMm: 0,
      outerDiameterMm: 0,
    };
  }
  const bsdMm = resolveTireBsdMm(slot, wheelSizes);
  const nominalWidthMm = toMm(slot.widthValue, slot.widthUnit);
  const widthMm = nominalWidthMm * rimWidthFactor(slot.rimInternalMm);
  const outerDiameterMm = bsdMm + 2 * widthMm;
  return {
    slotId: slot.id,
    isUsable: slot.isActive && bsdMm > 0 && widthMm > 0,
    widthMm,
    bsdMm,
    radiusMm: outerDiameterMm / 2,
    outerDiameterMm,
  };
}

export function computeTireSectionMetrics(outerDiameterMm: number, bsdMm: number): TireSectionMetrics {
  // Tire section "tube" diameter is half the OD-BSD difference.
  const sectionDiameterMm = Math.max((outerDiameterMm - bsdMm) / 2, 0);
  const sectionRadiusMm = sectionDiameterMm / 2;
  const sectionAreaMm2 = Math.PI * sectionRadiusMm * sectionRadiusMm;
  return {
    sectionDiameterMm,
    sectionAreaMm2,
    sectionAreaCm2: sectionAreaMm2 / 100,
  };
}

export function computeTireVolumeMetrics(outerDiameterMm: number, bsdMm: number): TireVolumeMetrics {
  const majorRadiusMm = (outerDiameterMm + bsdMm) / 4;
  const minorRadiusMm = Math.max((outerDiameterMm - bsdMm) / 4, 0);
  const volumeMm3 = 2 * Math.PI * Math.PI * majorRadiusMm * minorRadiusMm * minorRadiusMm;
  return {
    majorRadiusMm,
    minorRadiusMm,
    volumeCm3: volumeMm3 / 1000,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function estimatePressureRangePsi(
  pressureModel: PressureModel,
  tireWidthMm: number,
): PressureEstimate {
  const totalMassKg = pressureModel.riderWeightKg + pressureModel.bikeAndGearWeightKg;
  const frontFraction = clamp(pressureModel.frontWeightDistributionPct / 100, 0.3, 0.7);
  const rearFraction = 1 - frontFraction;
  const g = 9.80665;
  const nToLbf = 0.2248089431;
  const wheelLoadLbf = {
    front: totalMassKg * g * frontFraction * nToLbf,
    rear: totalMassKg * g * rearFraction * nToLbf,
  };
  // Breakpoint pressure model: pressure tracks wheel load and measured width,
  // then gets adjusted by surface roughness and setup constraints.
  const widthExponent = 1.35;
  const baseConstant = 60;
  const widthAdjustment = clamp((tireWidthMm - 28) / 60, -0.2, 0.6);
  const setupFactor = pressureModel.tireSetup === "tube" ? 1.06 : 1;
  const surfaceFactor =
    pressureModel.surfaceType === "smooth" ? 1.08 : pressureModel.surfaceType === "rough" ? 0.88 : 1;
  const priorityFactor =
    pressureModel.ridingPriority === "speed"
      ? 1.04
      : pressureModel.ridingPriority === "comfort"
        ? 0.96
        : 1;
  const widthTerm = Math.pow(Math.max(tireWidthMm, 18), widthExponent);
  const centerPressurePsi = {
    front:
      (baseConstant * wheelLoadLbf.front) /
      Math.max(widthTerm, 1),
    rear:
      (baseConstant * wheelLoadLbf.rear) /
      Math.max(widthTerm, 1),
  };
  const multiplier = (1 - widthAdjustment * 0.05) * setupFactor * surfaceFactor * priorityFactor;
  const frontCenter = clamp(centerPressurePsi.front * multiplier, 10, 95);
  const rearCenter = clamp(centerPressurePsi.rear * multiplier, 10, 95);
  const rangeHalf = 1.5;
  return {
    frontPsiMin: clamp(frontCenter - rangeHalf, 10, 95),
    frontPsiMax: clamp(frontCenter + rangeHalf, 10, 95),
    rearPsiMin: clamp(rearCenter - rangeHalf, 10, 95),
    rearPsiMax: clamp(rearCenter + rangeHalf, 10, 95),
  };
}

function roundPsi(value: number, highPrecisionPsi: boolean): number {
  if (highPrecisionPsi) return Math.round(value * 10) / 10;
  if (value < 30) return Math.round(value * 2) / 2;
  return Math.round(value);
}

export function formatRoundedPressureRange(
  pressureModel: PressureModel,
  pressure: PressureEstimate,
): PressureEstimate {
  return {
    frontPsiMin: roundPsi(pressure.frontPsiMin, pressureModel.highPrecisionPsi),
    frontPsiMax: roundPsi(pressure.frontPsiMax, pressureModel.highPrecisionPsi),
    rearPsiMin: roundPsi(pressure.rearPsiMin, pressureModel.highPrecisionPsi),
    rearPsiMax: roundPsi(pressure.rearPsiMax, pressureModel.highPrecisionPsi),
  };
}

/** Casing adds slightly to real footprint vs idealized F/P (see NYVelocity contact-patch notes). */
const CONTACT_PATCH_CASING_FACTOR = 1.08;
const EFFECTIVE_WIDTH_FACTOR = 0.5;
const REFERENCE_TIRE_RADIUS_M = 0.33;

function solveDropForArea(areaM2: number, tireRadiusM: number, effectiveWidthM: number, maxDropM: number): number {
  const areaForDrop = (dropM: number): number => {
    const chordLengthM = 2 * Math.sqrt(Math.max(0, 2 * tireRadiusM * dropM - dropM * dropM));
    return chordLengthM * effectiveWidthM;
  };

  let low = 0;
  let high = Math.max(maxDropM, 0.001);
  const maxArea = areaForDrop(high);
  if (areaM2 >= maxArea) return high;

  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    if (areaForDrop(mid) < areaM2) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return (low + high) / 2;
}

export function estimateContactPatch(
  pressureModel: PressureModel,
  outerDiameterMm: number,
  tireWidthMm: number,
  pressure: PressureEstimate,
): ContactPatchEstimate {
  const totalMassKg = pressureModel.riderWeightKg + pressureModel.bikeAndGearWeightKg;
  const frontFraction = clamp(pressureModel.frontWeightDistributionPct / 100, 0.3, 0.7);
  const rearFraction = 1 - frontFraction;
  const g = 9.80665;
  const frontLoadN = totalMassKg * g * frontFraction;
  const rearLoadN = totalMassKg * g * rearFraction;

  const psiToPa = (psi: number): number => psi * 6894.75729;
  const frontPressurePa = psiToPa((pressure.frontPsiMin + pressure.frontPsiMax) / 2);
  const rearPressurePa = psiToPa((pressure.rearPsiMin + pressure.rearPsiMax) / 2);
  const tireRadiusM = Math.max(outerDiameterMm / 2000, 0.1);
  const sectionHeightM = Math.max(tireWidthMm / 1000, 0.018);
  const radiusNormalized = clamp((tireRadiusM - REFERENCE_TIRE_RADIUS_M) / 0.25, -0.4, 0.8);
  // Bike-specific shape adjustment: larger wheels tend toward slightly wider/less-curved loaded footprints.
  const effectiveWidthM = clamp(
    sectionHeightM * (EFFECTIVE_WIDTH_FACTOR + radiusNormalized * 0.08),
    0.012,
    0.08,
  );
  const areaRadiusFactor = 1 + radiusNormalized * 0.08;

  // Primary model: contact area ≈ wheel load / inflation pressure (pneumatic support).
  // Shape: footprint width is an effective loaded width; length comes from wheel chord geometry.
  const patchForWheel = (loadN: number, pressurePa: number): { areaM2: number; lengthM: number; widthM: number; dropM: number } => {
    const areaM2 = (loadN / Math.max(pressurePa, 1)) * CONTACT_PATCH_CASING_FACTOR * areaRadiusFactor;
    const maxDropM = clamp(sectionHeightM * 0.35, 0.004, 0.03);
    const dropM = solveDropForArea(areaM2, tireRadiusM, effectiveWidthM, maxDropM);
    let lengthM = 2 * Math.sqrt(Math.max(0, 2 * tireRadiusM * dropM - dropM * dropM));
    if (lengthM < effectiveWidthM * 0.75) lengthM = effectiveWidthM * 0.75;
    const widthM = clamp(areaM2 / Math.max(lengthM, 1e-6), sectionHeightM * 0.35, sectionHeightM * 0.95);
    return { areaM2, lengthM, widthM, dropM };
  };

  const front = patchForWheel(frontLoadN, frontPressurePa);
  const rear = patchForWheel(rearLoadN, rearPressurePa);

  return {
    frontAreaCm2: front.areaM2 * 10000,
    rearAreaCm2: rear.areaM2 * 10000,
    frontWidthCm: front.widthM * 100,
    rearWidthCm: rear.widthM * 100,
    frontLengthCm: front.lengthM * 100,
    rearLengthCm: rear.lengthM * 100,
    frontDropMm: front.dropM * 1000,
    rearDropMm: rear.dropM * 1000,
  };
}

export function baselineDeltaPct(value: number, baseline: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(baseline) || baseline === 0) return 0;
  return ((value - baseline) / baseline) * 100;
}

export function formatBaselineDelta(value: number, baseline: number): string {
  const pct = baselineDeltaPct(value, baseline);
  const abs = Math.abs(pct).toFixed(1);
  if (Math.abs(pct) < 0.05) return "same as baseline";
  return pct > 0 ? `${abs}% more than baseline` : `${abs}% less than baseline`;
}
