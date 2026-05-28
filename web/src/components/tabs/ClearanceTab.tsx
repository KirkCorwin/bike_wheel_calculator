import { calculateFrontClearance, calculateRearClearance, classifyClearance } from "../../lib/geometry/clearance";
import { computeTireDimensions } from "../../lib/geometry/tireDimensions";
import { formatSignedMm, round1 } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";
import ResultsPanel from "../shared/ResultsPanel";
import ClearanceSideView from "../viz/ClearanceSideView";

export default function ClearanceTab() {
  const { state, setState, wheelData } = useMeasurements();
  const baseline = computeTireDimensions(state.tires[0], wheelData.wheelSizes);
  const activeProfiles = state.tires
    .map((tire) => ({ tire, dims: computeTireDimensions(tire, wheelData.wheelSizes) }))
    .filter((entry) => entry.tire.isActive && entry.dims.isUsable)
    .map((entry) => ({
      label: entry.tire.label,
      color: entry.tire.color,
      radiusMm: entry.dims.radiusMm,
      widthMm: entry.dims.widthMm,
    }));
  const rear = calculateRearClearance(state.clearanceRear, baseline.widthMm);
  const front = calculateFrontClearance(state.clearanceFront, baseline.widthMm);
  const rearStatus = classifyClearance(rear);
  const frontStatus = classifyClearance(front);
  const rearCenterStaySpacingMm = baseline.widthMm + state.clearanceRear.currentCenterClearancePerSideMm * 2;

  return (
    <section className="tab-content">
      <div className="left-pane">
        <h3>Rear clearance calculator</h3>
        <p style={{ background: "#fef3c7", border: "1px solid #f59e0b", padding: "0.5rem 0.7rem", fontWeight: 700 }}>
          UNDER CONSTRUCTION
        </p>
        <p>
          12mm vertical clearance recommended, down to 6 is possible, less than 4 is risky. min 6mm
          horizontal per side recommended. less than 4 is risky and likely to rub under some conditions.
        </p>
        {[
          ["Distance to BB / bridge segment", "bbBridgeSegmentDistanceMm"],
          ["Current distance to nearest limiter", "currentNearestLimiterDistanceMm"],
          ["Chain / seat stay connect point width (more limiting)", "limitingConnectPointWidthMm"],
          ["Current clearance at center of tire (per side)", "currentCenterClearancePerSideMm"],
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
            `Current vertical distance to BB / bridge segment: ${formatSignedMm(rear.verticalCurrentMm)}`,
            `Current vertical distance to nearest limiter: ${formatSignedMm(state.clearanceRear.currentNearestLimiterDistanceMm)}`,
            `Horizontal clearance (per side): ${formatSignedMm(rear.horizontalPerSideMm)}`,
            `Chain / seat stay connect point width (limiting): ${round1(rear.topWidthMm)} mm`,
            `Stay spacing at tire center (tire width + 2x center clearance): ${round1(rearCenterStaySpacingMm)} mm`,
            `Derived segment measurement point (tire radius + BB/bridge distance): ${round1(baseline.widthMm / 2 + state.clearanceRear.bbBridgeSegmentDistanceMm)} mm`,
            `Fit check: ${rearStatus.message}`,
          ]}
        />
        <h3>Front clearance calculator</h3>
        <p>
          12mm vertical clearance recommended, down to 6 is possible, less than 4 is risky. min 6mm
          horizontal per side recommended. less than 4 is risky and likely to rub under some conditions.
        </p>
        {[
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
            `Current vertical distance guideline reference: ${formatSignedMm(front.verticalCurrentMm)}`,
            `Horizontal clearance (per side): ${formatSignedMm(front.horizontalPerSideMm)}`,
            `Stay/crown width at connect point: ${round1(front.topWidthMm)} mm`,
            `Fit check: ${frontStatus.message}`,
          ]}
        />
      </div>
      <div className="right-pane">
        <h3>Rear visual</h3>
        <ClearanceSideView
          baselineRadiusMm={baseline.radiusMm}
          tireProfiles={activeProfiles}
          topWidthMm={rear.topWidthMm}
          lowerWidthMm={rearCenterStaySpacingMm}
          topSegmentDistanceMm={Math.max(state.clearanceRear.bbBridgeSegmentDistanceMm, 0)}
          nearestLimiterDistanceMm={Math.max(state.clearanceRear.currentNearestLimiterDistanceMm, 0)}
          showNearestLimiterBar
          topSegmentLabel="BB / bridge segment"
        />
        <h3>Front visual</h3>
        <ClearanceSideView
          baselineRadiusMm={baseline.radiusMm}
          tireProfiles={activeProfiles}
          topWidthMm={Math.min(
            state.clearanceFront.forkCrownSpacingMm,
            state.clearanceFront.spacing10MmBelowCrownMm,
            state.clearanceFront.spacing30MmBelowCrownMm,
          )}
          lowerWidthMm={baseline.widthMm}
          topSegmentDistanceMm={Math.max(front.verticalCurrentMm, 0)}
          nearestLimiterDistanceMm={0}
          showNearestLimiterBar={false}
          topSegmentLabel="Fork crown segment"
        />
      </div>
    </section>
  );
}
