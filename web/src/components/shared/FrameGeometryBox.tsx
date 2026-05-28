import { useMemo } from "react";
import { computeTireDimensions } from "../../lib/geometry/tireDimensions";
import { kgToLbs, lbsToKg, round1 } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";

const WEIGHT_DISTRIBUTION_PRESETS: { id: string; label: string; frontPct: number }[] = [
  { id: "touring_38_62", label: "Touring 38/62 F/R", frontPct: 38 },
  { id: "cruiser_42_58", label: "Cruiser 42/58 F/R", frontPct: 42 },
  { id: "mtb_46_5_53_5", label: "MTB 46.5/53.5 F/R", frontPct: 46.5 },
  { id: "gravel_47_53", label: "Gravel 47/53 F/R", frontPct: 47 },
  { id: "road_48_52", label: "Road 48/52 F/R", frontPct: 48 },
  { id: "tri_50_50", label: "Tri/TT 50/50 F/R", frontPct: 50 },
  { id: "custom", label: "Custom", frontPct: 45 },
];

export default function FrameGeometryBox() {
  const { state, setState, wheelData } = useMeasurements();
  const baselineTire = state.tires[0];
  const baselineComputed = useMemo(
    () => computeTireDimensions(baselineTire, wheelData.wheelSizes),
    [baselineTire, wheelData.wheelSizes],
  );
  const autoBbHeight = baselineComputed.radiusMm - state.bike.bbDropPublishedMm;
  const effectiveBbHeight = state.bike.useMeasuredBbHeight
    ? state.bike.bbHeightMeasuredMm
    : autoBbHeight;
  const weightUnit = state.pressureModel.weightInputUnit;
  const toDisplayWeight = (kg: number): number => (weightUnit === "lbs" ? round1(kgToLbs(kg)) : round1(kg));
  const fromDisplayWeight = (value: number): number => (weightUnit === "lbs" ? lbsToKg(value) : value);

  return (
    <section className="box">
      <h3>Bike geometry</h3>
      <div className="inline-grid">
        <label className="field">
          <span>Profile name</span>
          <input
            value={state.bike.profileName}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                bike: { ...prev.bike, profileName: event.target.value },
              }))
            }
          />
        </label>
        <label className="field">
          <span>BB drop (mm)</span>
          <input
            type="number"
            value={state.bike.bbDropPublishedMm}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                bike: { ...prev.bike, bbDropPublishedMm: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="field">
          <span>BB height measured (mm)</span>
          <input
            type="number"
            value={state.bike.bbHeightMeasuredMm}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                bike: { ...prev.bike, bbHeightMeasuredMm: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={state.bike.useMeasuredBbHeight}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                bike: { ...prev.bike, useMeasuredBbHeight: event.target.checked },
              }))
            }
          />
          Override with measured BB height
        </label>
        <label className="field">
          <span>Head tube angle (deg)</span>
          <input
            type="number"
            value={state.bike.htaDeg}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                bike: { ...prev.bike, htaDeg: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="field">
          <span>Fork offset (mm)</span>
          <input
            type="number"
            value={state.bike.forkOffsetMm}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                bike: { ...prev.bike, forkOffsetMm: Number(event.target.value) },
              }))
            }
          />
        </label>
      </div>
      <p>
        Auto BB height from Tire A + BB drop: {autoBbHeight.toFixed(1)} mm. Effective BB height used:
        {" "}
        {effectiveBbHeight.toFixed(1)} mm.
      </p>
      <div className="section-heading-row">
        <h3>Pressure model inputs</h3>
        <div className="unit-toggle" role="group" aria-label="Weight unit">
          <button
            type="button"
            className={weightUnit === "kg" ? "unit-toggle-btn active" : "unit-toggle-btn"}
            onClick={() =>
              setState((prev) => ({
                ...prev,
                pressureModel: { ...prev.pressureModel, weightInputUnit: "kg" },
              }))
            }
          >
            kg
          </button>
          <button
            type="button"
            className={weightUnit === "lbs" ? "unit-toggle-btn active" : "unit-toggle-btn"}
            onClick={() =>
              setState((prev) => ({
                ...prev,
                pressureModel: { ...prev.pressureModel, weightInputUnit: "lbs" },
              }))
            }
          >
            lbs
          </button>
        </div>
      </div>
      <div className="inline-grid">
        <label className="field">
          <span>Rider weight ({weightUnit})</span>
          <input
            type="number"
            value={toDisplayWeight(state.pressureModel.riderWeightKg)}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  riderWeightKg: fromDisplayWeight(Number(event.target.value)),
                },
              }))
            }
          />
        </label>
        <label className="field">
          <span>Bike + gear weight ({weightUnit})</span>
          <input
            type="number"
            value={toDisplayWeight(state.pressureModel.bikeAndGearWeightKg)}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  bikeAndGearWeightKg: fromDisplayWeight(Number(event.target.value)),
                },
              }))
            }
          />
        </label>
        <label className="field">
          <span>Weight distribution preset (F/R)</span>
          <select
            value={state.pressureModel.weightDistributionPreset}
            onChange={(event) => {
              const preset = WEIGHT_DISTRIBUTION_PRESETS.find((item) => item.id === event.target.value);
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  weightDistributionPreset:
                    (preset?.id as
                      | "touring_38_62"
                      | "cruiser_42_58"
                      | "mtb_46_5_53_5"
                      | "gravel_47_53"
                      | "road_48_52"
                      | "tri_50_50"
                      | "custom") ?? "cruiser_42_58",
                  frontWeightDistributionPct:
                    preset?.id === "custom"
                      ? prev.pressureModel.frontWeightDistributionPct
                      : (preset?.frontPct ?? prev.pressureModel.frontWeightDistributionPct),
                },
              }));
            }}
          >
            {WEIGHT_DISTRIBUTION_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>
        {state.pressureModel.weightDistributionPreset === "custom" ? (
          <label className="field">
            <span>Custom front distribution (%)</span>
            <input
              type="number"
              value={state.pressureModel.frontWeightDistributionPct}
              onChange={(event) =>
                setState((prev) => ({
                  ...prev,
                  pressureModel: {
                    ...prev.pressureModel,
                    frontWeightDistributionPct: Number(event.target.value),
                  },
                }))
              }
            />
          </label>
        ) : null}
        <label className="field">
          <span>Surface type</span>
          <select
            value={state.pressureModel.surfaceType}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  surfaceType: event.target.value as "smooth" | "mixed" | "rough",
                },
              }))
            }
          >
            <option value="smooth">Smooth</option>
            <option value="mixed">Mixed</option>
            <option value="rough">Rough</option>
          </select>
        </label>
        <label className="field">
          <span>Tire setup</span>
          <select
            value={state.pressureModel.tireSetup}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  tireSetup: event.target.value as "tubeless" | "tube",
                },
              }))
            }
          >
            <option value="tubeless">Tubeless</option>
            <option value="tube">Tube</option>
          </select>
        </label>
        <label className="field">
          <span>Riding priority</span>
          <select
            value={state.pressureModel.ridingPriority}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  ridingPriority: event.target.value as "speed" | "balanced" | "comfort",
                },
              }))
            }
          >
            <option value="speed">Speed</option>
            <option value="balanced">Balanced</option>
            <option value="comfort">Comfort</option>
          </select>
        </label>
      </div>
    </section>
  );
}
