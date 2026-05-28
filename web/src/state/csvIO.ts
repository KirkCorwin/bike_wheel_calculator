import { defaultMeasurementsState } from "./defaultState";
import type { MeasurementsState } from "./types";

type Row = { key: string; value: string; unit: string; notes: string };

function pushRow(rows: Row[], key: string, value: string | number, unit = "", notes = ""): void {
  rows.push({ key, value: String(value), unit, notes });
}

export function serializeStateToCsv(state: MeasurementsState): string {
  const rows: Row[] = [];
  pushRow(rows, "bike.profile_name", state.bike.profileName);
  pushRow(rows, "bike.bb_height_measured", state.bike.bbHeightMeasuredMm, "mm");
  pushRow(rows, "bike.use_measured_bb_height", state.bike.useMeasuredBbHeight ? "1" : "0");
  pushRow(rows, "bike.bb_drop_published", state.bike.bbDropPublishedMm, "mm");
  pushRow(rows, "bike.hta", state.bike.htaDeg, "deg");
  pushRow(rows, "bike.fork_offset", state.bike.forkOffsetMm, "mm");

  state.tires.forEach((tire, index) => {
    pushRow(rows, `tire.${index}.label`, tire.label);
    pushRow(rows, `tire.${index}.color`, tire.color);
    pushRow(rows, `tire.${index}.active`, tire.isActive ? "1" : "0");
    pushRow(rows, `tire.${index}.show_card`, tire.showCard ? "1" : "0");
    pushRow(rows, `tire.${index}.wheel_key`, tire.wheelSizeKey);
    pushRow(rows, `tire.${index}.custom_bsd`, tire.customBsdMm, "mm");
    pushRow(rows, `tire.${index}.width`, tire.widthValue, tire.widthUnit);
    pushRow(rows, `tire.${index}.rim_internal`, tire.rimInternalMm, "mm");
    pushRow(rows, `tire.${index}.erto_preset`, tire.ertoPresetKey);
  });

  pushRow(
    rows,
    "clearance_rear.bb_bridge_segment_distance",
    state.clearanceRear.bbBridgeSegmentDistanceMm,
    "mm",
  );
  pushRow(
    rows,
    "clearance_rear.current_nearest_limiter_distance",
    state.clearanceRear.currentNearestLimiterDistanceMm,
    "mm",
  );
  pushRow(
    rows,
    "clearance_rear.limiting_connect_point_width",
    state.clearanceRear.limitingConnectPointWidthMm,
    "mm",
  );
  pushRow(
    rows,
    "clearance_rear.current_center_clearance_per_side",
    state.clearanceRear.currentCenterClearancePerSideMm,
    "mm",
  );
  pushRow(rows, "clearance_front.fork_crown_spacing", state.clearanceFront.forkCrownSpacingMm, "mm");
  pushRow(
    rows,
    "clearance_front.spacing_10_below_crown",
    state.clearanceFront.spacing10MmBelowCrownMm,
    "mm",
  );
  pushRow(
    rows,
    "clearance_front.spacing_30_below_crown",
    state.clearanceFront.spacing30MmBelowCrownMm,
    "mm",
  );

  pushRow(rows, "pedal.crank_length", state.pedal.crankLengthMm, "mm");
  pushRow(rows, "pedal.crank_q_factor", state.pedal.crankQFactorMm, "mm");
  pushRow(rows, "pedal.pedal_spindle_length", state.pedal.pedalSpindleLengthMm, "mm");
  pushRow(rows, "pedal.pedal_thickness", state.pedal.pedalThicknessMm, "mm");
  pushRow(rows, "pedal.lean_angle_constraint", state.pedal.leanAngleConstraintDeg, "deg");
  pushRow(rows, "pedal.clearance_constraint", state.pedal.clearanceConstraintMm, "mm");
  pushRow(rows, "pedal.crank_length_constraint", state.pedal.crankLengthConstraintMm, "mm");
  pushRow(rows, "pedal.drive_lean_angle", state.pedal.driveLeanAngle ? "1" : "0");
  pushRow(rows, "pedal.drive_clearance", state.pedal.driveClearance ? "1" : "0");
  pushRow(rows, "pedal.drive_crank_length", state.pedal.driveCrankLength ? "1" : "0");
  pushRow(rows, "pressure.rider_weight_kg", state.pressureModel.riderWeightKg, "kg");
  pushRow(rows, "pressure.bike_and_gear_weight_kg", state.pressureModel.bikeAndGearWeightKg, "kg");
  pushRow(rows, "pressure.weight_input_unit", state.pressureModel.weightInputUnit);
  pushRow(rows, "pressure.weight_distribution_preset", state.pressureModel.weightDistributionPreset);
  pushRow(rows, "pressure.front_weight_distribution_pct", state.pressureModel.frontWeightDistributionPct, "%");
  pushRow(rows, "pressure.surface_type", state.pressureModel.surfaceType);
  pushRow(rows, "pressure.tire_setup", state.pressureModel.tireSetup);
  pushRow(rows, "pressure.riding_priority", state.pressureModel.ridingPriority);
  pushRow(rows, "pressure.high_precision_psi", state.pressureModel.highPrecisionPsi ? "1" : "0");
  pushRow(rows, "rollover.obstacle_height", state.rolloverModel.obstacleHeightMm, "mm");
  pushRow(rows, "rollover.casing_factor", state.rolloverModel.casingFactor);

  const header = "key,value,unit,notes";
  const body = rows.map((row) => `${row.key},${row.value},${row.unit},${row.notes}`).join("\n");
  return `${header}\n${body}`;
}

