import { describe, expect, it } from "vitest";
import { defaultMeasurementsState } from "./defaultState";
import { parseCsvToState, serializeStateToCsv } from "./csvIO";

describe("csvIO", () => {
  it("round-trips state through csv", () => {
    const csv = serializeStateToCsv(defaultMeasurementsState);
    const parsed = parseCsvToState(csv);
    expect(parsed.bike.htaDeg).toBe(defaultMeasurementsState.bike.htaDeg);
    expect(parsed.tires[0].wheelSizeKey).toBe(defaultMeasurementsState.tires[0].wheelSizeKey);
    expect(parsed.pressureModel.surfaceType).toBe(defaultMeasurementsState.pressureModel.surfaceType);
    expect(parsed.rolloverModel.obstacleHeightMm).toBe(defaultMeasurementsState.rolloverModel.obstacleHeightMm);
  });
});
