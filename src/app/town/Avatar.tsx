import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { movementState, moveTarget } from "./inputState";
import { BUILDINGS, BASE_Y, PROXIMITY_THRESHOLD, WORLD_BOUND } from "./world";
import { audioEngine } from "./audio/AudioEngine";
import type { BuildingId } from "./types";
import type { VoxelPalette } from "./palette";

interface AvatarProps {
  positionRef: React.MutableRefObject<THREE.Vector3>;
  onNearBuildingChange: (id: BuildingId | null) => void;
  palette: VoxelPalette;
}

const SPEED = 4.2;

export function Avatar({ positionRef, onNearBuildingChange, palette }: AvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const legLRef = useRef<THREE.Mesh>(null);
  const legRRef = useRef<THREE.Mesh>(null);
  const armLRef = useRef<THREE.Mesh>(null);
  const armRRef = useRef<THREE.Mesh>(null);
  const facingRef = useRef(0);
  const walkCycleRef = useRef(0);
  const wasMovingRef = useRef(false);
  const nearIdRef = useRef<BuildingId | null>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const dirX =
      (movementState.right ? 1 : 0) - (movementState.left ? 1 : 0);
    const dirZ =
      (movementState.backward ? 1 : 0) - (movementState.forward ? 1 : 0);
    const keyboardMoving = dirX !== 0 || dirZ !== 0;
    const pos = positionRef.current;
    let moving = false;

    if (keyboardMoving) {
      moveTarget.active = false;
      const len = Math.hypot(dirX, dirZ) || 1;
      const stepX = (dirX / len) * SPEED * delta;
      const stepZ = (dirZ / len) * SPEED * delta;

      const tryX = pos.x + stepX;
      if (!collides(tryX, pos.z) && Math.abs(tryX) < WORLD_BOUND) pos.x = tryX;

      const tryZ = pos.z + stepZ;
      if (!collides(pos.x, tryZ) && Math.abs(tryZ) < WORLD_BOUND) pos.z = tryZ;

      const targetAngle = Math.atan2(stepX, stepZ);
      facingRef.current = lerpAngle(facingRef.current, targetAngle, 0.2);
      walkCycleRef.current += delta * 8;
      moving = true;
    } else if (moveTarget.active) {
      const dx = moveTarget.x - pos.x;
      const dz = moveTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.2) {
        moveTarget.active = false;
      } else {
        const stepX = (dx / dist) * SPEED * delta;
        const stepZ = (dz / dist) * SPEED * delta;

        const tryX = pos.x + stepX;
        if (!collides(tryX, pos.z) && Math.abs(tryX) < WORLD_BOUND) pos.x = tryX;

        const tryZ = pos.z + stepZ;
        if (!collides(pos.x, tryZ) && Math.abs(tryZ) < WORLD_BOUND) pos.z = tryZ;

        const targetAngle = Math.atan2(stepX, stepZ);
        facingRef.current = lerpAngle(facingRef.current, targetAngle, 0.2);
        walkCycleRef.current += delta * 8;
        moving = true;
      }
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, BASE_Y, pos.z);
      groupRef.current.rotation.y = facingRef.current;
    }

    const swing = moving ? Math.sin(walkCycleRef.current) * 0.6 : 0;
    if (legLRef.current) legLRef.current.rotation.x = swing;
    if (legRRef.current) legRRef.current.rotation.x = -swing;
    if (armLRef.current) armLRef.current.rotation.x = -swing;
    if (armRRef.current) armRRef.current.rotation.x = swing;

    if (moving && !wasMovingRef.current) audioEngine.startFootsteps();
    if (!moving && wasMovingRef.current) audioEngine.stopFootsteps();
    wasMovingRef.current = moving;

    // Proximity detection (only notify React on change)
    let nearest: BuildingId | null = null;
    let nearestDist = Infinity;
    BUILDINGS.forEach((b) => {
      const d = Math.hypot(pos.x - b.anchor[0], pos.z - b.anchor[1]);
      if (d < PROXIMITY_THRESHOLD && d < nearestDist) {
        nearestDist = d;
        nearest = b.id;
      }
    });
    if (nearest !== nearIdRef.current) {
      nearIdRef.current = nearest;
      onNearBuildingChange(nearest);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Head */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshLambertMaterial color={palette.skin} />
      </mesh>
      {/* Body */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.4]} />
        <meshLambertMaterial color={palette.teal} />
      </mesh>
      {/* Arms */}
      <mesh ref={armLRef} position={[-0.45, 0.65, 0]} castShadow>
        <boxGeometry args={[0.25, 0.55, 0.25]} />
        <meshLambertMaterial color={palette.fuchsia} />
      </mesh>
      <mesh ref={armRRef} position={[0.45, 0.65, 0]} castShadow>
        <boxGeometry args={[0.25, 0.55, 0.25]} />
        <meshLambertMaterial color={palette.fuchsia} />
      </mesh>
      {/* Legs */}
      <mesh ref={legLRef} position={[-0.17, 0.2, 0]} castShadow>
        <boxGeometry args={[0.25, 0.5, 0.25]} />
        <meshLambertMaterial color={palette.indigo} />
      </mesh>
      <mesh ref={legRRef} position={[0.17, 0.2, 0]} castShadow>
        <boxGeometry args={[0.25, 0.5, 0.25]} />
        <meshLambertMaterial color={palette.indigo} />
      </mesh>
    </group>
  );
}

function collides(x: number, z: number): boolean {
  return BUILDINGS.some((b) => {
    const d = Math.hypot(x - b.anchor[0], z - b.anchor[1]);
    return d < b.collisionRadius;
  });
}

function lerpAngle(from: number, to: number, t: number): number {
  let diff = to - from;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * t;
}
