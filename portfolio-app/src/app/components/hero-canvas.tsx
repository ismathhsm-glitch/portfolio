"use client";

import { MeshDistortMaterial } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import type { Mesh } from "three";

type HeroCanvasProps = {
  isVisible: boolean;
};

function WaterGlassShape() {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.14;
    meshRef.current.rotation.x += delta * 0.035;
  });

  return (
    <mesh ref={meshRef} position={[1.65, 0, 0]} scale={1.16}>
      <icosahedronGeometry args={[1.3, 7]} />
      <MeshDistortMaterial
        color="#9cb8ff"
        distort={0.42}
        speed={1.25}
        roughness={0.08}
        metalness={0.08}
        transparent
        opacity={0.67}
      />
    </mesh>
  );
}

export default function HeroCanvas({ isVisible }: HeroCanvasProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 42 }}
      dpr={[1, 1.5]}
      frameloop={isVisible ? "always" : "never"}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      fallback={null}
    >
      <ambientLight intensity={0.9} />
      <directionalLight color="#d6e5ff" intensity={2} position={[-2, 3, 4]} />
      <pointLight color="#a18cff" intensity={1.5} position={[3, -1, 2]} />
      <Suspense fallback={null}>
        <WaterGlassShape />
      </Suspense>
    </Canvas>
  );
}
