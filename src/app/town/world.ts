import type { BuildingDef } from "./types";

export const GROUND_SIZE = 26; // tiles span roughly -13..13
export const GROUND_HALF = GROUND_SIZE / 2;
export const GROUND_Y = 0.15; // top surface of ground tiles
export const BASE_Y = 0.3; // y where building/avatar schematics start

export const BUILDINGS: BuildingDef[] = [
  {
    id: "about",
    label: "About",
    anchor: [-8, -5],
    collisionRadius: 3.2,
    promptOffset: [2.5, 7.4, 2.5],
  },
  {
    id: "experience",
    label: "Experience",
    anchor: [8, -6],
    collisionRadius: 2.2,
    promptOffset: [1.5, 10, 1.5],
  },
  {
    id: "projects",
    label: "Projects",
    anchor: [0, 9],
    collisionRadius: 2.4,
    promptOffset: [1, 10.2, 1],
  },
  {
    id: "tech",
    label: "Tech & Skills",
    anchor: [-8, 6],
    collisionRadius: 2,
    promptOffset: [1, 7, 1],
  },
  {
    id: "contact",
    label: "Contact",
    anchor: [8, 5],
    collisionRadius: 2,
    promptOffset: [1, 4.2, 1],
  },
  {
    id: "lab",
    label: "Code Lab",
    anchor: [-10, -10],
    collisionRadius: 2.4,
    promptOffset: [1.5, 7.5, 1.5],
  },
];

export const TREE_POSITIONS: [number, number][] = [
  [-3, -9],
  [4, -3],
  [-4, 2],
  [3, 3],
  [-10, 0],
  [10, -1],
  [0, -11],
  [-5, 9],
];

export const LAMP_POSITIONS: [number, number][] = [
  [-2, -2],
  [2, -2],
  [-2, 2],
  [2, 2],
];

export const PROXIMITY_THRESHOLD = 3.4;
export const WORLD_BOUND = GROUND_HALF - 0.6;
