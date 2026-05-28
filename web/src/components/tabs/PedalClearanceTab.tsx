import { calculatePedalClearance } from "../../lib/geometry/pedalClearance";
import { useMeasurements } from "../../state/measurementsStore";

export default function PedalClearanceTab() {
  const { state, setState, wheelData } = useMeasurements();
  const results = calculatePedalClearance(state, wheelData.wheelSizes);

  return (
    <section className="tab-content">
      <div className="left-pane">
        <h3>Pedal clearance inputs</h3>
        <p style={{ background: "#fef3c7", border: "1px solid #f59e0b", padding: "0.5rem 0.7rem", fontWeight: 700 }}>
          UNDER CONSTRUCTION
        </p>
        {[
          ["Crank length", "crankLengthMm", "mm"],
          ["Crank q-factor", "crankQFactorMm", "mm"],
          ["Pedal spindle length", "pedalSpindleLengthMm", "mm"],
          ["Pedal thickness", "pedalThicknessMm", "mm"],
          ["Lean angle constraint", "leanAngleConstraintDeg", "deg"],
          ["Clearance constraint", "clearanceConstraintMm", "mm"],
          ["Crank length constraint", "crankLengthConstraintMm", "mm"],
        ].map(([label, key, unit]) => (
          <label className="field" key={key}>
            <span>
              {label} ({unit})
            </span>
            <input
              type="number"
              value={state.pedal[key as keyof typeof state.pedal] as number}
              onChange={(event) =>
                setState((prev) => ({
                  ...prev,
                  pedal: { ...prev.pedal, [key]: Number(event.target.value) },
                }))
              }
            />
          </label>
        ))}
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={state.pedal.driveLeanAngle}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pedal: { ...prev.pedal, driveLeanAngle: event.target.checked },
              }))
            }
          />
          Drive lean angle
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={state.pedal.driveClearance}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pedal: { ...prev.pedal, driveClearance: event.target.checked },
              }))
            }
          />
          Drive clearance
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={state.pedal.driveCrankLength}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pedal: { ...prev.pedal, driveCrankLength: event.target.checked },
              }))
            }
          />
          Drive crank length
        </label>
        <p>
          Select what should be solved (driven) vs constrained. Example: constrain lean angle at 20 deg
          and clearance at 10 mm, then drive crank length.
        </p>
      </div>
      <div className="right-pane">
        {results.map((result) => (
          <div className="results-panel" key={result.tireLabel}>
            <h4>{result.tireLabel}</h4>
            <ul>
              <li>Minimum clearance: {result.minClearanceMm.toFixed(1)} mm</li>
              <li>Estimated max lean: {result.maxLeanDeg.toFixed(1)} deg</li>
              <li>Recommended crank length: {result.recommendedCrankLengthMm.toFixed(1)} mm</li>
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
