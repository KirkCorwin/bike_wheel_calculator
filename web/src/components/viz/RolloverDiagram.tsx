type Props = {
  radiusMm: number;
  obstacleHeightMm: number;
  approachAngleDeg: number;
  tangentAngleDeg: number;
  outerDiameterMm: number;
  color: string;
  label: string;
};

export default function RolloverDiagram({
  radiusMm,
  obstacleHeightMm,
  approachAngleDeg,
  tangentAngleDeg,
  outerDiameterMm,
  color,
  label,
}: Props) {
  const mmToPx = 0.35;
  const radiusPx = Math.max(36, Math.min(100, radiusMm * mmToPx));
  const centerX = 180;
  const groundY = 220;
  const centerY = groundY - radiusPx;
  const obstacleWidthPx = 36;
  const obstacleHeightPx = Math.max(4, obstacleHeightMm * mmToPx);
  const obstacleX = 320;
  const obstacleTopY = groundY - obstacleHeightPx;
  const dyPx = centerY - obstacleTopY;
  const dxPx = Math.sqrt(Math.max(radiusPx * radiusPx - dyPx * dyPx, 0));
  const contactX = obstacleX - dxPx;
  const contactY = obstacleTopY;
  const angleLabelX = contactX - 12;
  const angleLabelY = contactY - 10;
  const tangentLengthPx = 46;
  const tangentAngleRad = (tangentAngleDeg * Math.PI) / 180;
  const tangentX2 = contactX + Math.cos(tangentAngleRad) * tangentLengthPx;
  const tangentY2 = contactY - Math.sin(tangentAngleRad) * tangentLengthPx;
  const wheelInnerRadiusPx = Math.max(radiusPx * 0.7, 18);

  return (
    <svg className="viz" viewBox="0 0 520 260" aria-label={`${label} rollover diagram`}>
      <line x1={20} y1={groundY} x2={500} y2={groundY} stroke="#334155" />
      <rect x={obstacleX} y={obstacleTopY} width={obstacleWidthPx} height={obstacleHeightPx} fill="#94a3b8" />
      <text x={obstacleX + obstacleWidthPx + 8} y={obstacleTopY + 4} fill="#334155">bump {obstacleHeightMm.toFixed(1)} mm</text>

      <circle cx={centerX} cy={centerY} r={radiusPx} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={2} />
      <circle cx={centerX} cy={centerY} r={wheelInnerRadiusPx} fill="none" stroke={color} strokeWidth={2} />
      <line x1={centerX} y1={centerY} x2={contactX} y2={contactY} stroke={color} strokeDasharray="4 3" />
      <line x1={contactX} y1={contactY} x2={tangentX2} y2={tangentY2} stroke={color} strokeWidth={1.5} />
      <circle cx={contactX} cy={contactY} r={3} fill={color} />
      <text x={tangentX2 + 6} y={tangentY2} fill={color}>tangent {tangentAngleDeg.toFixed(1)} deg</text>
      <text x={angleLabelX} y={angleLabelY} fill={color}>angle {approachAngleDeg.toFixed(1)} deg</text>
      <text x={22} y={20} fill="#0f172a">{label}</text>
      <text x={22} y={38} fill="#334155">total rolling diameter {outerDiameterMm.toFixed(1)} mm</text>
    </svg>
  );
}
