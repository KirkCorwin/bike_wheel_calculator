type TabKey = "tire" | "clearance" | "trail" | "pedal" | "rollover" | "terminology" | "disclaimer";

const tabs: { key: TabKey; label: string }[] = [
  { key: "tire", label: "Tire Size Calculator" },
  { key: "trail", label: "Trail Calculator" },
  { key: "rollover", label: "Rollover Angle" },
  { key: "clearance", label: "Clearance Calculator" },
  { key: "pedal", label: "Pedal Clearance Calculator" },
  { key: "terminology", label: "Terminology" },
  { key: "disclaimer", label: "Settings / Disclaimer" },
];

const inDevelopmentTabs = new Set<TabKey>(["rollover", "clearance", "pedal"]);

export default function TabNav({
  activeTab,
  setActiveTab,
  showInDevelopmentCalculators,
}: {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  showInDevelopmentCalculators: boolean;
}) {
  const visibleTabs = showInDevelopmentCalculators
    ? tabs
    : tabs.filter((tab) => !inDevelopmentTabs.has(tab.key));

  return (
    <nav className="tab-nav">
      {visibleTabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`${activeTab === tab.key ? "tab-button active" : "tab-button"} ${inDevelopmentTabs.has(tab.key) ? "under-construction-tab" : ""}`}
          onClick={() => setActiveTab(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export type { TabKey };
export { inDevelopmentTabs };
