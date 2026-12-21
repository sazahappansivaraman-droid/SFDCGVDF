import React, { Component, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const NexoraCoreMesh: React.FC = () => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const cubeClusterRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.28;
      outerRingRef.current.rotation.x += delta * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= delta * 0.42;
      innerRingRef.current.rotation.z -= delta * 0.15;
    }
    if (cubeClusterRef.current) {
      cubeClusterRef.current.rotation.y += delta * 0.22;
    }
  });

  return (
    <group>
      <Float speed={2.2} rotationIntensity={0.45} floatIntensity={0.8}>
        <mesh>
          <icosahedronGeometry args={[1.25, 1]} />
          <MeshDistortMaterial
            color="#D4AF37"
            emissive="#8C6D1F"
            emissiveIntensity={0.75}
            roughness={0.14}
            metalness={0.95}
            distort={0.2}
            speed={2.2}
          />
        </mesh>

        <mesh scale={1.36}>
          <icosahedronGeometry args={[1.25, 1]} />
          <meshStandardMaterial
            color="#FFD970"
            emissive="#F5C542"
            emissiveIntensity={0.5}
            wireframe
            transparent
            opacity={0.48}
          />
        </mesh>
      </Float>

      <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[2.35, 0.04, 16, 100]} />
        <meshStandardMaterial
          color="#FFD970"
          emissive="#F5C542"
          emissiveIntensity={1.15}
          metalness={0.95}
          roughness={0.15}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[-Math.PI / 4, 0.4, 0]}>
        <torusGeometry args={[1.95, 0.028, 16, 100]} />
        <meshStandardMaterial
          color="#B8860B"
          emissive="#D4AF37"
          emissiveIntensity={0.9}
          metalness={0.92}
          roughness={0.18}
          toneMapped={false}
        />
      </mesh>

      <group ref={cubeClusterRef}>
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2;
          const radius = 2.75;
          return (
            <Float key={idx} speed={1.5 + idx * 0.2} floatIntensity={0.4}>
              <mesh
                position={[
                  Math.cos(angle) * radius,
                  Math.sin(idx * 1.3) * 0.65,
                  Math.sin(angle) * radius,
                ]}
              >
                <octahedronGeometry args={[0.17, 0]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? '#FFD970' : '#B8860B'}
                  emissive={idx % 2 === 0 ? '#F5C542' : '#D4AF37'}
                  emissiveIntensity={0.95}
                  metalness={0.9}
                  roughness={0.15}
                />
              </mesh>
            </Float>
          );
        })}
      </group>

      <Sparkles count={75} scale={6.5} size={2.4} speed={0.4} color="#FFD970" />
    </group>
  );
};

const HeroFallback: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1B150A] via-[#090806] to-[#050505] border border-[#D4AF37]/30">
    <div className="w-44 h-44 rounded-full bg-gradient-to-tr from-[#B8860B] to-[#FFD970] opacity-30 blur-2xl animate-pulse" />
    <div className="absolute text-center px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[#FFD970]">
        NEXORA 3D Core Engine
      </p>
      <p className="text-xs text-amber-100/60 mt-1">Interactive Black &amp; Gold Viewport</p>
    </div>
  </div>
);

export const HeroScene3D: React.FC = () => {
  return (
    <div className="w-full h-[360px] sm:h-[430px] lg:h-[490px] relative rounded-3xl overflow-hidden border border-[#D4AF37]/35 bg-gradient-to-b from-[#141008] via-[#090805] to-[#050505] shadow-glow">
      <WebGLErrorBoundary fallback={<HeroFallback />}>
        <Suspense fallback={<HeroFallback />}>
          <Canvas camera={{ position: [0, 0.5, 6.2], fov: 45 }} dpr={[1, 1.75]}>
            <ambientLight intensity={0.45} />
            <pointLight position={[5, 5, 5]} intensity={3.2} color="#FFD970" />
            <pointLight position={[-5, -4, -3]} intensity={2.4} color="#B8860B" />
            <spotLight position={[0, 6, 2]} intensity={1.8} angle={0.5} color="#FFF3C4" />
            <NexoraCoreMesh />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.9} />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-amber-100/80">
        <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur border border-[#D4AF37]/25">
          Interactive 3D · Drag to Orbit
        </span>
        <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur border border-[#F5C542]/35 text-[#FFD970]">
          Gold WebGL Core
        </span>
      </div>
    </div>
  );
};
