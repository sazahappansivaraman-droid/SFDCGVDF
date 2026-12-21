import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Grid, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

export type ShowcaseModelId = 'exo-unit' | 'citadel-env' | 'energy-blade';
export type AnimationPreset = 'idle' | 'combat' | 'hover';
export type LightingPreset = 'cyber' | 'solar' | 'moonlight';

interface ModelProps {
  wireframe: boolean;
  animState: AnimationPreset;
}

const ExoUnitCharacter: React.FC<ModelProps> = ({ wireframe, animState }) => {
  const rootRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      if (animState === 'hover') {
        rootRef.current.position.y = Math.sin(t * 2.8) * 0.28 + 0.35;
        rootRef.current.rotation.y = Math.sin(t * 0.7) * 0.25;
      } else if (animState === 'combat') {
        rootRef.current.position.y = Math.abs(Math.sin(t * 4)) * 0.08;
        rootRef.current.rotation.y = Math.sin(t * 1.8) * 0.45;
      } else {
        rootRef.current.position.y = Math.sin(t * 1.6) * 0.06;
        rootRef.current.rotation.y = Math.sin(t * 0.5) * 0.12;
      }
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (animState === 'combat') {
        leftArmRef.current.rotation.x = -0.9 + Math.sin(t * 5) * 0.2;
        rightArmRef.current.rotation.x = -1.1 + Math.cos(t * 5) * 0.25;
      } else {
        leftArmRef.current.rotation.x = Math.sin(t * 1.5) * 0.12;
        rightArmRef.current.rotation.x = -Math.sin(t * 1.5) * 0.12;
      }
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 1.2;
    }
  });

  const armorMat = {
    color: '#17130C',
    metalness: 0.88,
    roughness: 0.22,
    wireframe,
  };
  const neonMat = {
    color: '#FFD970',
    emissive: '#F5C542',
    emissiveIntensity: 1.15,
    wireframe,
  };
  const purpleMat = {
    color: '#D4AF37',
    emissive: '#B8860B',
    emissiveIntensity: 0.75,
    wireframe,
  };

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Torso */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.92, 1.05, 0.54]} />
        <meshStandardMaterial {...armorMat} />
      </mesh>
      {/* Chest Core */}
      <mesh position={[0, 1.3, 0.28]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial {...neonMat} />
      </mesh>
      {/* Shoulder Pads */}
      <mesh position={[-0.68, 1.55, 0]}>
        <boxGeometry args={[0.38, 0.34, 0.5]} />
        <meshStandardMaterial {...purpleMat} />
      </mesh>
      <mesh position={[0.68, 1.55, 0]}>
        <boxGeometry args={[0.38, 0.34, 0.5]} />
        <meshStandardMaterial {...purpleMat} />
      </mesh>
      {/* Head / Visor */}
      <group position={[0, 2.02, 0]}>
        <mesh>
          <boxGeometry args={[0.52, 0.48, 0.52]} />
          <meshStandardMaterial {...armorMat} />
        </mesh>
        <mesh position={[0, 0.03, 0.27]}>
          <boxGeometry args={[0.42, 0.14, 0.06]} />
          <meshStandardMaterial {...neonMat} />
        </mesh>
      </group>
      {/* Back Energy Halo */}
      <mesh ref={haloRef} position={[0, 1.45, -0.4]}>
        <torusGeometry args={[0.55, 0.04, 12, 48]} />
        <meshStandardMaterial {...neonMat} />
      </mesh>
      {/* Arms */}
      <group ref={leftArmRef} position={[-0.7, 1.35, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <capsuleGeometry args={[0.14, 0.55, 6, 12]} />
          <meshStandardMaterial {...armorMat} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.7, 1.35, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <capsuleGeometry args={[0.14, 0.55, 6, 12]} />
          <meshStandardMaterial {...armorMat} />
        </mesh>
        {/* Forearm Energy Blade */}
        <mesh position={[0, -0.68, 0.38]} rotation={[Math.PI / 3, 0, 0]}>
          <coneGeometry args={[0.08, 0.72, 4]} />
          <meshStandardMaterial {...neonMat} />
        </mesh>
      </group>
      {/* Legs */}
      <mesh position={[-0.26, 0.35, 0]}>
        <capsuleGeometry args={[0.16, 0.68, 6, 12]} />
        <meshStandardMaterial {...armorMat} />
      </mesh>
      <mesh position={[0.26, 0.35, 0]}>
        <capsuleGeometry args={[0.16, 0.68, 6, 12]} />
        <meshStandardMaterial {...armorMat} />
      </mesh>
      {/* Base Pedestal */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[1.1, 1.25, 0.14, 32]} />
        <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.2} wireframe={wireframe} />
      </mesh>
    </group>
  );
};

