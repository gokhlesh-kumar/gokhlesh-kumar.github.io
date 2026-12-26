import type { VoxelBlock } from "./types";
import type { VoxelPalette } from "./palette";

// All schematics are authored in local block-grid coordinates (integers),
// y=0 is the first layer sitting on top of the ground. VoxelStructure
// converts these to world-space centered unit cubes.

export function houseSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  const size = 5; // 5x5 footprint, ring from 0..4
  // Walls: 3 layers, hollow ring, door gap at z=0 (front), windows on sides
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        const isRing = x === 0 || x === size - 1 || z === 0 || z === size - 1;
        if (!isRing) continue;
        const isDoor = z === 0 && x === 2 && y < 2;
        if (isDoor) {
          if (y === 0) blocks.push({ x, y, z, color: p.fuchsia });
          continue;
        }
        const isWindow =
          y === 1 &&
          ((x === 0 && z === 2) || (x === size - 1 && z === 2) || (z === size - 1 && x === 2));
        blocks.push({ x, y, z, color: isWindow ? p.amber : p.wood });
      }
    }
  }
  // Roof: shrinking solid pyramid layers
  for (let y = 3; y < 6; y++) {
    const inset = y - 3;
    for (let x = inset; x < size - inset; x++) {
      for (let z = inset; z < size - inset; z++) {
        blocks.push({ x, y, z, color: p.roof });
      }
    }
  }
  return blocks;
}

export function officeTowerSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  const size = 3;
  const floors = 8;
  for (let y = 0; y < floors; y++) {
    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        const isRing = x === 0 || x === size - 1 || z === 0 || z === size - 1;
        if (!isRing) continue;
        const cycle = (x + z + y) % 3;
        const color = cycle === 0 ? p.indigo : cycle === 1 ? p.stone : p.teal;
        blocks.push({ x, y, z, color });
      }
    }
  }
  // Flat amber roof trim
  for (let x = 0; x < size; x++) {
    for (let z = 0; z < size; z++) {
      blocks.push({ x, y: floors, z, color: p.amber });
    }
  }
  return blocks;
}

export function arcadeSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  // Pedestal base 2x2
  for (let x = 0; x < 2; x++) {
    for (let z = 0; z < 2; z++) {
      blocks.push({ x, y: 0, z, color: p.stone });
      blocks.push({ x, y: 1, z, color: p.stone });
    }
  }
  // Pole
  for (let y = 2; y < 6; y++) {
    blocks.push({ x: 0.5, y, z: 0.5, color: p.fuchsia, sx: 0.5, sz: 0.5 });
  }
  // Billboard screen (5 wide x 1 deep x 3 tall), alternating fuchsia/amber
  for (let y = 6; y < 9; y++) {
    for (let x = -2; x < 3; x++) {
      const alt = (x + y) % 2 === 0;
      blocks.push({ x: x + 0.5, y, z: 0.5, color: alt ? p.fuchsia : p.amber, sz: 0.4 });
    }
  }
  return blocks;
}

export function signpostSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  // Base
  for (let x = 0; x < 2; x++) {
    for (let z = 0; z < 2; z++) {
      blocks.push({ x, y: 0, z, color: p.stone });
    }
  }
  // Post
  for (let y = 1; y < 5; y++) {
    blocks.push({ x: 0.5, y, z: 0.5, color: p.teal, sx: 0.4, sz: 0.4 });
  }
  // Arrow signs sticking out
  blocks.push({ x: 1.6, y: 3, z: 0.5, color: p.amber, sx: 1.6, sy: 0.4, sz: 0.5 });
  blocks.push({ x: -0.6, y: 3.6, z: 0.5, color: p.indigo, sx: 1.6, sy: 0.4, sz: 0.5 });
  // Flag/sign top
  blocks.push({ x: 0.5, y: 5, z: 0.5, color: p.indigo, sx: 1.4, sy: 0.8, sz: 0.2 });
  return blocks;
}

export function mailboxSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  for (let x = 0; x < 2; x++) {
    for (let z = 0; z < 2; z++) {
      for (let y = 0; y < 2; y++) {
        const isRing = x === 0 || x === 1 || z === 0 || z === 1;
        if (!isRing) continue;
        blocks.push({ x, y, z, color: p.teal });
      }
    }
  }
  // Roof
  for (let x = -0.2; x <= 1.2; x += 1.2) {
    for (let z = -0.2; z <= 1.2; z += 1.2) {
      blocks.push({ x, y: 2, z, color: p.stone, sx: 1.3, sy: 0.3, sz: 1.3 });
    }
  }
  // Flag
  blocks.push({ x: 1.6, y: 2.2, z: 0.5, color: p.amber, sx: 0.3, sy: 0.5, sz: 0.3 });
  return blocks;
}

export function labSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  const size = 3;
  // Walls: 2 layers, hollow ring, a fuchsia "window" on each side
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        const isRing = x === 0 || x === size - 1 || z === 0 || z === size - 1;
        if (!isRing) continue;
        const isWindow =
          y === 1 &&
          ((x === 1 && z === 0) ||
            (x === 1 && z === size - 1) ||
            (x === 0 && z === 1) ||
            (x === size - 1 && z === 1));
        blocks.push({ x, y, z, color: isWindow ? p.fuchsia : p.stone });
      }
    }
  }
  // Glowing dome roof: shrinking layers, alternating indigo/fuchsia
  for (let y = 2; y < 5; y++) {
    const inset = y - 2;
    for (let x = inset; x < size - inset; x++) {
      for (let z = inset; z < size - inset; z++) {
        const alt = (x + z + y) % 2 === 0;
        blocks.push({ x, y, z, color: alt ? p.indigo : p.fuchsia });
      }
    }
  }
  // Antenna with an amber beacon tip
  for (let y = 5; y < 7; y++) {
    blocks.push({ x: 1.5, y, z: 1.5, color: p.stone, sx: 0.25, sz: 0.25 });
  }
  blocks.push({ x: 1.5, y: 7, z: 1.5, color: p.amber, sx: 0.5, sy: 0.5, sz: 0.5 });
  return blocks;
}

export function treeSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  blocks.push({ x: 0.5, y: 0, z: 0.5, color: p.wood, sx: 0.35, sz: 0.35 });
  blocks.push({ x: 0.5, y: 1, z: 0.5, color: p.wood, sx: 0.35, sz: 0.35 });
  const leafOffsets = [
    [0, 2, 0],
    [1, 2, 0],
    [-1, 2, 0],
    [0, 2, 1],
    [0, 2, -1],
    [0, 3, 0],
  ];
  leafOffsets.forEach(([dx, dy, dz]) => {
    blocks.push({ x: 0.5 + dx, y: dy, z: 0.5 + dz, color: p.grassDark, sx: 0.9, sy: 0.9, sz: 0.9 });
  });
  return blocks;
}

export function lampSchematic(p: VoxelPalette): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  for (let y = 0; y < 3; y++) {
    blocks.push({ x: 0.5, y, z: 0.5, color: p.stone, sx: 0.25, sz: 0.25 });
  }
  blocks.push({ x: 0.5, y: 3, z: 0.5, color: p.amber, sx: 0.5, sy: 0.5, sz: 0.5 });
  return blocks;
}
