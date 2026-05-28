import type { ErtoPreset, RimDefault, WheelSize } from "../state/types";

export const fallbackWheelSizes: WheelSize[] = [
  { key: "26_mtb",       label: '26"',         bsdMm: 559, defaultLengthUnit: "in", category: "mtb",  defaultWidthValue: 1.95,  defaultWidthUnit: "in" },
  { key: "27_5_mtb",     label: '27.5"',        bsdMm: 584, defaultLengthUnit: "in", category: "mtb",  defaultWidthValue: 2.3,   defaultWidthUnit: "in" },
  { key: "650b_road",    label: "650b",         bsdMm: 584, defaultLengthUnit: "mm", category: "road", defaultWidthValue: 47,    defaultWidthUnit: "mm" },
  { key: "650c",         label: "650c",         bsdMm: 571, defaultLengthUnit: "mm", category: "road", defaultWidthValue: 38,    defaultWidthUnit: "mm" },
  { key: "26_590",       label: "26 x 1 3/8",   bsdMm: 590, defaultLengthUnit: "in", category: "road", defaultWidthValue: 1.375, defaultWidthUnit: "in" },
  { key: "700c_road",    label: "700c",         bsdMm: 622, defaultLengthUnit: "mm", category: "road", defaultWidthValue: 28,    defaultWidthUnit: "mm" },
  { key: "29_mtb",       label: "29er",         bsdMm: 622, defaultLengthUnit: "in", category: "mtb",  defaultWidthValue: 2.4,   defaultWidthUnit: "in" },
  { key: "700d",         label: "700D",         bsdMm: 583, defaultLengthUnit: "mm", category: "road", defaultWidthValue: 28,    defaultWidthUnit: "mm" },
  { key: "27_iso",       label: '27"',          bsdMm: 630, defaultLengthUnit: "in", category: "road", defaultWidthValue: 1.25,  defaultWidthUnit: "in" },
  { key: "750d",         label: "750D",         bsdMm: 660, defaultLengthUnit: "mm", category: "road", defaultWidthValue: 1.85,  defaultWidthUnit: "in" },
  { key: "32_in",        label: '32"',          bsdMm: 686, defaultLengthUnit: "in", category: "other",defaultWidthValue: 1.95,  defaultWidthUnit: "in" },
  { key: "36_in",        label: '36"',          bsdMm: 787, defaultLengthUnit: "in", category: "other",defaultWidthValue: 1.95,  defaultWidthUnit: "in" },
  { key: "24_bmx_507",   label: '24"',          bsdMm: 507, defaultLengthUnit: "in", category: "kids", defaultWidthValue: 2.0,   defaultWidthUnit: "in" },
  { key: "20_recumbent_451", label: '20" recumbent (451)', bsdMm: 451, defaultLengthUnit: "in", category: "road", defaultWidthValue: 1.375, defaultWidthUnit: "in" },
  { key: "20_in",        label: '20"',          bsdMm: 406, defaultLengthUnit: "in", category: "kids", defaultWidthValue: 2.125, defaultWidthUnit: "in" },
  { key: "18_in",        label: '18"',          bsdMm: 355, defaultLengthUnit: "in", category: "kids", defaultWidthValue: 2.125, defaultWidthUnit: "in" },
  { key: "16_in",        label: '16"',          bsdMm: 305, defaultLengthUnit: "in", category: "kids", defaultWidthValue: 2.125, defaultWidthUnit: "in" },
  { key: "12_in",        label: '12"/12.5"',    bsdMm: 203, defaultLengthUnit: "in", category: "kids", defaultWidthValue: 2.125, defaultWidthUnit: "in" },
  {
    key: "16_brompton",
    label: '16" Brompton',
    bsdMm: 349,
    defaultLengthUnit: "in",
    category: "kids",
    defaultWidthValue: 1.5,
    defaultWidthUnit: "in",
    bromptonNote:
      "Brompton hub spacing is non-standard. Replacement wheels require modification or lacing to Brompton hubs.",
  },
];

export const fallbackRimDefaults: RimDefault[] = [
  { wheelKey: "700c_road",   defaultRimInternalMm: 19 },
  { wheelKey: "700d",        defaultRimInternalMm: 19 },
  { wheelKey: "650b_road",   defaultRimInternalMm: 23 },
  { wheelKey: "650c",        defaultRimInternalMm: 19 },
  { wheelKey: "20_recumbent_451", defaultRimInternalMm: 19 },
  { wheelKey: "29_mtb",      defaultRimInternalMm: 30 },
  { wheelKey: "27_5_mtb",    defaultRimInternalMm: 27 },
  { wheelKey: "26_mtb",      defaultRimInternalMm: 25 },
  { wheelKey: "26_590",      defaultRimInternalMm: 19 },
  { wheelKey: "24_bmx_507",  defaultRimInternalMm: 25 },
  { wheelKey: "27_iso",      defaultRimInternalMm: 19 },
  { wheelKey: "750d",        defaultRimInternalMm: 19 },
  { wheelKey: "32_in",       defaultRimInternalMm: 25 },
  { wheelKey: "36_in",       defaultRimInternalMm: 25 },
  { wheelKey: "20_in",       defaultRimInternalMm: 25 },
  { wheelKey: "18_in",       defaultRimInternalMm: 20 },
  { wheelKey: "16_in",       defaultRimInternalMm: 18 },
  { wheelKey: "16_brompton", defaultRimInternalMm: 18 },
  { wheelKey: "12_in",       defaultRimInternalMm: 16 },
];

export const fallbackErtoPresets: ErtoPreset[] = [
  { label: "28-622", widthMm: 28, bsdMm: 622 },
  { label: "32-622", widthMm: 32, bsdMm: 622 },
  { label: "40-622", widthMm: 40, bsdMm: 622 },
  { label: "47-584", widthMm: 47, bsdMm: 584 },
  { label: "57-584", widthMm: 57, bsdMm: 584 },
  { label: "52-559", widthMm: 52, bsdMm: 559 },
];