const CitadelEnvironment: React.FC<ModelProps> = ({ wireframe, animState }) => {
  const portalRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const speed = animState === 'combat' ? 2.6 : animState === 'hover' ? 1.5 : 0.7;
    if (portalRef.current) portalRef.current.rotation.z = t * speed;
    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.9;
      crystalRef.current.position.y = 1.65 + Math.sin(t * 2) * 0.15;
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      {/* Main Arena Island */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[2.6, 2.1, 0.45, 8]} />
        <meshStandardMaterial color="#15192B" metalness={0.75} roughness={0.35} wireframe={wireframe} />
      </mesh>
      {/* Energy Conduit Ring */}
      <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.0, 0.04, 12, 48]} />
        <meshStandardMaterial
          color="#FFD970"
          emissive="#F5C542"
          emissiveIntensity={1.1}
          wireframe={wireframe}
        />
      </mesh>
      {/* Portal Arch */}
      <mesh ref={portalRef} position={[0, 1.65, -0.8]}>
        <torusGeometry args={[1.05, 0.08, 16, 48]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#B8860B"
          emissiveIntensity={1.15}
          wireframe={wireframe}
        />
      </mesh>
      {/* Floating Monolith Crystal */}
      <mesh ref={crystalRef} position={[0, 1.65, -0.8]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color="#FFF1C1"
          emissive="#FFD970"
          emissiveIntensity={1.35}
          metalness={0.5}
          roughness={0.1}
          wireframe={wireframe}
        />
      </mesh>
      {/* Modular Cover Pillars */}
      {[
        [-1.4, 0.65, 0.9],
        [1.4, 0.65, 0.9],
        [-1.6, 0.8, -0.7],
        [1.6, 0.8, -0.7],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.45, y * 1.4, 0.45]} />
          <meshStandardMaterial color="#232946" metalness={0.7} roughness={0.3} wireframe={wireframe} />
        </mesh>
      ))}
      <Sparkles count={45} scale={5} size={2} speed={0.4} color="#FFD970" />
    </group>
  );
};

const EnergyBladeProp: React.FC<ModelProps> = ({ wireframe, animState }) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * (animState === 'combat' ? 1.8 : 0.6);
      groupRef.current.position.y = 0.8 + Math.sin(t * 2.2) * 0.14;
    }
  });

  return (
    <Float speed={2} floatIntensity={0.4}>
      <group ref={groupRef} rotation={[0, 0, -0.25]}>
        {/* Hilt */}
        <mesh position={[0, -0.9, 0]}>
          <cylinderGeometry args={[0.09, 0.11, 0.75, 16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.9} roughness={0.2} wireframe={wireframe} />
        </mesh>
        {/* Crossguard */}
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[0.85, 0.14, 0.22]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#6D28D9"
            emissiveIntensity={0.9}
            metalness={0.85}
            wireframe={wireframe}
          />
        </mesh>
        {/* Blade */}
        <mesh position={[0, 0.75, 0]}>
          <coneGeometry args={[0.18, 2.4, 4]} />
          <meshStandardMaterial
            color="#00D4FF"
            emissive="#00D4FF"
            emissiveIntensity={1.2}
            metalness={0.5}
            roughness={0.1}
            wireframe={wireframe}
          />
        </mesh>
      </group>
    </Float>
  );
};

export const ShowcaseViewer3D: React.FC<{
  modelId: ShowcaseModelId;
  wireframe: boolean;
  autoRotate: boolean;
  animState: AnimationPreset;
  lighting: LightingPreset;
}> = ({ modelId, wireframe, autoRotate, animState, lighting }) => {
  const lights = {
    cyber: { p1: '#FFD970', p2: '#B8860B', amb: 0.45 },
    solar: { p1: '#F59E0B', p2: '#D4AF37', amb: 0.55 },
    moonlight: { p1: '#FFF3C4', p2: '#8C6D1F', amb: 0.35 },
  }[lighting];

  return (
    <div className="w-full h-[420px] sm:h-[500px] rounded-3xl overflow-hidden border border-[#D4AF37]/35 bg-gradient-to-b from-[#141008] to-[#050505] relative">
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
            Loading 3D Asset Scene...
          </div>
        }
      >
        <Canvas camera={{ position: [3.2, 2.4, 4.6], fov: 45 }} dpr={[1, 1.75]}>
          <ambientLight intensity={lights.amb} />
          <pointLight position={[4, 5, 4]} intensity={2.6} color={lights.p1} />
          <pointLight position={[-4, 2, -4]} intensity={2.2} color={lights.p2} />
          <directionalLight position={[0, 6, 3]} intensity={1.1} />

          {modelId === 'exo-unit' && (
            <ExoUnitCharacter wireframe={wireframe} animState={animState} />
          )}
          {modelId === 'citadel-env' && (
            <CitadelEnvironment wireframe={wireframe} animState={animState} />
          )}
          {modelId === 'energy-blade' && (
            <EnergyBladeProp wireframe={wireframe} animState={animState} />
          )}

          <Grid
            position={[0, -0.55, 0]}
            args={[14, 14]}
            cellColor="#3B311B"
            sectionColor="#D4AF37"
            fadeDistance={12}
          />
          <ContactShadows position={[0, -0.54, 0]} opacity={0.45} scale={8} blur={2} />
          <OrbitControls
            enableDamping
            dampingFactor={0.08}
            autoRotate={autoRotate}
            autoRotateSpeed={1.2}
            minDistance={2.2}
            maxDistance={9}
          />
        </Canvas>
      </Suspense>

      <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2">
        <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-black/60 text-cyan-300 border border-cyan-400/25">
          Drag to Rotate · Scroll to Zoom
        </span>
        {wireframe && (
          <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-purple-950/80 text-purple-200 border border-purple-400/30">
            Wireframe Topology
          </span>
        )}
      </div>
    </div>
  );
};
