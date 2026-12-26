import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GROUND_HALF, GROUND_Y } from "./world";
import { BUILDINGS } from "./world";
import { setMoveTarget } from "./inputState";
import type { VoxelPalette } from "./palette";

interface GroundProps {
  palette: VoxelPalette;
}

// Scattered decorative accent blocks away from building footprints/paths —
// pure polish for color variety, not part of collision or pathing.
const FLOWER_SPOTS: [number, number][] = [
  [-5, -9],
  [6, -9],
  [-11, 2],
  [10, 3],
  [-3, 11],
  [4, -1],
];

function pathTiles(): Set<string> {
  const tiles = new Set<string>();
  BUILDINGS.forEach(({ anchor }) => {
    const [ax, az] = anchor;
    const steps = Math.max(Math.abs(ax), Math.abs(az)) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(ax * t);
      const z = Math.round(az * t);
      tiles.add(`${x},${z}`);
      // widen the path slightly
      tiles.add(`${x + 1},${z}`);
      tiles.add(`${x},${z + 1}`);
    }
  });
  return tiles;
}

export function Ground({ palette }: GroundProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);
  const paths = useMemo(() => pathTiles(), []);

  const count = useMemo(() => GROUND_SIZE() ** 2, []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    let i = 0;
    for (let gx = -GROUND_HALF; gx < GROUND_HALF; gx++) {
      for (let gz = -GROUND_HALF; gz < GROUND_HALF; gz++) {
        dummy.position.set(gx + 0.5, GROUND_Y, gz + 0.5);
        dummy.scale.set(0.97, 1, 0.97);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        const isPath = paths.has(`${gx},${gz}`);
        const checker = (gx + gz) % 2 === 0;
        colorObj.set(isPath ? palette.path : checker ? palette.grass : palette.grassDark);
        mesh.setColorAt(i, colorObj);
        i++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [dummy, colorObj, paths, palette]);

  return (
    <>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, count]}
        receiveShadow
        onPointerDown={(e) => {
          e.stopPropagation();
          setMoveTarget(e.point.x, e.point.z);
        }}
      >
        <boxGeometry args={[1, 0.3, 1]} />
        <meshLambertMaterial toneMapped={false} />
      </instancedMesh>
      <Flowers palette={palette} />
    </>
  );
}

function Flowers({ palette }: { palette: VoxelPalette }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);
  const colors = useMemo(
    () => [palette.amber, palette.fuchsia, palette.teal],
    [palette],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    FLOWER_SPOTS.forEach(([fx, fz], i) => {
      dummy.position.set(fx + 0.5, GROUND_Y + 0.25, fz + 0.5);
      dummy.scale.set(0.32, 0.32, 0.32);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      colorObj.set(colors[i % colors.length]);
      mesh.setColorAt(i, colorObj);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [dummy, colorObj, colors]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, FLOWER_SPOTS.length]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial toneMapped={false} />
    </instancedMesh>
  );
}

function GROUND_SIZE() {
  return GROUND_HALF * 2;
}
