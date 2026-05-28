import { calculateTrailMm } from "../../lib/geometry/trail";
import { computeTireDimensions } from "../../lib/geometry/tireDimensions";
import { recommendStemDeltaMm } from "../../lib/geometry/stemRecommendation";
import { formatSignedMm, round1 } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";
import ResultsPanel from "../shared/ResultsPanel";
import TrailDiagram from "../viz/TrailDiagram";

export default function TrailTab() {
  const { state, wheelData } = useMeasurements();
  const computed = state.tires.map((slot) => computeTireDimensions(slot, wheelData.wheelSizes));
  const trailValues = computed.map((item) =>
    item.isUsable ? calculateTrailMm(item.outerDiameterMm, state.bike.htaDeg, state.bike.forkOffsetMm) : 0,
  );
  const baselineTrail = trailValues[0] || trailValues.find((value) => value > 0) || 0;

  return (
    <section className="tab-content">
      <div className="left-pane">
        <h3>Trail output by active tire</h3>
        {state.tires.map((tire, index) => {
          if (!tire.isActive || !computed[index].isUsable) return null;
          const delta = trailValues[index] - baselineTrail;
          const stem = recommendStemDeltaMm(delta);
          return (
            <ResultsPanel
              key={tire.id}
              title={`${tire.label} trail`}
              lines={[
                `Trail: ${round1(trailValues[index])} mm`,
                `Delta vs Tire A: ${formatSignedMm(delta)}`,
                `Stem placeholder: ${formatSignedMm(stem)}`,
              ]}
            />
          );
        })}
      </div>
      <div className="right-pane">
        <TrailDiagram
          htaDeg={state.bike.htaDeg}
          forkOffsetMm={state.bike.forkOffsetMm}
          values={state.tires
            .map((slot, index) => ({ slot, index }))
            .filter((entry) => entry.slot.isActive && computed[entry.index].isUsable)
            .map((entry) => ({
              color: entry.slot.color,
              label: entry.slot.label,
              trailMm: trailValues[entry.index],
              radiusMm: computed[entry.index].radiusMm,
            }))}
        />
      </div>
    </section>
  );
}
