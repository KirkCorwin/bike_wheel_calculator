export function calculateTrailMm(
  outerDiameterMm: number,
  htaDeg: number,
  forkOffsetMm: number,
): number {
  const radiusMm = outerDiameterMm / 2;
  const phi = (htaDeg * Math.PI) / 180;
  return (radiusMm * Math.cos(phi) - forkOffsetMm) / Math.sin(phi);
}
