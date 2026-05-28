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
  const [usePsiOverride, setUsePsiOverride] = useState(false);
  const [frontPsiOverrides, setFrontPsiOverrides] = useState<Record<number, number>>({});
  const [rearPsiOverrides, setRearPsiOverrides] = useState<Record<number, number>>({});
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
      const frontPsiMid = (pressure.frontPsiMin + pressure.frontPsiMax) / 2;
      const rearPsiMid = (pressure.rearPsiMin + pressure.rearPsiMax) / 2;
      const frontPsi = usePsiOverride ? (frontPsiOverrides[tire.id] ?? frontPsiMid) : frontPsiMid;
      const rearPsi = usePsiOverride ? (rearPsiOverrides[tire.id] ?? rearPsiMid) : rearPsiMid;
      const patchPressure = {
        frontPsiMin: frontPsi,
        frontPsiMax: frontPsi,
        rearPsiMin: rearPsi,
        rearPsiMax: rearPsi,
      };
      const patch = estimateContactPatch(state.pressureModel, c.outerDiameterMm, c.widthMm, patchPressure);
      return {
        tire,
        computed: c,
        section,
        pressure,
        patchPressure,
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
              <>
                <svg className="viz small-viz" viewBox="0 0 520 300" aria-label="Tire cross section overlay">
                  {activeRows.length === 0 ? (
                    <text x="160" y="150">No active tires selected</text>
                  ) : (
                    <>
                      {(() => {
                        const maxSectionDiameterMm = Math.max(
                          ...activeRows.map((row) => row.section.sectionDiameterMm),
                          1,
                        );
                        // Approximate screen scale (not true physical size on all displays).
                        const targetMmToPx = 1.6;
                        const fitMmToPx = 240 / maxSectionDiameterMm;
                        const mmToPx = Math.min(targetMmToPx, fitMmToPx);
                        const maxRadiusPx =
                          Math.max(...activeRows.map((row) => row.section.sectionDiameterMm / 2), 1) * mmToPx;
                        const scaleY = 150 + maxRadiusPx + 10 * mmToPx;
                        const scaleStartX = 260 - maxRadiusPx;
                        const scaleEndX = 260 + maxRadiusPx;
                        const scaleLenCm = Math.max(1, Math.floor((scaleEndX - scaleStartX) / (10 * mmToPx)));
                        return activeRows.map((row) => {
                          const radius = (row.section.sectionDiameterMm / 2) * mmToPx;
                          return (
                            <circle
                              key={`section-${row.tire.id}`}
                              cx={260}
                              cy={150}
                              r={radius}
                              fill={row.tire.color}
                              fillOpacity={0.14}
                              stroke={row.tire.color}
                              strokeWidth={2}
                            />
                          );
                        }).concat(
                          <g key="cross-scale">
                            <line x1={scaleStartX} y1={scaleY} x2={scaleEndX} y2={scaleY} stroke="#334155" strokeWidth={1.5} />
                            {Array.from({ length: scaleLenCm + 1 }, (_, i) => {
                              const x = scaleStartX + i * 10 * mmToPx;
                              return (
                                <g key={`cross-scale-${i}`}>
                                  <line x1={x} y1={scaleY - 4} x2={x} y2={scaleY + 4} stroke="#334155" strokeWidth={1} />
                                  {i % 2 === 0 ? (
                                    <text x={x - 5} y={scaleY + 16} fontSize="10" fill="#334155">
                                      {i}
                                    </text>
                                  ) : null}
                                </g>
                              );
                            })}
                            <text x={scaleEndX + 8} y={scaleY + 4} fontSize="10" fill="#334155">
                              cm
                            </text>
                          </g>,
                        );
                      })()}
                    </>
                  )}
                </svg>
                <p style={{ margin: "0.35rem 0 0", fontSize: "0.82rem", color: "#475569" }}>
                  Display scale is approximate for a typical screen; exact real-world on-screen millimeter size
                  varies with monitor DPI and browser zoom.
                </p>
              </>
            ) : null}
          </div>
          <div className="viz-panel">
            <h4>Contact Patch</h4>
            {showContactPatch ? (
              <>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={usePsiOverride}
                    onChange={(event) => setUsePsiOverride(event.target.checked)}
                  />
                  Override contact patch PSI (per tire)
                </label>
                {activeRows.length > 0 ? (
                  <div className="inline-grid" style={{ marginBottom: "0.4rem" }}>
                    {activeRows.map((row) => {
                      const frontPsiMid = (row.pressure.frontPsiMin + row.pressure.frontPsiMax) / 2;
                      return (
                        <label className="field" key={`front-psi-${row.tire.id}`}>
                          <span>{row.tire.label} front PSI</span>
                          <input
                            type="number"
                            step={0.1}
                            disabled={!usePsiOverride}
                            value={frontPsiOverrides[row.tire.id] ?? round1(frontPsiMid)}
                            onChange={(event) =>
                              setFrontPsiOverrides((prev) => ({
                                ...prev,
                                [row.tire.id]: Number(event.target.value),
                              }))
                            }
                          />
                        </label>
                      );
                    })}
                  </div>
                ) : null}
                <svg className="viz small-viz" viewBox="0 0 520 300" aria-label="Contact patch overlay">
                  <line x1={30} y1={110} x2={490} y2={110} stroke="#334155" strokeWidth={1.5} />
                  <line x1={30} y1={230} x2={490} y2={230} stroke="#334155" strokeWidth={1.5} />
                  <text x={30} y={102}>Front</text>
                  <text x={30} y={222}>Rear</text>
                  {activeRows.length === 0 ? (
                    <text x="150" y="140">No active tires selected</text>
                  ) : (
                    <>
                      {(() => {
                        const maxSectionDiameterMm = Math.max(
                          ...activeRows.map((row) => row.section.sectionDiameterMm),
                          1,
                        );
                        const maxPatchDimMm = Math.max(
                          ...activeRows.flatMap((row) => [
                            row.patch.frontLengthCm * 10,
                            row.patch.frontWidthCm * 10,
                            row.patch.rearLengthCm * 10,
                            row.patch.rearWidthCm * 10,
                          ]),
                          0.1,
                        );
                        const targetMmToPx = 1.6;
                        const fitCrossSectionMmToPx = 240 / maxSectionDiameterMm;
                        const fitPatchMmToPx = 220 / maxPatchDimMm;
                        // Match cross-section basis, then clamp to contact patch panel bounds.
                        const mmToPx = Math.min(targetMmToPx, fitCrossSectionMmToPx, fitPatchMmToPx);
                        const laneData = [
                          {
                            key: "front",
                            y: 110,
                            widestMm: Math.max(...activeRows.map((row) => row.patch.frontWidthCm * 10), 1),
                            longestMm: Math.max(...activeRows.map((row) => row.patch.frontLengthCm * 10), 1),
                          },
                          {
                            key: "rear",
                            y: 230,
                            widestMm: Math.max(...activeRows.map((row) => row.patch.rearWidthCm * 10), 1),
                            longestMm: Math.max(...activeRows.map((row) => row.patch.rearLengthCm * 10), 1),
                          },
                        ];
                        return activeRows.map((row) => (
                          <g key={`patch-${row.tire.id}`}>
                            <ellipse
                              cx={260}
                              cy={110}
                              rx={((row.patch.frontLengthCm * 10) * mmToPx) / 2}
                              ry={((row.patch.frontWidthCm * 10) * mmToPx) / 2}
                              fill={row.tire.color}
                              fillOpacity={0.18}
                              stroke={row.tire.color}
                              strokeWidth={2}
                            />
                            <ellipse
                              cx={260}
                              cy={230}
                              rx={((row.patch.rearLengthCm * 10) * mmToPx) / 2}
                              ry={((row.patch.rearWidthCm * 10) * mmToPx) / 2}
                              fill={row.tire.color}
                              fillOpacity={0.18}
                              stroke={row.tire.color}
                              strokeWidth={2}
                            />
                          </g>
                        )).concat(
                          laneData.map((lane) => {
                            const widestPx = lane.widestMm * mmToPx;
                            const longestPx = lane.longestMm * mmToPx;
                            const hScaleY = lane.y + widestPx / 2 + 10 * mmToPx;
                            const hStartX = 260 - longestPx / 2;
                            const hEndX = 260 + longestPx / 2;
                            const hLenCm = Math.max(1, Math.floor((hEndX - hStartX) / (10 * mmToPx)));
                            const vScaleX = 260 + longestPx / 2 + 10 * mmToPx;
                            const vStartY = lane.y - widestPx / 2;
                            const vEndY = lane.y + widestPx / 2;
                            const vLenCm = Math.max(1, Math.floor((vEndY - vStartY) / (10 * mmToPx)));
                            return (
                              <g key={`patch-scale-${lane.key}`}>
                                <line x1={hStartX} y1={hScaleY} x2={hEndX} y2={hScaleY} stroke="#334155" strokeWidth={1.2} />
                                {Array.from({ length: hLenCm + 1 }, (_, i) => {
                                  const x = hStartX + i * 10 * mmToPx;
                                  return (
                                    <line
                                      key={`patch-h-${lane.key}-${i}`}
                                      x1={x}
                                      y1={hScaleY - 3}
                                      x2={x}
                                      y2={hScaleY + 3}
                                      stroke="#334155"
                                      strokeWidth={1}
                                    />
                                  );
                                })}
                                <text x={hEndX + 6} y={hScaleY + 4} fontSize="10" fill="#334155">cm</text>

                                <line x1={vScaleX} y1={vStartY} x2={vScaleX} y2={vEndY} stroke="#334155" strokeWidth={1.2} />
                                {Array.from({ length: vLenCm + 1 }, (_, i) => {
                                  const y = vStartY + i * 10 * mmToPx;
                                  return (
                                    <line
                                      key={`patch-v-${lane.key}-${i}`}
                                      x1={vScaleX - 3}
                                      y1={y}
                                      x2={vScaleX + 3}
                                      y2={y}
                                      stroke="#334155"
                                      strokeWidth={1}
                                    />
                                  );
                                })}
                                <text x={vScaleX + 6} y={vEndY + 10} fontSize="10" fill="#334155">cm</text>
                              </g>
                            );
                          }),
                        );
                      })()}
                    </>
                  )}
                </svg>
                {activeRows.length > 0 ? (
                  <div className="inline-grid" style={{ marginTop: "0.4rem" }}>
                    {activeRows.map((row) => {
                      const rearPsiMid = (row.pressure.rearPsiMin + row.pressure.rearPsiMax) / 2;
                      return (
                        <label className="field" key={`rear-psi-${row.tire.id}`}>
                          <span>{row.tire.label} rear PSI</span>
                          <input
                            type="number"
                            step={0.1}
                            disabled={!usePsiOverride}
                            value={rearPsiOverrides[row.tire.id] ?? round1(rearPsiMid)}
                            onChange={(event) =>
                              setRearPsiOverrides((prev) => ({
                                ...prev,
                                [row.tire.id]: Number(event.target.value),
                              }))
                            }
                          />
                        </label>
                      );
                    })}
                  </div>
                ) : null}
              </>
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
          const frontPsiMid = (pressure.frontPsiMin + pressure.frontPsiMax) / 2;
          const rearPsiMid = (pressure.rearPsiMin + pressure.rearPsiMax) / 2;
          const frontPsi = usePsiOverride ? (frontPsiOverrides[tire.id] ?? frontPsiMid) : frontPsiMid;
          const rearPsi = usePsiOverride ? (rearPsiOverrides[tire.id] ?? rearPsiMid) : rearPsiMid;
          const patchPressure = {
            frontPsiMin: frontPsi,
            frontPsiMax: frontPsi,
            rearPsiMin: rearPsi,
            rearPsiMax: rearPsi,
          };
          const patch = estimateContactPatch(state.pressureModel, c.outerDiameterMm, c.widthMm, patchPressure);
          const baselineSection = computeTireSectionMetrics(baseline.outerDiameterMm, baseline.bsdMm);
          const baselineVolume = computeTireVolumeMetrics(baseline.outerDiameterMm, baseline.bsdMm);
          const baselinePressureRaw = estimatePressureRangePsi(state.pressureModel, baseline.widthMm);
          const baselinePressure = formatRoundedPressureRange(state.pressureModel, baselinePressureRaw);
          const baselineFrontMid = (baselinePressure.frontPsiMin + baselinePressure.frontPsiMax) / 2;
          const baselineRearMid = (baselinePressure.rearPsiMin + baselinePressure.rearPsiMax) / 2;
          const baselineFrontPsi = usePsiOverride
            ? (frontPsiOverrides[baseline.slotId] ?? baselineFrontMid)
            : baselineFrontMid;
          const baselineRearPsi = usePsiOverride
            ? (rearPsiOverrides[baseline.slotId] ?? baselineRearMid)
            : baselineRearMid;
          const baselinePatchPressure = {
            frontPsiMin: baselineFrontPsi,
            frontPsiMax: baselineFrontPsi,
            rearPsiMin: baselineRearPsi,
            rearPsiMax: baselineRearPsi,
          };
          const baselinePatch = estimateContactPatch(
            state.pressureModel,
            baseline.outerDiameterMm,
            baseline.widthMm,
            baselinePatchPressure,
          );
          const resultLines = [
            `Outer diameter: ${round1(c.outerDiameterMm)} mm`,
            `BB height: ${round1(calculatedBbHeight)} mm (${delta >= 0 ? "+" : "-"}${round1(Math.abs(delta))} mm vs baseline)`,
            `Estimated pressure range: Front ${round1(pressure.frontPsiMin)}-${round1(pressure.frontPsiMax)} psi, Rear ${round1(pressure.rearPsiMin)}-${round1(pressure.rearPsiMax)} psi`,
            c.isUsable
              ? `Tire profile: ${rimFit.message} (recommended width ${round1(rimFit.recommendedMinWidthMm)}-${round1(
                  rimFit.recommendedMaxWidthMm,
                )} mm for ${round1(tire.rimInternalMm)} mm internal rim)`
              : "Tire profile: unavailable",
            "__SECTION__ Additional",
            `Cross-section area: ${round1(section.sectionAreaMm2)} mm² (${round1(section.sectionAreaCm2)} cm², ${formatBaselineDelta(section.sectionAreaCm2, baselineSection.sectionAreaCm2)})`,
            `Estimated contact patch: Front ${round1(patch.frontAreaCm2)} cm² (${round1(patch.frontLengthCm)}x${round1(patch.frontWidthCm)} cm @ ${round1(frontPsi)} psi, ${formatBaselineDelta(patch.frontAreaCm2, baselinePatch.frontAreaCm2)}), Rear ${round1(patch.rearAreaCm2)} cm² (${round1(patch.rearLengthCm)}x${round1(patch.rearWidthCm)} cm @ ${round1(rearPsi)} psi, ${formatBaselineDelta(patch.rearAreaCm2, baselinePatch.rearAreaCm2)})`,
            `Estimated air volume: ${round1(volume.volumeCm3)} cm³ (${formatBaselineDelta(volume.volumeCm3, baselineVolume.volumeCm3)})`,
            `Estimated tire drop: Front ${round1(patch.frontDropMm)} mm, Rear ${round1(patch.rearDropMm)} mm`,
          ];
          return (
            <ResultsPanel
              key={tire.id}
              title={`${tire.label} results - BSD: ${round1(c.bsdMm)}, Width: ${round1(tire.widthValue)}${tire.widthUnit}`}
              lines={resultLines}
              color={tire.color}
            />
          );
        })}
      </div>
    </section>
  );
}
