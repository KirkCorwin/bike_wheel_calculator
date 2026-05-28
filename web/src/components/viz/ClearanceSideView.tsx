import { CLEARANCE_VIZ, VIZ_COLORS } from "../../lib/vizSpecs";

type TireProfile = {
  label: string;
  color: string;
  radiusMm: number;
  widthMm: number;
};

type Props = {
  baselineRadiusMm: number;
  tireProfiles: TireProfile[];
  topWidthMm: number;
  lowerWidthMm: number;
  topSegmentDistanceMm: number;
  nearestLimiterDistanceMm: number;
  showNearestLimiterBar: boolean;
  topSegmentLabel: string;
};

export default function ClearanceSideView({
  baselineRadiusMm,
  tireProfiles,
  topWidthMm,
  lowerWidthMm,
  topSegmentDistanceMm,
  nearestLimiterDistanceMm,
  showNearestLimiterBar,
  topSegmentLabel,
}: Props) {
  const centerX = 260;
  const topPadding = 44;
  const bottomPadding = 44;
  const sidePadding = 46;
  const availableHeightPx = 340 - topPadding - bottomPadding;
  const availableWidthPx = 520 - sidePadding * 2;
  const baselineSectionRadiusMm = Math.max(lowerWidthMm / 2, 1);
  const maxProfileSectionRadiusMm = Math.max(
    baselineSectionRadiusMm,
    ...tireProfiles.map((profile) => Math.max(profile.widthMm / 2, 1)),
  );
  const maxHalfWidthMm = Math.max(
    baselineSectionRadiusMm + 16,
    topWidthMm / 2 + 16,
  );
  const maxTopDistanceMm = Math.max(topSegmentDistanceMm, nearestLimiterDistanceMm, 0);
  const verticalSpanMm = maxProfileSectionRadiusMm * 2 + maxTopDistanceMm + 34;
  const mmToPx = Math.min(
    2.8,
    availableHeightPx / Math.max(verticalSpanMm, 1),
    availableWidthPx / Math.max(maxHalfWidthMm * 2 + 40, 1),
  );
  const baselineRadiusPx = baselineSectionRadiusMm * mmToPx;
  const centerY = topPadding + maxTopDistanceMm * mmToPx + baselineRadiusPx + 14;
  const groundY = centerY + baselineRadiusPx;
  const crownY = centerY - baselineRadiusPx;
  const topY = crownY - Math.max(topSegmentDistanceMm, 0) * mmToPx;
  const joinY = topY + 30 * mmToPx;
  const lowerY = centerY;

  const lowerHalf = (Math.max(lowerWidthMm, 1) * mmToPx) / 2;
  const topHalf = (Math.max(topWidthMm, 1) * mmToPx) / 2;

  const wallThickness = 8;
  const joinHalf = lowerHalf + (topHalf - lowerHalf) * 0.45;

  const leftLowerInnerX = centerX - lowerHalf;
  const rightLowerInnerX = centerX + lowerHalf;
  const leftLowerOuterX = leftLowerInnerX - wallThickness;
  const rightLowerOuterX = rightLowerInnerX + wallThickness;

  const leftJoinInnerX = centerX - joinHalf;
  const rightJoinInnerX = centerX + joinHalf;
  const leftJoinOuterX = leftJoinInnerX - wallThickness;
  const rightJoinOuterX = rightJoinInnerX + wallThickness;

  const leftTopInnerX = centerX - topHalf;
  const rightTopInnerX = centerX + topHalf;
  const leftTopOuterX = leftTopInnerX - wallThickness;
  const rightTopOuterX = rightTopInnerX + wallThickness;

  const nearestBarHalf = Math.max(topHalf, lowerHalf) + 20;
  const nearestBarY = crownY - Math.max(nearestLimiterDistanceMm, 0) * mmToPx;
  const leftVisualX = sidePadding;
  const rightVisualX = 520 - sidePadding;

  return (
    <svg className="viz clearance-viz" viewBox={CLEARANCE_VIZ.viewBox} aria-label="Clearance side view">
      <line x1={leftVisualX} y1={groundY} x2={rightVisualX} y2={groundY} stroke={VIZ_COLORS.ground} strokeWidth={2} />
      {tireProfiles.map((tire) => {
        const radiusPx = Math.max(tire.widthMm / 2, 1) * mmToPx;
        // Keep wheel-location comparison visible without dominating cross-section scale.
        const wheelCenterShiftPx = (tire.radiusMm - baselineRadiusMm) * mmToPx * 0.18;
        const shiftedCenterY = centerY - (radiusPx - baselineRadiusPx) - wheelCenterShiftPx;
        return (
          <circle
            key={tire.label}
            cx={centerX}
            cy={shiftedCenterY}
            r={radiusPx}
            fill={`${tire.color}1f`}
            stroke={tire.color}
            strokeWidth={2}
          />
        );
      })}

      <path
        d={`M ${leftLowerOuterX} ${lowerY} L ${leftJoinOuterX} ${joinY} L ${leftTopOuterX} ${topY} L ${leftTopInnerX} ${topY} L ${leftJoinInnerX} ${joinY} L ${leftLowerInnerX} ${lowerY} Z`}
        fill="#10b98126"
        stroke="#10b981"
        strokeWidth={1.5}
      />
      <path
        d={`M ${rightLowerInnerX} ${lowerY} L ${rightJoinInnerX} ${joinY} L ${rightTopInnerX} ${topY} L ${rightTopOuterX} ${topY} L ${rightJoinOuterX} ${joinY} L ${rightLowerOuterX} ${lowerY} Z`}
        fill="#10b98126"
        stroke="#10b981"
        strokeWidth={1.5}
      />
      <line x1={leftTopInnerX} y1={topY} x2={rightTopInnerX} y2={topY} stroke="#0f766e" strokeWidth={3} />
      <text x={leftTopInnerX} y={topY - 10} fill="#0f766e">{topSegmentLabel}</text>
      <text x={rightTopInnerX + 8} y={topY + 4} fill="#0f766e">{topWidthMm.toFixed(1)} mm</text>

      <line x1={leftLowerInnerX} y1={lowerY + 12} x2={rightLowerInnerX} y2={lowerY + 12} stroke="#1d4ed8" strokeWidth={2} />
      <text x={rightLowerInnerX + 8} y={lowerY + 16} fill="#1e40af">
        Tire width {lowerWidthMm.toFixed(1)} mm
      </text>

      {showNearestLimiterBar ? (
        <>
          <line
            x1={centerX - nearestBarHalf}
            y1={nearestBarY}
            x2={centerX + nearestBarHalf}
            y2={nearestBarY}
            stroke="#ef4444"
            strokeWidth={3}
          />
          <text x={centerX + nearestBarHalf + 8} y={nearestBarY + 4} fill="#b91c1c">
            Nearest limiter {nearestLimiterDistanceMm.toFixed(1)} mm
          </text>
        </>
      ) : null}
    </svg>
  );
}
