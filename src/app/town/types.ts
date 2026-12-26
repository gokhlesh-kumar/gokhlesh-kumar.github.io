export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  color: string;
  sx?: number;
  sy?: number;
  sz?: number;
}

export type BuildingId = "about" | "experience" | "projects" | "tech" | "contact" | "lab";

export interface BuildingDef {
  id: BuildingId;
  label: string;
  anchor: [number, number]; // [x, z] world grid position
  collisionRadius: number;
  promptOffset: [number, number, number]; // local Html anchor offset above building
}
