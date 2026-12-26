// Voxel world colors — three.js materials need real hex values, not CSS vars,
// so these mirror the portfolio's teal/indigo/fuchsia/amber palette for day & night.
export interface VoxelPalette {
  teal: string;
  indigo: string;
  fuchsia: string;
  amber: string;
  grass: string;
  grassDark: string;
  path: string;
  dirt: string;
  stone: string;
  wood: string;
  roof: string;
  skin: string;
  sky: string;
  fog: string;
  ambientIntensity: number;
  ambientColor: string;
  sunIntensity: number;
  sunColor: string;
}

export const DAY_PALETTE: VoxelPalette = {
  teal: "#06b6a4",
  indigo: "#6366f1",
  fuchsia: "#c026d3",
  amber: "#f59e0b",
  grass: "#8fd14f",
  grassDark: "#79bb3f",
  path: "#e8d9b5",
  dirt: "#8a6b4a",
  stone: "#a8aeb5",
  wood: "#9a6b3f",
  roof: "#d9544f",
  skin: "#e8b589",
  sky: "#bfe3ff",
  fog: "#cfeaff",
  ambientIntensity: 0.75,
  ambientColor: "#ffffff",
  sunIntensity: 1.6,
  sunColor: "#fff6e0",
};

export const NIGHT_PALETTE: VoxelPalette = {
  teal: "#22e6c5",
  indigo: "#818cf8",
  fuchsia: "#e879f9",
  amber: "#fbbf24",
  grass: "#2f5d3a",
  grassDark: "#264c30",
  path: "#4b4866",
  dirt: "#352a22",
  stone: "#565c66",
  wood: "#4a3322",
  roof: "#7a3534",
  skin: "#c89a72",
  sky: "#0f1129",
  fog: "#0f1129",
  ambientIntensity: 0.55,
  ambientColor: "#7d8cd6",
  sunIntensity: 0.45,
  sunColor: "#8fa2e8",
};
