export function calculateBbDeltaMm(baselineOdMm: number, candidateOdMm: number): number {
  return (candidateOdMm - baselineOdMm) / 2;
}
