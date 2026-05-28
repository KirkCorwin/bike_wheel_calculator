import UnitInput from "./UnitInput";
import type { ErtoPreset, RimDefault, TireSlot, WheelSize } from "../../state/types";

type Props = {
  tire: TireSlot;
  wheelSizes: WheelSize[];
  rimDefaults: RimDefault[];
  ertoPresets: ErtoPreset[];
  onChange: (tire: TireSlot) => void;
};

export default function TireBubble({ tire, wheelSizes, rimDefaults, ertoPresets, onChange }: Props) {
  return (
    <section className="tire-bubble" style={{ borderColor: tire.color }}>
      <h3>
        <span className="chip" style={{ backgroundColor: tire.color }} />
        {tire.label}
      </h3>
      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={tire.isActive}
          onChange={(event) => onChange({ ...tire, isActive: event.target.checked })}
        />
        Active in visuals/calculations
      </label>
      <label className="field">
        <span>Wheel size / BSD</span>
        <select
          value={tire.wheelSizeKey}
          onChange={(event) => {
            const selectedWheel = wheelSizes.find((w) => w.key === event.target.value);
            const defaultRim = rimDefaults.find((r) => r.wheelKey === event.target.value);
            onChange({
              ...tire,
              wheelSizeKey: event.target.value,
              widthUnit: selectedWheel?.defaultLengthUnit ?? tire.widthUnit,
              rimInternalMm: defaultRim?.defaultRimInternalMm ?? tire.rimInternalMm,
            });
          }}
        >
          <option value="">None</option>
          {wheelSizes.map((wheel) => (
            <option key={wheel.key} value={wheel.key}>
              {wheel.label} ({wheel.bsdMm} BSD)
            </option>
          ))}
        </select>
      </label>
      <UnitInput
        label="Tire width"
        value={tire.widthValue}
        unit={tire.widthUnit}
        onValueChange={(widthValue) => onChange({ ...tire, widthValue })}
        onUnitChange={(widthUnit) => onChange({ ...tire, widthUnit })}
      />
      <label className="field">
        <span>Internal rim width (mm)</span>
        <input
          type="number"
          value={tire.rimInternalMm}
          onChange={(event) => onChange({ ...tire, rimInternalMm: Number(event.target.value) })}
        />
      </label>
      <label className="field">
        <span>ERTO preset</span>
        <select
          value={tire.ertoPresetKey}
          onChange={(event) => {
            const selected = ertoPresets.find((preset) => preset.label === event.target.value);
            if (!selected) {
              onChange({ ...tire, ertoPresetKey: "" });
              return;
            }
            const wheelMatch = wheelSizes.find((wheel) => wheel.bsdMm === selected.bsdMm);
            onChange({
              ...tire,
              ertoPresetKey: selected.label,
              widthValue: selected.widthMm,
              widthUnit: "mm",
              wheelSizeKey: wheelMatch?.key ?? tire.wheelSizeKey,
            });
          }}
        >
          <option value="">Custom</option>
          {ertoPresets.map((preset) => (
            <option key={preset.label} value={preset.label}>
              {preset.label}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
