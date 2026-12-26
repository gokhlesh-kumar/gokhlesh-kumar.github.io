import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import * as THREE from "three";

const OFFSET = new THREE.Vector3(12, 14, 12);

interface CameraRigProps {
  positionRef: React.MutableRefObject<THREE.Vector3>;
}

export function CameraRig({ positionRef }: CameraRigProps) {
  const camRef = useRef<THREE.OrthographicCamera>(null);
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3());

  useFrame(() => {
    const target = positionRef.current;
    const desired = target.clone().add(OFFSET);
    camera.position.lerp(desired, 0.06);
    lookTarget.current.lerp(target, 0.08);
    camera.lookAt(lookTarget.current.x, lookTarget.current.y + 1, lookTarget.current.z);
  });

  return (
    <OrthographicCamera
      ref={camRef}
      makeDefault
      zoom={34}
      position={[12, 14, 12]}
      near={0.1}
      far={100}
    />
  );
}
