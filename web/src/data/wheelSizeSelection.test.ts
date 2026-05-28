import { describe, expect, it } from "vitest";
import { CUSTOM_WHEEL_SIZE_KEY, resolveTireBsdMm } from "./wheelSizeSelection";
import type { TireSlot, WheelSize } from "../state/types";

const wheels: WheelSize[] = [
  {
    key: "700c_road",
    label: "700c",
    bsdMm: 622,
    defaultLengthUnit: "mm",
    category: "road",
    defaultWidthValue: 28,
    defaultWidthUnit: "mm",
  },
];

function slot(partial: Partial<TireSlot>): TireSlot {
  return {
    id: 0,
    label: "Tire A",
    color: "#000",
    wheelSizeKey: "",
    customBsdMm: 0,
    isActive: true,
    showCard: true,
    widthValue: 28,
    widthUnit: "mm",
    rimInternalMm: 19,
    ertoPresetKey: "",
    ...partial,
  };
}

describe("resolveTireBsdMm", () => {
  it("uses catalog BSD for preset keys", () => {
    expect(resolveTireBsdMm(slot({ wheelSizeKey: "700c_road" }), wheels)).toBe(622);
  });

  it("uses custom BSD when custom wheel is selected", () => {
    expect(
      resolveTireBsdMm(slot({ wheelSizeKey: CUSTOM_WHEEL_SIZE_KEY, customBsdMm: 451 }), wheels),
    ).toBe(451);
  });

  it("returns zero when custom BSD is missing", () => {
    expect(resolveTireBsdMm(slot({ wheelSizeKey: CUSTOM_WHEEL_SIZE_KEY, customBsdMm: 0 }), wheels)).toBe(0);
  });
});
