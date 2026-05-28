import { useState } from "react";
import {
  assessRimFit,
  formatBaselineDelta,
  formatRoundedPressureRange,
  computeTireDimensions,
  computeTireSectionMetrics,
  computeTireVolumeMetrics,
  estimateContactPatch,
  estimatePressureRangePsi,
} from "../../lib/geometry/tireDimensions";
import { calculateBbDeltaMm } from "../../lib/geometry/bbGeometry";
import { round1 } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";
import ResultsPanel from "../shared/ResultsPanel";
import TireDonutChart from "../viz/TireDonutChart";

export default function TireSizeTab() {
  const { state, wheelData } = useMeasurements();
  const [showCrossSection, setShowCrossSection] = useState(true);
  const [showContactPatch, setShowContactPatch] = useState(true);
  const computed = state.tires.map((slot) => computeTireDimensions(slot, wheelData.wheelSizes));
  const baseline = computed[0].isUsable ? computed[0] : computed.find((entry) => entry.isUsable) ?? computed[0];
  const visibleRings = state.tires
    .map((slot, index) => ({ slot, calc: computed[index] }))
    .filter((entry) => entry.slot.isActive && entry.calc.isUsable);
  const activeRows = state.tires
    .map((tire, index) => {
      const c = computed[index];
      if (!tire.isActive || !c.isUsable) return null;
      const section = computeTireSectionMetrics(c.outerDiameterMm, c.bsdMm);
      const pressureRaw = estimatePressureRangePsi(state.pressureModel, c.widthMm);
      const pressure = formatRoundedPressureRange(state.pressureModel, pressureRaw);
      const patch = estimateContactPatch(state.pressureModel, c.outerDiameterMm, c.widthMm, pressure);
      return {
        tire,
        computed: c,
        section,
        patch,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return (
    <section className="tab-content stacked">
      <div className="right-pane">
        <TireDonutChart
          rings={visibleRings.map((entry) => ({
            color: entry.slot.color,
            label: entry.slot.label,
            bsdMm: entry.calc.bsdMm,
            odMm: entry.calc.outerDiameterMm,
          }))}
        />
        <div className="viz-toggle-row">
          <button type="button" className="tab-button" onClick={() => setShowCrossSection((v) => !v)}>
            {showCrossSection ? "Hide" : "Show"} Tire Cross Section
          </button>
          <button type="button" className="tab-button" onClick={() => setShowContactPatch((v) => !v)}>
            {showContactPatch ? "Hide" : "Show"} Contact Patch
          </button>
        </div>
        <div className="viz-grid">
          <div className="viz-panel">
            <h4>Tire Cross Section</h4>
            {showCrossSection ? (
              <svg className="viz small-viz" viewBox="0 0 420 220" aria-label="Tire cross section overlay">
                {activeRows.length === 0 ? (
                  <text x="110" y="110">No active tires selected</text>
                ) : (
                  <>
                    {(() => {
                      const maxDiameter = Math.max(
                        ...activeRows.map((row) => row.section.sectionDiameterMm),
                        1,
                      );
                      const scale = 160 / maxDiameter;
                      return activeRows.map((row) => {
                        const radius = (row.section.sectionDiameterMm / 2) * scale;
                        return (
                          <circle
                            key={`section-${row.tire.id}`}
                            cx={210}
                            cy={110}
                            r={radius}
                            fill={row.tire.color}
                            fillOpacity={0.14}
                            stroke={row.tire.color}
                            strokeWidth={2}
                          />
                        );
                      });
                    })()}
                  </>
                )}
              </svg>
            ) : null}
          </div>
          <div className="viz-panel">
            <h4>Contact Patch</h4>
            {showContactPatch ? (
              <svg className="viz small-viz" viewBox="0 0 420 220" aria-label="Contact patch overlay">
                <line x1={20} y1={90} x2={400} y2={90} stroke="#334155" strokeWidth={1.5} />
                <line x1={20} y1={170} x2={400} y2={170} stroke="#334155" strokeWidth={1.5} />
                <text x={22} y={84}>Front</text>
                <text x={22} y={164}>Rear</text>
                {activeRows.length === 0 ? (
                  <text x="120" y="100">No active tires selected</text>
                ) : (
                  <>
                    {(() => {
                      const maxDim = Math.max(
                        ...activeRows.flatMap((row) => [
                          row.patch.frontLengthCm,
                          row.patch.frontWidthCm,
                          row.patch.rearLengthCm,
                          row.patch.rearWidthCm,
                        ]),
                        0.1,
                      );
                      const scale = 200 / maxDim;
                      return activeRows.map((row) => (
                        <g key={`patch-${row.tire.id}`}>
                          <ellipse
                            cx={210}
                            cy={90}
                            rx={(row.patch.frontLengthCm * scale) / 2}
                            ry={(row.patch.frontWidthCm * scale) / 2}
                            fill={row.tire.color}
                            fillOpacity={0.18}
                            stroke={row.tire.color}
                            strokeWidth={2}
                          />
                          <ellipse
                            cx={210}
                            cy={170}
                            rx={(row.patch.rearLengthCm * scale) / 2}
                            ry={(row.patch.rearWidthCm * scale) / 2}
                            fill={row.tire.color}
                            fillOpacity={0.18}
                            stroke={row.tire.color}
                            strokeWidth={2}
                          />
                        </g>
                      ));
                    })()}
                  </>
                )}
              </svg>
            ) : null}
          </div>
        </div>
      </div>
      <div className="left-pane">
        {state.tires.map((tire, index) => {
          if (!tire.isActive) return null;
          const c = computed[index];
          const delta = c.isUsable ? calculateBbDeltaMm(baseline.outerDiameterMm, c.outerDiameterMm) : 0;
          const calculatedBbHeight = c.radiusMm - state.bike.bbDropPublishedMm;
          const rimFit = assessRimFit(c.widthMm, tire.rimInternalMm);
          const section = computeTireSectionMetrics(c.outerDiameterMm, c.bsdMm);
          const volume = computeTireVolumeMetrics(c.outerDiameterMm, c.bsdMm);
          const pressureRaw = estimatePressureRangePsi(state.pressureModel, c.widthMm);
          const pressure = formatRoundedPressureRange(state.pressureModel, pressureRaw);
          const patch = estimateContactPatch(state.pressureModel, c.outerDiameterMm, c.widthMm, pressure);
          const baselineSection = computeTireSectionMetrics(baseline.outerDiameterMm, baseline.bsdMm);
          const baselineVolume = computeTireVolumeMetrics(baseline.outerDiameterMm, baseline.bsdMm);
          const baselinePressureRaw = estimatePressureRangePsi(state.pressureModel, baseline.widthMm);
          const baselinePressure = formatRoundedPressureRange(state.pressureModel, baselinePressureRaw);
          const baselinePatch = estimateContactPatch(
            state.pressureModel,
            baseline.outerDiameterMm,
            baseline.widthMm,
            baselinePressure,
          );
          const resultLines = [
            c.isUsable
              ? delta >= 0
              ? `Raises your BB by ${round1(delta)} mm to ${round1(calculatedBbHeight)} mm (new calculated BB height)`
              : `Lowers your BB by ${round1(Math.abs(delta))} mm to ${round1(calculatedBbHeight)} mm (new calculated BB height)`
              : "No wheel selected or tire inactive",
            `Outer diameter: ${round1(c.outerDiameterMm)} mm`,
            `BSD: ${round1(c.bsdMm)} mm, Width: ${round1(c.widthMm)} mm`,
            `Cross-section area: ${round1(section.sectionAreaMm2)} mm² (${round1(section.sectionAreaCm2)} cm², ${formatBaselineDelta(section.sectionAreaCm2, baselineSection.sectionAreaCm2)})`,
            `Estimated air volume: ${round1(volume.volumeCm3)} cm³ (${formatBaselineDelta(volume.volumeCm3, baselineVolume.volumeCm3)})`,
            `Estimated pressure range: Front ${round1(pressure.frontPsiMin)}-${round1(pressure.frontPsiMax)} psi, Rear ${round1(pressure.rearPsiMin)}-${round1(pressure.rearPsiMax)} psi`,
            `Estimated contact patch: Front ${round1(patch.frontAreaCm2)} cm² (${round1(patch.frontLengthCm)}x${round1(patch.frontWidthCm)} cm, ${formatBaselineDelta(patch.frontAreaCm2, baselinePatch.frontAreaCm2)}), Rear ${round1(patch.rearAreaCm2)} cm² (${round1(patch.rearLengthCm)}x${round1(patch.rearWidthCm)} cm, ${formatBaselineDelta(patch.rearAreaCm2, baselinePatch.rearAreaCm2)})`,
            `Estimated tire drop: Front ${round1(patch.frontDropMm)} mm, Rear ${round1(patch.rearDropMm)} mm`,
            c.isUsable
              ? `${rimFit.message} (recommended width ${round1(rimFit.recommendedMinWidthMm)}-${round1(
                  rimFit.recommendedMaxWidthMm,
                )} mm for ${round1(tire.rimInternalMm)} mm internal rim)`
              : "Rim fit check unavailable",
          ];
          return (
            <ResultsPanel key={tire.id} title={`${tire.label} results`} lines={resultLines} color={tire.color} />
          );
        })}
      </div>
    </section>
  );
}
