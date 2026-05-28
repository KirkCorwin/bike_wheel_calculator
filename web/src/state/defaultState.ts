import type { MeasurementsState, TireSlot } from "./types";

const tireColors = ["#2563eb", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#14b8a6", "#ec4899", "#64748b"];

const defaultTires: TireSlot[] = tireColors.map((color, index) => ({
  id: index,
  label: index === 0 ? "Tire A (baseline)" : `Tire ${String.fromCharCode(65 + index)}`,
  color,
  isActive: index === 0,
  showCard: index < 4,
  wheelSizeKey: index === 0 ? "700c_road" : "",
  customBsdMm: 0,
  widthValue: index === 0 ? 28 : 0,
  widthUnit: "mm",
  rimInternalMm: index === 0 ? 19 : 25,
  ertoPresetKey: "",
}));

export const defaultMeasurementsState: MeasurementsState = {
  bike: {
    profileName: "my_bike_setup",
    bbHeightMeasuredMm: 270,
    useMeasuredBbHeight: false,
    bbDropPublishedMm: 70,
    htaDeg: 73,
    forkOffsetMm: 45,
  },
  tires: defaultTires,
  clearanceRear: {
    bbBridgeSegmentDistanceMm: 12,
    currentNearestLimiterDistanceMm: 12,
    limitingConnectPointWidthMm: 64,
    currentCenterClearancePerSideMm: 6,
  },
  clearanceFront: {
    forkCrownSpacingMm: 62,
    spacing10MmBelowCrownMm: 60,
    spacing30MmBelowCrownMm: 58,
  },
  pedal: {
    crankLengthMm: 172.5,
    crankQFactorMm: 150,
    pedalSpindleLengthMm: 53,
    pedalThicknessMm: 17,
    leanAngleConstraintDeg: 20,
    clearanceConstraintMm: 10,
    crankLengthConstraintMm: 172.5,
    driveLeanAngle: false,
    driveClearance: false,
    driveCrankLength: true,
  },
  pressureModel: {
    riderWeightKg: 78,
    bikeAndGearWeightKg: 11,
    weightInputUnit: "kg",
    weightDistributionPreset: "cruiser_42_58",
    frontWeightDistributionPct: 44,
    surfaceType: "mixed",
    tireSetup: "tubeless",
    ridingPriority: "balanced",
    highPrecisionPsi: false,
  },
  rolloverModel: {
    obstacleHeightMm: 25,
    casingFactor: 1.08,
  },
};
