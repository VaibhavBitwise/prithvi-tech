import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Environment } from "@react-three/drei";
import type * as THREE from "three";

function Tractor() {
  const tractorRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/placeholder.svg?height=200&width=200");

  useFrame((state) => {
    if (tractorRef.current) {
      tractorRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
  });

  return (
    <primitive
      ref={tractorRef}
      object={scene}
      scale={0.5}
      position={[0, -1, 0]}
    />
  );
}

export function AgriBgScene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <Tractor />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#4caf50" />
      </mesh>
      <Environment preset="sunset" />
    </>
  );
}
