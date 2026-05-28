import { useMeasurements } from "../../state/measurementsStore";

type Props = {
  visualStyle: "primary" | "square";
  setVisualStyle: (style: "primary" | "square") => void;
  showInDevelopmentCalculators: boolean;
  setShowInDevelopmentCalculators: (show: boolean) => void;
};

export default function DisclaimerTab({
  visualStyle,
  setVisualStyle,
  showInDevelopmentCalculators,
  setShowInDevelopmentCalculators,
}: Props) {
  const { state, setState } = useMeasurements();
  return (
    <section className="tab-content">
      <div className="left-pane">
        <h3>Settings / Disclaimer</h3>
        <label className="field">
          <span>Visual style</span>
          <select value={visualStyle} onChange={(event) => setVisualStyle(event.target.value as "primary" | "square")}>
            <option value="square">Square</option>
            <option value="primary">Primary</option>
          </select>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showInDevelopmentCalculators}
            onChange={(event) => setShowInDevelopmentCalculators(event.target.checked)}
          />
          Show in-development calculators
        </label>
        <p className="settings-hint">
          When off, Rollover, Clearance, and Pedal tabs are hidden from the tab bar (still WIP when shown).
        </p>
        <p>
          All recommendations and calculations in this tool are estimates and are provided for planning
          only.
        </p>
        <ul>
          <li>Real tire dimensions vary by casing, pressure, rim width, and manufacturing variance.</li>
          <li>
            Contact patch area uses `Area ≈ Load / Pressure`; patch length is solved from wheel-radius and
            deflection chord geometry, then width is derived from area (not a full finite-element tire model).
          </li>
          <li>I am still figuring out the contact patch model, so treat those numbers as rough estimates.</li>
          <li>Nothing in this tool currently accounts for tire tread pattern.</li>
          <li>Pressure outputs are starting-point estimates, not absolute targets.</li>
          <li>PSI display rounds by default to 0.5 below 30 psi and to whole psi at 30+ psi.</li>
          <li>Patch shape and pressure outcomes vary with carcass stiffness, tread, terrain, and temperature.</li>
          <li>Clearance and pedal-strike behavior can change with suspension flex and riding posture.</li>
          <li>Handling compensation suggestions are not fit advice and may not suit every rider.</li>
          <li>Validate all changes physically and test safely in real conditions before aggressive riding.</li>
        </ul>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={state.pressureModel.highPrecisionPsi}
            onChange={(event) =>
              setState((prev) => ({
                ...prev,
                pressureModel: {
                  ...prev.pressureModel,
                  highPrecisionPsi: event.target.checked,
                },
              }))
            }
          />
          Use 0.1 psi precision for all pressure displays
        </label>
      </div>
      <div className="right-pane">
        <h3>Pedal solver behavior</h3>
        <p>
          In the pedal tab, check the values you want to drive and keep the others constrained. Example:
          constrain lean angle at 20 deg and clearance at 10 mm, then drive crank length to find a target.
        </p>
      </div>
    </section>
  );
}
