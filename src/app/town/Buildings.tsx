import { useMemo } from "react";
import { Billboard, Text } from "@react-three/drei";
import { VoxelStructure } from "./VoxelStructure";
import {
  houseSchematic,
  officeTowerSchematic,
  arcadeSchematic,
  signpostSchematic,
  mailboxSchematic,
  labSchematic,
} from "./schematics";
import { BUILDINGS } from "./world";
import type { VoxelPalette } from "./palette";
import type { BuildingId } from "./types";

const SCHEMATIC_BY_ID: Record<BuildingId, (p: VoxelPalette) => ReturnType<typeof houseSchematic>> = {
  about: houseSchematic,
  experience: officeTowerSchematic,
  projects: arcadeSchematic,
  tech: signpostSchematic,
  contact: mailboxSchematic,
  lab: labSchematic,
};

export function Buildings({ palette }: { palette: VoxelPalette }) {
  const schematics = useMemo(
    () =>
      BUILDINGS.map((b) => ({
        id: b.id,
        anchor: b.anchor,
        blocks: SCHEMATIC_BY_ID[b.id](palette),
      })),
    [palette],
  );

  return (
    <>
      {schematics.map((s) => (
        <VoxelStructure key={s.id} blocks={s.blocks} position={s.anchor} />
      ))}
      {BUILDINGS.map((b) => (
        <Billboard
          key={`label-${b.id}`}
          position={[
            b.anchor[0] + b.promptOffset[0],
            b.promptOffset[1],
            b.anchor[1] + b.promptOffset[2],
          ]}
        >
          <Text
            fontSize={0.75}
            renderOrder={10}
            material-depthTest={false}
            color="#ffffff"
            outlineWidth={0.07}
            outlineColor="#000000"
            anchorX="center"
            anchorY="middle"
          >
            {b.label}
          </Text>
        </Billboard>
      ))}
    </>
  );
}
