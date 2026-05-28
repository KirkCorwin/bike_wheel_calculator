import { useEffect, useState } from "react";
import "./App.css";
import TabNav, { inDevelopmentTabs, type TabKey } from "./components/layout/TabNav";
import TireSizeTab from "./components/tabs/TireSizeTab";
import ClearanceTab from "./components/tabs/ClearanceTab";
import TrailTab from "./components/tabs/TrailTab";
import PedalClearanceTab from "./components/tabs/PedalClearanceTab";
import RolloverAngleTab from "./components/tabs/RolloverAngleTab";
import DisclaimerTab from "./components/tabs/DisclaimerTab";
import TerminologyTab from "./components/tabs/TerminologyTab";
import { parseCsvToState, serializeStateToCsv } from "./state/csvIO";
import { useMeasurements } from "./state/measurementsStore";
import FrameGeometryBox from "./components/shared/FrameGeometryBox";
import TireMiniStrip from "./components/shared/TireMiniStrip";

const SHOW_IN_DEV_CALCULATORS_KEY = "wheel_calculator_show_in_dev_calculators";

function readShowInDevelopmentCalculators(): boolean {
  try {
    return localStorage.getItem(SHOW_IN_DEV_CALCULATORS_KEY) === "true";
  } catch {
    return false;
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("tire");
  const [visualStyle, setVisualStyle] = useState<"primary" | "square">("square");
  const [showBikeGeometryBox, setShowBikeGeometryBox] = useState(true);
  const [showInDevelopmentCalculators, setShowInDevelopmentCalculators] = useState(
    readShowInDevelopmentCalculators,
  );
  const { state, setState, loadData } = useMeasurements();

  useEffect(() => {
    loadData().catch(console.error);
  }, [loadData]);

  useEffect(() => {
    try {
      localStorage.setItem(SHOW_IN_DEV_CALCULATORS_KEY, String(showInDevelopmentCalculators));
    } catch {
      // ignore quota / private mode
    }
  }, [showInDevelopmentCalculators]);

  useEffect(() => {
    if (!showInDevelopmentCalculators && inDevelopmentTabs.has(activeTab)) {
      setActiveTab("tire");
    }
  }, [showInDevelopmentCalculators, activeTab]);

  function onExportCsv(): void {
    const csv = serializeStateToCsv(state);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const fileBase = state.bike.profileName.trim() || "wheel_calculator_measurements";
    a.download = `${fileBase}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImportCsv(file: File): Promise<void> {
    const text = await file.text();
    const parsed = parseCsvToState(text);
    setState(parsed);
  }

  return (
    <main className={`app ${visualStyle === "square" ? "theme-basic" : "theme-primary"}`}>
      <header className="app-header">
        <h1>Wheel Calculator</h1>
        <p>Compare tire overlays, clearance, trail shifts, and BB changes.</p>
        <div className="header-actions">
          <button type="button" onClick={onExportCsv}>
            Export CSV
          </button>
          <label className="import-label">
            Import CSV
            <input
              type="file"
              accept=".csv"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onImportCsv(file).catch(console.error);
              }}
            />
          </label>
        </div>
      </header>
      <button
        type="button"
        className="tab-button inline-toggle-button"
        onClick={() => setShowBikeGeometryBox((prev) => !prev)}
      >
        {showBikeGeometryBox ? "Hide" : "Show"} Bike Geometry / Pressure Inputs
      </button>
      {showBikeGeometryBox ? <FrameGeometryBox /> : null}
      <TireMiniStrip />

      <TabNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        showInDevelopmentCalculators={showInDevelopmentCalculators}
      />

      {activeTab === "tire" && <TireSizeTab />}
      {activeTab === "clearance" && <ClearanceTab />}
      {activeTab === "trail" && <TrailTab />}
      {activeTab === "pedal" && <PedalClearanceTab />}
      {activeTab === "rollover" && <RolloverAngleTab />}
      {activeTab === "terminology" && <TerminologyTab />}
      {activeTab === "disclaimer" && (
        <DisclaimerTab
          visualStyle={visualStyle}
          setVisualStyle={setVisualStyle}
          showInDevelopmentCalculators={showInDevelopmentCalculators}
          setShowInDevelopmentCalculators={setShowInDevelopmentCalculators}
        />
      )}
    </main>
  );
}

export default App;
