import type { LengthUnit } from "../../state/types";

type Props = {
  label: string;
  value: number;
  unit: LengthUnit;
  onValueChange: (value: number) => void;
  onUnitChange: (unit: LengthUnit) => void;
};

export default function UnitInput({ label, value, unit, onValueChange, onUnitChange }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-row">
        <input
          type="number"
          value={value}
          onChange={(event) => onValueChange(Number(event.target.value))}
        />
        <select value={unit} onChange={(event) => onUnitChange(event.target.value as LengthUnit)}>
          <option value="mm">mm</option>
          <option value="in">in</option>
        </select>
      </div>
    </label>
  );
}
