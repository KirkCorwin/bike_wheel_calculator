export type RolloverEstimateInput = {
  tireRadiusMm: number;
  tireWidthMm: number;
  obstacleHeightMm: number;
  loadN: number;
  pressurePsi: number;
  casingFactor: number;
};

export type RolloverEstimate = {
  isRollable: boolean;
  approachAngleDeg: number;
  contactPatchAreaCm2: number;
  contactPatchWidthCm: number;
  contactPatchLengthCm: number;
  geometryScore: number;
  complianceScore: number;
  diameterScore: number;
  bumpAbsorptionScore: number;
};

const PSI_TO_PA = 6894.75729;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

export function calculateApproachAngleDeg(radiusMm: number, obstacleHeightMm: number): number {
  if (radiusMm <= 0) return 90;
  const h = clamp(obstacleHeightMm, 0, radiusMm);
  return (Math.acos((radiusMm - h) / radiusMm) * 180) / Math.PI;
}

export function estimateRollover(input: RolloverEstimateInput): RolloverEstimate {
  const radiusMm = Math.max(input.tireRadiusMm, 1);
  const obstacleMm = Math.max(input.obstacleHeightMm, 0);
  const pressurePa = Math.max(input.pressurePsi, 1) * PSI_TO_PA;
  const casingFactor = clamp(input.casingFactor, 1, 1.12);
  const isRollable = obstacleMm < radiusMm;

  const contactPatchAreaM2 = (input.loadN / pressurePa) * casingFactor;
  const contactPatchWidthM = clamp(input.tireWidthMm / 1000, 0.018, 0.12);
  const contactPatchLengthM = Math.max(contactPatchAreaM2 / contactPatchWidthM, contactPatchWidthM * 0.75);

  const approachAngleDeg = isRollable ? calculateApproachAngleDeg(radiusMm, obstacleMm) : 90;
  const geometryScore = clamp(100 * (1 - approachAngleDeg / 90), 0, 100);
  const patchLengthMm = contactPatchLengthM * 1000;
  const complianceScore = clamp(35 + patchLengthMm * 2.4 - input.pressurePsi * 0.55, 0, 100);
  const diameterScore = normalize(radiusMm, 300, 420) * 100;
  const bumpAbsorptionScore = clamp(
    0.5 * geometryScore + 0.35 * complianceScore + 0.15 * diameterScore,
    0,
    100,
  );

  return {
    isRollable,
    approachAngleDeg,
    contactPatchAreaCm2: contactPatchAreaM2 * 10000,
    contactPatchWidthCm: contactPatchWidthM * 100,
    contactPatchLengthCm: contactPatchLengthM * 100,
    geometryScore,
    complianceScore,
    diameterScore,
    bumpAbsorptionScore,
  };
}
