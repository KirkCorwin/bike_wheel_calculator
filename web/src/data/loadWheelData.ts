import {
  fallbackErtoPresets,
  fallbackRimDefaults,
  fallbackWheelSizes,
} from "./wheelSizes";
import type { ErtoPreset, RimDefault, WheelSize } from "../state/types";

type LoadedWheelData = {
  wheelSizes: WheelSize[];
  rimDefaults: RimDefault[];
  ertoPresets: ErtoPreset[];
};

function parseCsvRows(csv: string): string[][] {
  return csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(1)
    .map((line) => line.split(",").map((cell) => cell.trim()));
}

async function loadCsv(path: string): Promise<string> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${path}`);
  if (!response.ok) {
    throw new Error(`Unable to load CSV ${path}`);
  }
  return response.text();
}

export async function loadWheelData(): Promise<LoadedWheelData> {
  try {
    const [wheelCsv, rimCsv, ertoCsv] = await Promise.all([
      loadCsv("wheel-sizes.csv"),
      loadCsv("rim-defaults.csv"),
      loadCsv("erto-presets.csv"),
    ]);

    const wheelSizes: WheelSize[] = parseCsvRows(wheelCsv).map((row) => ({
      key: row[0],
      label: row[1],
      bsdMm: Number(row[2]),
      defaultLengthUnit: row[3] === "in" ? "in" : "mm",
      category: row[4] ?? "",
      defaultWidthValue: Number(row[5]) || 28,
      defaultWidthUnit: row[6] === "in" ? "in" : "mm",
      bromptonNote: row[7] || undefined,
    }));

    const rimDefaults: RimDefault[] = parseCsvRows(rimCsv).map((row) => ({
      wheelKey: row[0],
      defaultRimInternalMm: Number(row[1]),
    }));

    const ertoPresets: ErtoPreset[] = parseCsvRows(ertoCsv).map((row) => ({
      label: row[0],
      widthMm: Number(row[1]),
      bsdMm: Number(row[2]),
    }));

    return { wheelSizes, rimDefaults, ertoPresets };
  } catch {
    return {
      wheelSizes: fallbackWheelSizes,
      rimDefaults: fallbackRimDefaults,
      ertoPresets: fallbackErtoPresets,
    };
  }
}
