import { TRAIL_VIZ, VIZ_COLORS } from "../../lib/vizSpecs";

type TrailViz = {
  color: string;
  trailMm: number;
  radiusMm: number;
  label: string;
};

type Props = {
  values: TrailViz[];
  htaDeg: number;
  forkOffsetMm: number;
};

export default function TrailDiagram({ values, htaDeg, forkOffsetMm }: Props) {
  if (values.length === 0) {
    return (
      <svg className="viz" viewBox={TRAIL_VIZ.viewBox} aria-label="Trail geometry">
        <text x={TRAIL_VIZ.noDataTextX} y={TRAIL_VIZ.noDataTextY}>No active tires selected</text>
      </svg>
    );
  }
  const htaRad = (htaDeg * Math.PI) / 180;
  const tanHta = Math.tan(htaRad);
  const sinHta = Math.sin(htaRad);
  const cosHta = Math.cos(htaRad);
  const mmToPx = TRAIL_VIZ.geometryScalePxPerMm;
  const forkOffsetPx = forkOffsetMm * mmToPx;

  return (
    <svg className="viz" viewBox={TRAIL_VIZ.viewBox} aria-label="Trail geometry">
      <line x1={TRAIL_VIZ.groundStartX} y1={TRAIL_VIZ.groundY} x2={TRAIL_VIZ.groundEndX} y2={TRAIL_VIZ.groundY} stroke={VIZ_COLORS.ground} />
      {values.map((value, idx) => {
        const wheelX = TRAIL_VIZ.wheelStartX + idx * TRAIL_VIZ.wheelStepX;
        const radius = Math.max(
          TRAIL_VIZ.minRadiusPx,
          Math.min(TRAIL_VIZ.maxRadiusPx, value.radiusMm / TRAIL_VIZ.radiusScaleDivisor),
        );
        const axleY = TRAIL_VIZ.groundY - radius;
        const trailPx = value.trailMm * mmToPx;
        const axisGroundX = wheelX - trailPx;
        const axisXAtAxle = axisGroundX - (TRAIL_VIZ.groundY - axleY) / Math.max(tanHta, 0.2);
        const steeringAxisLength = (TRAIL_VIZ.groundY - TRAIL_VIZ.steeringAxisTopY) / Math.max(sinHta, 0.2);
        const axisTopX = axisGroundX - steeringAxisLength * cosHta;

        return (
          <g key={value.label}>
            <circle
              cx={wheelX}
              cy={axleY}
              r={radius}
              fill={`${value.color}${VIZ_COLORS.tireFillAlpha}`}
              stroke={value.color}
            />
            <line
              x1={axisTopX}
              y1={TRAIL_VIZ.steeringAxisTopY}
              x2={axisGroundX}
              y2={TRAIL_VIZ.groundY}
              stroke={value.color}
            />
            <line
              x1={axisXAtAxle}
              y1={axleY}
              x2={wheelX}
              y2={axleY}
              stroke={value.color}
              strokeDasharray="4 3"
            />
            <text x={(axisXAtAxle + wheelX) / 2 - 15} y={axleY + TRAIL_VIZ.offsetLabelDy} fill={value.color}>
              offset {forkOffsetMm.toFixed(0)} mm
            </text>
            <line
              x1={axisGroundX}
              y1={TRAIL_VIZ.groundY}
              x2={wheelX}
              y2={TRAIL_VIZ.groundY}
              stroke={value.color}
              strokeWidth={3}
            />
            <line
              x1={axisGroundX}
              y1={TRAIL_VIZ.groundY - TRAIL_VIZ.contactTickHeightPx}
              x2={axisGroundX}
              y2={TRAIL_VIZ.groundY + TRAIL_VIZ.contactTickHeightPx}
              stroke={value.color}
            />
            <line
              x1={wheelX}
              y1={TRAIL_VIZ.groundY - TRAIL_VIZ.contactTickHeightPx}
              x2={wheelX}
              y2={TRAIL_VIZ.groundY + TRAIL_VIZ.contactTickHeightPx}
              stroke={value.color}
            />
            <text
              x={(axisGroundX + wheelX) / 2 - 18}
              y={TRAIL_VIZ.groundY + TRAIL_VIZ.trailLabelDy}
              fill={value.color}
            >
              trail {value.trailMm.toFixed(1)} mm
            </text>
          </g>
        );
      })}
    </svg>
  );
}
