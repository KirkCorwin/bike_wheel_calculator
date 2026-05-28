export type LengthUnit = "mm" | "in";

export type WheelSize = {
  key: string;
  label: string;
  bsdMm: number;
  defaultLengthUnit: LengthUnit;
  category: string;
  defaultWidthValue: number;
  defaultWidthUnit: LengthUnit;
  bromptonNote?: string;
};

export type RimDefault = {
  wheelKey: string;
  defaultRimInternalMm: number;
};

export type ErtoPreset = {
  label: string;
  widthMm: number;
  bsdMm: number;
};

export type TireSlot = {
  id: number;
  label: string;
  color: string;
  wheelSizeKey: string;
  customBsdMm: number;
  isActive: boolean;
  showCard: boolean;
  widthValue: number;
  widthUnit: LengthUnit;
  rimInternalMm: number;
  ertoPresetKey: string;
};

export type BikeMeasurements = {
  profileName: string;
  bbHeightMeasuredMm: number;
  useMeasuredBbHeight: boolean;
  bbDropPublishedMm: number;
  htaDeg: number;
  forkOffsetMm: number;
};

export type ClearanceMeasurements = {
  limitingVerticalClearanceMm: number;
  limitingWidthMm: number;
};

export type FrontClearanceMeasurements = {
  forkCrownSpacingMm: number;
  spacing10MmBelowCrownMm: number;
  spacing30MmBelowCrownMm: number;
};

export type RearClearanceMeasurements = {
  bbBridgeSegmentDistanceMm: number;
  currentNearestLimiterDistanceMm: number;
  limitingConnectPointWidthMm: number;
  currentCenterClearancePerSideMm: number;
};

export type PedalMeasurements = {
  crankLengthMm: number;
  crankQFactorMm: number;
  pedalSpindleLengthMm: number;
  pedalThicknessMm: number;
  leanAngleConstraintDeg: number;
  clearanceConstraintMm: number;
  crankLengthConstraintMm: number;
  driveLeanAngle: boolean;
  driveClearance: boolean;
  driveCrankLength: boolean;
};

export type SurfaceType = "smooth" | "mixed" | "rough";
export type TireSetupType = "tubeless" | "tube";
export type RidingPriority = "speed" | "balanced" | "comfort";
export type WeightInputUnit = "kg" | "lbs";
export type WeightDistributionPreset =
  | "touring_38_62"
  | "cruiser_42_58"
  | "mtb_46_5_53_5"
  | "gravel_47_53"
  | "road_48_52"
  | "tri_50_50"
  | "custom";

export type PressureModel = {
  riderWeightKg: number;
  bikeAndGearWeightKg: number;
  weightInputUnit: WeightInputUnit;
  weightDistributionPreset: WeightDistributionPreset;
  frontWeightDistributionPct: number;
  surfaceType: SurfaceType;
  tireSetup: TireSetupType;
  ridingPriority: RidingPriority;
  highPrecisionPsi: boolean;
};

export type RolloverModel = {
  obstacleHeightMm: number;
  casingFactor: number;
};

export type MeasurementsState = {
  bike: BikeMeasurements;
  tires: TireSlot[];
  clearanceRear: RearClearanceMeasurements;
  clearanceFront: FrontClearanceMeasurements;
  pedal: PedalMeasurements;
  pressureModel: PressureModel;
  rolloverModel: RolloverModel;
};
