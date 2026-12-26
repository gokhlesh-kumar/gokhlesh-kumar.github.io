import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { VoxelBlock } from "./types";
import { BASE_Y } from "./world";

interface VoxelStructureProps {
  blocks: VoxelBlock[];
  position: [number, number];
  unit?: number;
  castShadow?: boolean;
}

// Renders a hand-authored list of unit-cube positions as one InstancedMesh
// (one draw call per structure) using three's native per-instance color support.
export function VoxelStructure({
  blocks,
  position,
  unit = 0.98,
  castShadow = true,
}: VoxelStructureProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    blocks.forEach((b, i) => {
      dummy.position.set(b.x + 0.5, BASE_Y + b.y + 0.5, b.z + 0.5);
      dummy.scale.set(b.sx ?? 1, b.sy ?? 1, b.sz ?? 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(b.color);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [blocks, dummy, color]);

  if (blocks.length === 0) return null;

  return (
    <group position={[position[0], 0, position[1]]}>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, blocks.length]}
        castShadow={castShadow}
        receiveShadow
      >
        <boxGeometry args={[unit, unit, unit]} />
        <meshLambertMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
