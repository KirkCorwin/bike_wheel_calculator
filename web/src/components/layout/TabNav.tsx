type TabKey = "tire" | "clearance" | "trail" | "pedal" | "rollover" | "disclaimer";

const tabs: { key: TabKey; label: string }[] = [
  { key: "tire", label: "Tire Size Calculator" },
  { key: "trail", label: "Trail Calculator" },
  { key: "rollover", label: "Rollover Angle" },
  { key: "clearance", label: "Clearance Calculator" },
  { key: "pedal", label: "Pedal Clearance Calculator" },
  { key: "disclaimer", label: "Settings / Disclaimer" },
];
const underConstructionTabs = new Set<TabKey>(["rollover", "clearance", "pedal"]);

export default function TabNav({
  activeTab,
  setActiveTab,
}: {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
}) {
  return (
    <nav className="tab-nav">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`${activeTab === tab.key ? "tab-button active" : "tab-button"} ${underConstructionTabs.has(tab.key) ? "under-construction-tab" : ""}`}
          onClick={() => setActiveTab(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export type { TabKey };
