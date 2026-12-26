import { useMemo } from "react";
import { VoxelStructure } from "./VoxelStructure";
import { treeSchematic, lampSchematic } from "./schematics";
import { TREE_POSITIONS, LAMP_POSITIONS } from "./world";
import type { VoxelPalette } from "./palette";

export function Decor({ palette }: { palette: VoxelPalette }) {
  const tree = useMemo(() => treeSchematic(palette), [palette]);
  const lamp = useMemo(() => lampSchematic(palette), [palette]);

  return (
    <>
      {TREE_POSITIONS.map((pos, i) => (
        <VoxelStructure key={`tree-${i}`} blocks={tree} position={pos} />
      ))}
      {LAMP_POSITIONS.map((pos, i) => (
        <VoxelStructure key={`lamp-${i}`} blocks={lamp} position={pos} castShadow={false} />
      ))}
    </>
  );
}
