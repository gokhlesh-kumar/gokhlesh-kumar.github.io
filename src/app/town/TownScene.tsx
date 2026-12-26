import * as THREE from "three";
import { Ground } from "./Ground";
import { Buildings } from "./Buildings";
import { Decor } from "./Decor";
import { Avatar } from "./Avatar";
import { CameraRig } from "./CameraRig";
import type { VoxelPalette } from "./palette";
import type { BuildingId } from "./types";

interface TownSceneProps {
  palette: VoxelPalette;
  isDark: boolean;
  positionRef: React.MutableRefObject<THREE.Vector3>;
  onNearBuildingChange: (id: BuildingId | null) => void;
}

export function TownScene({ palette, isDark, positionRef, onNearBuildingChange }: TownSceneProps) {
  return (
    <>
      <color attach="background" args={[palette.sky]} />
      <fog attach="fog" args={[palette.fog, 22, 48]} />
      <ambientLight color={palette.ambientColor} intensity={palette.ambientIntensity} />
      <directionalLight
        color={palette.sunColor}
        intensity={palette.sunIntensity}
        position={[10, 18, 6]}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {isDark && <Stars />}

      <Ground palette={palette} />
      <Buildings palette={palette} />
      <Decor palette={palette} />
      <Avatar positionRef={positionRef} onNearBuildingChange={onNearBuildingChange} palette={palette} />
      <CameraRig positionRef={positionRef} />
    </>
  );
}

function Stars() {
  const positions: number[] = [];
  for (let i = 0; i < 180; i++) {
    positions.push((Math.random() - 0.5) * 80, Math.random() * 30 + 10, (Math.random() - 0.5) * 80);
  }
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(positions), 3]}
        />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.3} sizeAttenuation />
    </points>
  );
}
