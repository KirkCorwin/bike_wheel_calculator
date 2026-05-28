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
  // Radius line angle from vertical at bump contact point.
  contactRadiusAngleDeg: number;
  // Tangent angle relative to ground at the same point.
  contactTangentAngleDeg: number;
  contactPatchAreaCm2: number;
  contactPatchWidthCm: number;
  contactPatchLengthCm: number;
};

const PSI_TO_PA = 6894.75729;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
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
  const contactRadiusAngleDeg = approachAngleDeg;
  const contactTangentAngleDeg = Math.max(0, 90 - contactRadiusAngleDeg);

  return {
    isRollable,
    approachAngleDeg,
    contactRadiusAngleDeg,
    contactTangentAngleDeg,
    contactPatchAreaCm2: contactPatchAreaM2 * 10000,
    contactPatchWidthCm: contactPatchWidthM * 100,
    contactPatchLengthCm: contactPatchLengthM * 100,
  };
}
