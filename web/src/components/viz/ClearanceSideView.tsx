import { CLEARANCE_VIZ, VIZ_COLORS } from "../../lib/vizSpecs";

type Props = {
  tireRadiusMm: number;
  verticalBars: { label: string; distanceMm: number }[];
  stayWidthMm: number;
  tireWidthMm: number;
};

export default function ClearanceSideView({
  tireRadiusMm,
  verticalBars,
  stayWidthMm,
  tireWidthMm,
}: Props) {
  const radius = Math.max(
    CLEARANCE_VIZ.minRadiusPx,
    Math.min(CLEARANCE_VIZ.maxRadiusPx, tireRadiusMm / CLEARANCE_VIZ.radiusScaleDivisor),
  );
  const centerX = CLEARANCE_VIZ.centerX;
  const centerY = CLEARANCE_VIZ.centerY;
  const mmToPx = CLEARANCE_VIZ.mmToPx;
  return (
    <svg className="viz" viewBox={CLEARANCE_VIZ.viewBox} aria-label="Clearance side view">
      <line
        x1={CLEARANCE_VIZ.groundPaddingPx}
        y1={centerY + radius}
        x2={500}
        y2={centerY + radius}
        stroke={VIZ_COLORS.ground}
      />
      <circle cx={centerX} cy={centerY} r={radius} fill="#60a5fa33" stroke="#2563eb" strokeWidth={2} />
      {verticalBars.map((bar, idx) => (
        <rect
          key={bar.label}
          x={CLEARANCE_VIZ.barStartX + idx * CLEARANCE_VIZ.barStepX}
          y={centerY + radius - bar.distanceMm * mmToPx}
          width={CLEARANCE_VIZ.barWidth}
          height={Math.max(0, bar.distanceMm * mmToPx)}
          fill="#ef444466"
          stroke="#ef4444"
        />
      ))}
      <rect
        x={CLEARANCE_VIZ.stayRectX}
        y={CLEARANCE_VIZ.stayRectY}
        width={stayWidthMm * mmToPx}
        height={CLEARANCE_VIZ.bandHeight}
        fill="#10b98144"
        stroke="#10b981"
      />
      <rect
        x={CLEARANCE_VIZ.stayRectX}
        y={CLEARANCE_VIZ.tireRectY}
        width={tireWidthMm * mmToPx}
        height={CLEARANCE_VIZ.bandHeight}
        fill="#2563eb44"
        stroke="#2563eb"
      />
    </svg>
  );
}