export function parseCsvToState(csvText: string): MeasurementsState {
  const state: MeasurementsState = JSON.parse(JSON.stringify(defaultMeasurementsState));
  const rows = csvText
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean);

  rows.forEach((row) => {
    const [key, value, unit] = row.split(",");
    if (!key) return;
    switch (key) {
      case "bike.profile_name":
        state.bike.profileName = value;
        return;
      case "bike.bb_height_measured":
        state.bike.bbHeightMeasuredMm = Number(value);
        return;
      case "bike.use_measured_bb_height":
        state.bike.useMeasuredBbHeight = value === "1";
        return;
      case "bike.bb_drop_published":
        state.bike.bbDropPublishedMm = Number(value);
        return;
      case "bike.hta":
        state.bike.htaDeg = Number(value);
        return;
      case "bike.fork_offset":
        state.bike.forkOffsetMm = Number(value);
        return;
      case "clearance_rear.nearest_limiter_distance":
      case "clearance_rear.current_nearest_limiter_distance":
        state.clearanceRear.currentNearestLimiterDistanceMm = Number(value);
        // Legacy CSVs used nearest limiter as the same top-of-tire vertical measurement.
        state.clearanceRear.bbBridgeSegmentDistanceMm = Number(value);
        return;
      case "clearance_rear.bb_bridge_segment_distance":
        state.clearanceRear.bbBridgeSegmentDistanceMm = Number(value);
        return;
      case "clearance_rear.limiting_connect_point_width":
      case "clearance_rear.bb_connect_width":
      case "clearance_rear.seat_stay_bridge_width":
      case "clearance_rear.stay_width":
        state.clearanceRear.limitingConnectPointWidthMm = Number(value);
        return;
      case "clearance_rear.current_center_clearance_per_side":
        state.clearanceRear.currentCenterClearancePerSideMm = Number(value);
        return;
      case "clearance_front.fork_crown_spacing":
        state.clearanceFront.forkCrownSpacingMm = Number(value);
        return;
      case "clearance_front.spacing_10_below_crown":
        state.clearanceFront.spacing10MmBelowCrownMm = Number(value);
        return;
      case "clearance_front.spacing_30_below_crown":
        state.clearanceFront.spacing30MmBelowCrownMm = Number(value);
        return;
      case "pedal.crank_length":
        state.pedal.crankLengthMm = Number(value);
        return;
      case "pedal.crank_q_factor":
        state.pedal.crankQFactorMm = Number(value);
        return;
      case "pedal.pedal_spindle_length":
        state.pedal.pedalSpindleLengthMm = Number(value);
        return;
      case "pedal.pedal_thickness":
        state.pedal.pedalThicknessMm = Number(value);
        return;
      case "pedal.lean_angle_constraint":
        state.pedal.leanAngleConstraintDeg = Number(value);
        return;
      case "pedal.clearance_constraint":
        state.pedal.clearanceConstraintMm = Number(value);
        return;
      case "pedal.crank_length_constraint":
        state.pedal.crankLengthConstraintMm = Number(value);
        return;
      case "pedal.drive_lean_angle":
        state.pedal.driveLeanAngle = value === "1";
        return;
      case "pedal.drive_clearance":
        state.pedal.driveClearance = value === "1";
        return;
      case "pedal.drive_crank_length":
        state.pedal.driveCrankLength = value === "1";
        return;
      case "pressure.rider_weight_kg":
        state.pressureModel.riderWeightKg = Number(value);
        return;
      case "pressure.bike_and_gear_weight_kg":
        state.pressureModel.bikeAndGearWeightKg = Number(value);
        return;
      case "pressure.weight_distribution_preset":
        if (value === "preset_42_58") {
          state.pressureModel.weightDistributionPreset = "cruiser_42_58";
          return;
        }
        state.pressureModel.weightDistributionPreset =
          value === "touring_38_62" ||
          value === "cruiser_42_58" ||
          value === "mtb_46_5_53_5" ||
          value === "gravel_47_53" ||
          value === "road_48_52" ||
          value === "tri_50_50" ||
          value === "custom"
            ? value
            : "cruiser_42_58";
        return;
      case "pressure.weight_input_unit":
        state.pressureModel.weightInputUnit = value === "lbs" ? "lbs" : "kg";
        return;
      case "pressure.front_weight_distribution_pct":
        state.pressureModel.frontWeightDistributionPct = Number(value);
        return;
      case "pressure.surface_type":
        state.pressureModel.surfaceType = value === "smooth" || value === "rough" ? value : "mixed";
        return;
      case "pressure.tire_setup":
        state.pressureModel.tireSetup = value === "tube" ? "tube" : "tubeless";
        return;
      case "pressure.riding_priority":
        state.pressureModel.ridingPriority =
          value === "speed" || value === "comfort" ? value : "balanced";
        return;
      case "pressure.high_precision_psi":
        state.pressureModel.highPrecisionPsi = value === "1";
        return;
      case "rollover.obstacle_height":
        state.rolloverModel.obstacleHeightMm = Number(value);
        return;
      case "rollover.casing_factor":
        state.rolloverModel.casingFactor = Number(value);
        return;
      default:
        if (key.startsWith("tire.")) {
          const parts = key.split(".");
          const index = Number(parts[1]);
          const field = parts[2];
          const tire = state.tires[index];
          if (!tire) return;
          if (field === "label") tire.label = value;
          if (field === "color") tire.color = value;
          if (field === "active") tire.isActive = value === "1";
          if (field === "show_card") tire.showCard = value === "1";
          if (field === "wheel_key") tire.wheelSizeKey = value;
          if (field === "custom_bsd") tire.customBsdMm = Number(value);
          if (field === "width") {
            tire.widthValue = Number(value);
            tire.widthUnit = unit === "in" ? "in" : "mm";
          }
          if (field === "rim_internal") tire.rimInternalMm = Number(value);
          if (field === "erto_preset") tire.ertoPresetKey = value;
        } else {
          console.warn(`Unknown CSV key ignored: ${key}`);
        }
    }
  });
  return state;
}
