import { CUSTOM_WHEEL_SIZE_KEY } from "../../data/wheelSizeSelection";
import { fromMm, toMm } from "../../lib/units";
import { useMeasurements } from "../../state/measurementsStore";
import type { LengthUnit, TireSlot, WheelSize } from "../../state/types";

function patchTire(prev: TireSlot[], id: number, patch: Partial<TireSlot>): TireSlot[] {
  return prev.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry));
}

function isWheelSize(value: WheelSize | undefined): value is WheelSize {
  return Boolean(value);
}

export default function TireMiniStrip() {
  const { state, setState, wheelData } = useMeasurements();
  const wheelByKey = new Map(wheelData.wheelSizes.map((wheel) => [wheel.key, wheel] as const));
  const commonLargeKeys = ["29_mtb", "700c_road", "27_5_mtb", "650b_road", "26_mtb"];
  const commonSmallKeys = ["24_bmx_507", "20_in", "16_in", "12_in"];
  const commonKeySet = new Set([...commonLargeKeys, ...commonSmallKeys]);
  const commonLarge = commonLargeKeys.map((key) => wheelByKey.get(key)).filter(isWheelSize);
  const commonSmall = commonSmallKeys.map((key) => wheelByKey.get(key)).filter(isWheelSize);
  const uncommon = wheelData.wheelSizes
    .filter((wheel) => !commonKeySet.has(wheel.key))
    .sort((a, b) => b.bsdMm - a.bsdMm || a.label.localeCompare(b.label));
  const activeVisibilityEnabled =
    state.tires.some((tire) => tire.showCard) &&
    state.tires.every((tire) => (tire.isActive ? tire.showCard : !tire.showCard));

  function onWheelChange(tireId: number, newKey: string) {
    const tire = state.tires.find((entry) => entry.id === tireId);
    const wheel = wheelData.wheelSizes.find((w) => w.key === newKey);
    const rimDefault = wheelData.rimDefaults.find((r) => r.wheelKey === newKey);
    const isCustom = newKey === CUSTOM_WHEEL_SIZE_KEY;
    setState((prev) => ({
      ...prev,
      tires: patchTire(prev.tires, tireId, {
        wheelSizeKey: newKey,
        customBsdMm: isCustom ? (tire?.customBsdMm || 622) : (tire?.customBsdMm ?? 0),
        widthValue: isCustom ? (tire?.widthValue || 28) : (wheel?.defaultWidthValue ?? 0),
        widthUnit: isCustom ? (tire?.widthUnit ?? "mm") : (wheel?.defaultWidthUnit ?? "mm"),
        rimInternalMm: isCustom ? (tire?.rimInternalMm || 19) : (rimDefault?.defaultRimInternalMm ?? 19),
        ertoPresetKey: "",
      }),
    }));
  }

  function onWidthBlur(tireId: number, rawValue: number, currentUnit: LengthUnit) {
    // Auto-detect unit from the raw entered value
    const preferIn = rawValue < 10;
    const preferMm = rawValue >= 10;
    if (preferIn && currentUnit === "mm") {
      // They typed a small number while unit was mm - convert the mm value to inches display
      const asIn = fromMm(rawValue, "in");
      setState((prev) => ({
        ...prev,
        tires: patchTire(prev.tires, tireId, { widthValue: Number(asIn.toFixed(3)), widthUnit: "in" }),
      }));
    } else if (preferMm && currentUnit === "in") {
      // They typed a large number while unit was in - convert to mm display
      const asMm = toMm(rawValue, "in");
      setState((prev) => ({
        ...prev,
        tires: patchTire(prev.tires, tireId, { widthValue: Number(asMm.toFixed(1)), widthUnit: "mm" }),
      }));
    }
  }

  function onUnitChange(tireId: number, newUnit: LengthUnit, currentValue: number, currentUnit: LengthUnit) {
    if (newUnit === currentUnit) return;
    const convertedValue =
      newUnit === "in"
        ? Number(fromMm(toMm(currentValue, currentUnit), "in").toFixed(3))
        : Number(toMm(currentValue, currentUnit).toFixed(1));
    setState((prev) => ({
      ...prev,
      tires: patchTire(prev.tires, tireId, { widthUnit: newUnit, widthValue: convertedValue }),
    }));
  }

  return (
    <section className="box">
      <div className="mini-strip-header">
        <h3>Tires (shared across all calculators)</h3>
        <div className="toggle-row">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={activeVisibilityEnabled}
              onChange={(event) =>
                setState((prev) => ({
                  ...prev,
                  tires: prev.tires.map((entry) => ({
                    ...entry,
                    showCard: event.target.checked ? entry.isActive : false,
                  })),
                }))
              }
            />
            Active
          </label>
          {state.tires.map((tire, index) => (
            <label className="checkbox-row" key={`show-${tire.id}`}>
              <input
                type="checkbox"
                checked={tire.showCard}
                onChange={(event) =>
                  setState((prev) => ({
                    ...prev,
                    tires: patchTire(prev.tires, tire.id, { showCard: event.target.checked }),
                  }))
                }
              />
              {String.fromCharCode(65 + index)}
            </label>
          ))}
        </div>
      </div>
      <div className="tire-mini-strip">
        {state.tires.filter((t) => t.showCard).map((tire) => {
          const wheelInfo =
            tire.wheelSizeKey === CUSTOM_WHEEL_SIZE_KEY
              ? undefined
              : wheelData.wheelSizes.find((w) => w.key === tire.wheelSizeKey);
          const isCustomWheel = tire.wheelSizeKey === CUSTOM_WHEEL_SIZE_KEY;
          return (
            <div
              key={tire.id}
              className={`mini-card ${tire.isActive ? "" : "inactive"}`}
              style={{ borderColor: tire.color }}
            >
              <div className="mini-card-title">
                <span className="chip" style={{ backgroundColor: tire.color }} />
                {tire.label}
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={tire.isActive}
                  onChange={(event) =>
                    setState((prev) => {
                      const nextActive = event.target.checked;
                      const nextTires = patchTire(prev.tires, tire.id, { isActive: nextActive });
                      // If the master \"Active\" filter is engaged, keep showCard in sync (active only).
                      const nextActiveFilterEnabled =
                        nextTires.some((t) => t.showCard) && nextTires.every((t) => (t.isActive ? t.showCard : !t.showCard));
                      return {
                        ...prev,
                        tires: nextActiveFilterEnabled ? patchTire(nextTires, tire.id, { showCard: nextActive }) : nextTires,
                      };
                    })
                  }
                />
                Active
              </label>

              {/* Wheel size selector */}
              <label className="field">
                <span>Wheel size</span>
                <select value={tire.wheelSizeKey} onChange={(event) => onWheelChange(tire.id, event.target.value)}>
                  <option value="">None</option>
                  <optgroup label="Common Large">
                    {commonLarge.map((wheel) => (
                      <option key={wheel.key} value={wheel.key}>
                        {wheel.label} ({wheel.bsdMm} BSD)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Common Small">
                    {commonSmall.map((wheel) => (
                      <option key={wheel.key} value={wheel.key}>
                        {wheel.label} ({wheel.bsdMm} BSD)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Uncommon">
                    {uncommon.map((wheel) => (
                      <option key={wheel.key} value={wheel.key}>
                        {wheel.label} ({wheel.bsdMm} BSD)
                      </option>
                    ))}
                  </optgroup>
                  <option value={CUSTOM_WHEEL_SIZE_KEY}>Custom (enter BSD)</option>
                </select>
              </label>

              {isCustomWheel ? (
                <label className="field">
                  <span>Custom BSD (mm)</span>
                  <input
                    type="number"
                    min={1}
                    value={tire.customBsdMm || ""}
                    onChange={(event) =>
                      setState((prev) => ({
                        ...prev,
                        tires: patchTire(prev.tires, tire.id, { customBsdMm: Number(event.target.value) }),
                      }))
                    }
                  />
                </label>
              ) : null}

              {/* Width value then unit dropdown below */}
              <label className="field">
                <span>Tire width</span>
                <input
                  type="number"
                  value={tire.widthValue}
                  onChange={(event) =>
                    setState((prev) => ({
                      ...prev,
                      tires: patchTire(prev.tires, tire.id, { widthValue: Number(event.target.value) }),
                    }))
                  }
                  onWheel={(event) => {
                    event.currentTarget.blur();
                  }}
                  onBlur={(event) => onWidthBlur(tire.id, Number(event.target.value), tire.widthUnit)}
                />
                <select
                  value={tire.widthUnit}
                  onChange={(event) => onUnitChange(tire.id, event.target.value as LengthUnit, tire.widthValue, tire.widthUnit)}
                >
                  <option value="mm">mm</option>
                  <option value="in">in</option>
                </select>
              </label>

              {/* Rim internal width */}
              <label className="field">
                <span>Rim internal (mm)</span>
                <input
                  type="number"
                  value={tire.rimInternalMm}
                  onChange={(event) =>
                    setState((prev) => ({
                      ...prev,
                      tires: patchTire(prev.tires, tire.id, { rimInternalMm: Number(event.target.value) }),
                    }))
                  }
                />
              </label>

              {/* Brompton note if applicable */}
              {wheelInfo?.bromptonNote && (
                <p className="brompton-note">{wheelInfo.bromptonNote}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
