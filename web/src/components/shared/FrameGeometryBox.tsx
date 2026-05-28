import { useMemo } from "react";
import { computeTireDimensions } from "../../lib/geometry/tireDimensions";
import { useMeasurements } from "../../state/measurementsStore";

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
      <h3>Pressure model inputs</h3>
      <div className="inline-grid">
        <label className="field">
          <span>Rider weight (kg)</span>
          <input
            type="number"
            value={state.pressureModel.riderWeightKg}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: { ...prev.pressureModel, riderWeightKg: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="field">
          <span>Bike + gear weight (kg)</span>
          <input
            type="number"
            value={state.pressureModel.bikeAndGearWeightKg}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: { ...prev.pressureModel, bikeAndGearWeightKg: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="field">
          <span>Front weight distribution (%)</span>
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
