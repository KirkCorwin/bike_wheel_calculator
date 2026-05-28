type Props = {
  radiusMm: number;
  obstacleHeightMm: number;
  patchLengthCm: number;
  patchWidthCm: number;
  color: string;
  label: string;
};

export default function RolloverDiagram({
  radiusMm,
  obstacleHeightMm,
  patchLengthCm,
  patchWidthCm,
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
  const patchLengthPx = Math.max(6, patchLengthCm * 10);
  const patchWidthPx = Math.max(3, patchWidthCm * 7);

  return (
    <svg className="viz" viewBox="0 0 520 260" aria-label={`${label} rollover diagram`}>
      <line x1={20} y1={groundY} x2={500} y2={groundY} stroke="#334155" />
      <rect x={obstacleX} y={groundY - obstacleHeightPx} width={obstacleWidthPx} height={obstacleHeightPx} fill="#94a3b8" />

      <ellipse
        cx={centerX}
        cy={groundY}
        rx={patchLengthPx / 2}
        ry={patchWidthPx / 2}
        fill={color}
        fillOpacity={0.16}
        stroke={color}
      />

      <circle cx={centerX} cy={centerY} r={radiusPx} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={2} />
      <line x1={centerX} y1={centerY} x2={obstacleX} y2={groundY - obstacleHeightPx} stroke={color} strokeDasharray="4 3" />
      <text x={22} y={20} fill="#0f172a">{label}</text>
    </svg>
  );
}
