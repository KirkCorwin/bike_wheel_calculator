type Ring = {
  color: string;
  label: string;
  bsdMm: number;
  odMm: number;
};

export default function TireDonutChart({ rings }: { rings: Ring[] }) {
  if (rings.length === 0) {
    return (
      <svg className="viz" viewBox="0 0 440 440" role="img" aria-label="Tire diameter overlay">
        <text x="120" y="220">No active tires selected</text>
      </svg>
    );
  }
  const maxOd = Math.max(...rings.map((ring) => ring.odMm), 1);
  const centerX = 220;
  const groundY = 390;
  const scale = 180 / maxOd;
  const sorted = [...rings].sort((a, b) => b.odMm - a.odMm);

  return (
    <svg className="viz" viewBox="0 0 440 440" role="img" aria-label="Tire diameter overlay">
      <line x1={20} y1={groundY} x2={420} y2={groundY} stroke="#334155" strokeWidth={2} />
      {sorted.map((ring) => {
        const rOuter = (ring.odMm / 2) * scale;
        const rInner = (ring.bsdMm / 2) * scale;
        const centerY = groundY - rOuter;
        const hubRadius = (40 / 2) * scale;
        return (
          <g key={ring.label}>
            <circle cx={centerX} cy={centerY} r={rOuter} fill={ring.color} fillOpacity={0.2} />
            <circle
              cx={centerX}
              cy={centerY}
              r={rInner}
              fill="none"
              stroke={ring.color}
              strokeOpacity={0.55}
              strokeDasharray="4 4"
            />
            <circle cx={centerX} cy={centerY} r={rOuter} fill="none" stroke={ring.color} strokeWidth={2} />
            <circle
              cx={centerX}
              cy={centerY}
              r={Math.max(hubRadius, 2)}
              fill={ring.color}
              fillOpacity={0.35}
              stroke={ring.color}
            />
          </g>
        );
      })}
    </svg>
  );
}
