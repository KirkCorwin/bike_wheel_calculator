import { calculateFrontClearance, calculateRearClearance, classifyClearance } from "../../lib/geometry/clearance";
import { computeTireDimensions } from "../../lib/geometry/tireDimensions";
import { formatSignedMm, round1 } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";
import ResultsPanel from "../shared/ResultsPanel";
import ClearanceSideView from "../viz/ClearanceSideView";

export default function ClearanceTab() {
  const { state, setState, wheelData } = useMeasurements();
  const baseline = computeTireDimensions(state.tires[0], wheelData.wheelSizes);
  const rear = calculateRearClearance(state.clearanceRear, baseline.radiusMm, baseline.widthMm);
  const front = calculateFrontClearance(state.clearanceFront, baseline.radiusMm, baseline.widthMm);
  const rearStatus = classifyClearance(rear);
  const frontStatus = classifyClearance(front);

  return (
    <section className="tab-content">
      <div className="left-pane">
        <h3>Rear clearance calculator</h3>
        <p>
          Limiting vertical clearance is the smallest vertical gap to any possible limiter (bridge, seat
          tube, BB shell, etc.) with your baseline tire installed.
        </p>
        {[
          ["Limiting vertical clearance", "limitingVerticalClearanceMm"],
          ["Distance to measured width point", "bridgeDistanceMm"],
          ["Width between stays at that point", "stayWidthMm"],
        ].map(([label, key]) => (
          <label className="field" key={key}>
            <span>{label} (mm)</span>
            <input
              type="number"
              value={round1(state.clearanceRear[key as keyof typeof state.clearanceRear] as number)}
              onChange={(event) =>
                setState((prev) => ({
                  ...prev,
                  clearanceRear: { ...prev.clearanceRear, [key]: Number(event.target.value) },
                }))
              }
            />
          </label>
        ))}
        <ResultsPanel
          title="Rear clearance results"
          lines={[
            `Vertical clearance: ${formatSignedMm(rear.verticalMm)}`,
            `Horizontal clearance (per side): ${formatSignedMm(rear.horizontalPerSideMm)}`,
            `Fit check: ${rearStatus.message}`,
          ]}
        />
        <h3>Front clearance calculator</h3>
        {[
          ["Limiting vertical clearance", "limitingVerticalClearanceMm"],
          ["Fork blade spacing at crown", "forkCrownSpacingMm"],
          ["Fork blade spacing 10 mm below crown", "spacing10MmBelowCrownMm"],
          ["Fork blade spacing 30 mm below crown", "spacing30MmBelowCrownMm"],
        ].map(([label, key]) => (
          <label className="field" key={key}>
            <span>{label} (mm)</span>
            <input
              type="number"
              value={round1(state.clearanceFront[key as keyof typeof state.clearanceFront] as number)}
              onChange={(event) =>
                setState((prev) => ({
                  ...prev,
                  clearanceFront: { ...prev.clearanceFront, [key]: Number(event.target.value) },
                }))
              }
            />
          </label>
        ))}
        <ResultsPanel
          title="Front clearance results"
          lines={[
            `Vertical clearance: ${formatSignedMm(front.verticalMm)}`,
            `Horizontal clearance (per side): ${formatSignedMm(front.horizontalPerSideMm)}`,
            `Fit check: ${frontStatus.message}`,
          ]}
        />
      </div>
      <div className="right-pane">
        <h3>Rear visual</h3>
        <ClearanceSideView
          tireRadiusMm={baseline.radiusMm}
          verticalBars={[{ label: "Rear vertical", distanceMm: state.clearanceRear.limitingVerticalClearanceMm }]}
          stayWidthMm={state.clearanceRear.stayWidthMm}
          tireWidthMm={baseline.widthMm}
        />
        <h3>Front visual</h3>
        <ClearanceSideView
          tireRadiusMm={baseline.radiusMm}
          verticalBars={[{ label: "Front vertical", distanceMm: state.clearanceFront.limitingVerticalClearanceMm }]}
          stayWidthMm={Math.min(
            state.clearanceFront.forkCrownSpacingMm,
            state.clearanceFront.spacing10MmBelowCrownMm,
            state.clearanceFront.spacing30MmBelowCrownMm,
          )}
          tireWidthMm={baseline.widthMm}
        />
      </div>
    </section>
  );
}
