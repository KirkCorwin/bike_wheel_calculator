import type { TireSlot, WheelSize } from "../state/types";

export const CUSTOM_WHEEL_SIZE_KEY = "custom";

export function resolveTireBsdMm(
  slot: Pick<TireSlot, "wheelSizeKey" | "customBsdMm">,
  wheelSizes: WheelSize[],
): number {
  if (!slot.wheelSizeKey) return 0;
  if (slot.wheelSizeKey === CUSTOM_WHEEL_SIZE_KEY) {
    return slot.customBsdMm > 0 ? slot.customBsdMm : 0;
  }
  return wheelSizes.find((wheel) => wheel.key === slot.wheelSizeKey)?.bsdMm ?? 0;
}
