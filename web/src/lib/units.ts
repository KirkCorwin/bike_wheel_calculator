import type { LengthUnit } from "../state/types";

const MM_PER_IN = 25.4;
const LB_PER_KG = 2.2046226218;

export function toMm(value: number, unit: LengthUnit): number {
  return unit === "mm" ? value : value * MM_PER_IN;
}

export function fromMm(valueMm: number, unit: LengthUnit): number {
  return unit === "mm" ? valueMm : valueMm / MM_PER_IN;
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatSignedMm(value: number): string {
  const rounded = round1(value);
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded} mm`;
}

export function kgToLbs(valueKg: number): number {
  return valueKg * LB_PER_KG;
}

export function lbsToKg(valueLbs: number): number {
  return valueLbs / LB_PER_KG;
}
