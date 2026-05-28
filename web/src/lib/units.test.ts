import { describe, expect, it } from "vitest";
import { fromMm, toMm } from "./units";

describe("units", () => {
  it("converts inches to mm", () => {
    expect(toMm(2, "in")).toBeCloseTo(50.8, 5);
  });

  it("converts mm to inches", () => {
    expect(fromMm(25.4, "in")).toBeCloseTo(1, 5);
  });
});
