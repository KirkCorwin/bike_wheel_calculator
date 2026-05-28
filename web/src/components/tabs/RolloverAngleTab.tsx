import { computeTireDimensions } from "../../lib/geometry/tireDimensions";
import { estimatePressureRangePsi, formatRoundedPressureRange } from "../../lib/geometry/tireDimensions";
import { estimateRollover } from "../../lib/geometry/rollover";
import { round1 } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";
import RolloverDiagram from "../viz/RolloverDiagram";

export default function RolloverAngleTab() {
  const { state, setState, wheelData } = useMeasurements();
  const totalMassKg = state.pressureModel.riderWeightKg + state.pressureModel.bikeAndGearWeightKg;
  const g = 9.80665;
  const frontFraction = Math.max(0.3, Math.min(0.7, state.pressureModel.frontWeightDistributionPct / 100));
  const rearFraction = 1 - frontFraction;
  const activeRows = state.tires
    .filter((tire) => tire.isActive && tire.wheelSizeKey)
    .map((tire) => {
      const dims = computeTireDimensions(tire, wheelData.wheelSizes);
      if (!dims.isUsable) return null;
      const pressureRaw = estimatePressureRangePsi(state.pressureModel, dims.widthMm);
      const pressure = formatRoundedPressureRange(state.pressureModel, pressureRaw);
      const frontPsi = (pressure.frontPsiMin + pressure.frontPsiMax) / 2;
      const rearPsi = (pressure.rearPsiMin + pressure.rearPsiMax) / 2;
      const front = estimateRollover({
        tireRadiusMm: dims.radiusMm,
        tireWidthMm: dims.widthMm,
        obstacleHeightMm: state.rolloverModel.obstacleHeightMm,
        loadN: totalMassKg * g * frontFraction,
        pressurePsi: frontPsi,
        casingFactor: state.rolloverModel.casingFactor,
      });
      const rear = estimateRollover({
        tireRadiusMm: dims.radiusMm,
        tireWidthMm: dims.widthMm,
        obstacleHeightMm: state.rolloverModel.obstacleHeightMm,
        loadN: totalMassKg * g * rearFraction,
        pressurePsi: rearPsi,
        casingFactor: state.rolloverModel.casingFactor,
      });
      return { tire, dims, front, rear, frontPsi, rearPsi };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  return (
    <section className="tab-content">
      <div className="left-pane">
        <h3>Rollover angle</h3>
        <p style={{ background: "#fef3c7", border: "1px solid #f59e0b", padding: "0.5rem 0.7rem", fontWeight: 700 }}>
          UNDER CONSTRUCTION
        </p>
        <p>
          Uses geometric edge-approach math for rollover and reports pressure-dependent patch dimensions separately.
        </p>
        <label className="field">
          <span>Bump height (mm)</span>
          <input
            type="number"
            value={state.rolloverModel.obstacleHeightMm}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                rolloverModel: { ...prev.rolloverModel, obstacleHeightMm: Number(event.target.value) },
              }))
            }
          />
        </label>
        <label className="field">
          <span>Casing factor (1.00 to 1.12)</span>
          <input
            type="number"
            step={0.01}
            min={1}
            max={1.12}
            value={state.rolloverModel.casingFactor}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                rolloverModel: { ...prev.rolloverModel, casingFactor: Number(event.target.value) },
              }))
            }
          />
        </label>
        {activeRows.map((row) => (
          <div key={row.tire.id} className="results-panel">
            <h4>{row.tire.label}</h4>
            <ul>
              <li>Approach angle: Front {round1(row.front.approachAngleDeg)} deg, Rear {round1(row.rear.approachAngleDeg)} deg</li>
              <li>Tangent angle at bump contact: Front {round1(row.front.contactTangentAngleDeg)} deg, Rear {round1(row.rear.contactTangentAngleDeg)} deg</li>
              <li>Total rolling diameter: {round1(row.dims.outerDiameterMm)} mm</li>
              <li>Patch @ pressure: Front {round1(row.front.contactPatchAreaCm2)} cm² ({round1(row.front.contactPatchLengthCm)}x{round1(row.front.contactPatchWidthCm)} cm @ {round1(row.frontPsi)} psi)</li>
              <li>Patch @ pressure: Rear {round1(row.rear.contactPatchAreaCm2)} cm² ({round1(row.rear.contactPatchLengthCm)}x{round1(row.rear.contactPatchWidthCm)} cm @ {round1(row.rearPsi)} psi)</li>
              {!row.front.isRollable || !row.rear.isRollable ? (
                <li>Warning: obstacle height approaches/exceeds tire radius; normal rollover assumptions break down.</li>
              ) : null}
            </ul>
          </div>
        ))}
      </div>
      <div className="right-pane">
        <h3>Rollover visual</h3>
        {activeRows.length === 0 ? (
          <p>No active tires selected.</p>
        ) : (
          activeRows.map((row) => (
            <RolloverDiagram
              key={`rollover-${row.tire.id}`}
              radiusMm={row.dims.radiusMm}
              obstacleHeightMm={state.rolloverModel.obstacleHeightMm}
              approachAngleDeg={row.front.approachAngleDeg}
              tangentAngleDeg={row.front.contactTangentAngleDeg}
              outerDiameterMm={row.dims.outerDiameterMm}
              color={row.tire.color}
              label={row.tire.label}
            />
          ))
        )}
      </div>
    </section>
  );
}
