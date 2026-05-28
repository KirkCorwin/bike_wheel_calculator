import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { defaultMeasurementsState } from "./defaultState";
import type { ErtoPreset, MeasurementsState, RimDefault, WheelSize } from "./types";
import { loadWheelData } from "../data/loadWheelData";

type WheelDataState = {
  wheelSizes: WheelSize[];
  rimDefaults: RimDefault[];
  ertoPresets: ErtoPreset[];
};

type MeasurementsContextType = {
  state: MeasurementsState;
  setState: React.Dispatch<React.SetStateAction<MeasurementsState>>;
  wheelData: WheelDataState;
  loadData: () => Promise<void>;
};

const MeasurementsContext = createContext<MeasurementsContextType | null>(null);

export function MeasurementsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MeasurementsState>(defaultMeasurementsState);
  const [wheelData, setWheelData] = useState<WheelDataState>({
    wheelSizes: [],
    rimDefaults: [],
    ertoPresets: [],
  });

  const loadData = useCallback(async (): Promise<void> => {
    const loaded = await loadWheelData();
    setWheelData(loaded);
  }, []);

  const value = useMemo(
    () => ({
      state,
      setState,
      wheelData,
      loadData,
    }),
    [state, wheelData, loadData],
  );

  return <MeasurementsContext.Provider value={value}>{children}</MeasurementsContext.Provider>;
}

export function useMeasurements(): MeasurementsContextType {
  const context = useContext(MeasurementsContext);
  if (!context) {
    throw new Error("useMeasurements must be used within MeasurementsProvider");
  }
  return context;
}
