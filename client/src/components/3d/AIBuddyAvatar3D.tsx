'use client';

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

export type AICompanionState = 'idle' | 'listening' | 'thinking' | 'responding';

interface HolographicOrbProps {
  state: AICompanionState;
}

function HolographicOrb({ state }: HolographicOrbProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Generate particle positions
  const particleCount = 48;
  const particlePositions = React.useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.3 + Math.random() * 0.7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame((stateContext, delta) => {
    const t = stateContext.clock.getElapsedTime();

    // Determine speed and color dynamics based on state
    let speedMultiplier = 1.0;
    if (state === 'thinking') speedMultiplier = 3.2;
    if (state === 'responding') speedMultiplier = 2.0;
    if (state === 'listening') speedMultiplier = 1.5;

    // Core pulsing animation
    if (coreRef.current) {
      const pulse = Math.sin(t * 2.5 * speedMultiplier) * 0.08 + 1.0;
      coreRef.current.scale.set(pulse, pulse, pulse);
      coreRef.current.rotation.y += delta * 0.5 * speedMultiplier;
      coreRef.current.rotation.x += delta * 0.3 * speedMultiplier;
    }

    // Outer gyroscopic ring 1 (Teal primary)
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.9 * speedMultiplier;
      ring1Ref.current.rotation.y += delta * 0.6 * speedMultiplier;
    }

    // Outer gyroscopic ring 2 (Terracotta/Orange accent)
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y += delta * 1.1 * speedMultiplier;
      ring2Ref.current.rotation.z += delta * 0.7 * speedMultiplier;
    }

    // Outer ring 3 (Equatorial stabilizer)
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * 0.8 * speedMultiplier;
      ring3Ref.current.rotation.x += delta * 0.5 * speedMultiplier;
    }

    // Floating orbit particles
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.3 * speedMultiplier;
      particlesRef.current.rotation.x += delta * 0.2 * speedMultiplier;
    }
  });

  // Dynamic colors based on assistant state
  const isThinking = state === 'thinking';
  const isResponding = state === 'responding';

  const coreColor = isThinking ? '#E06D3B' : isResponding ? '#135E5B' : '#0D4744';
  const emissiveColor = isThinking ? '#FF7A45' : isResponding ? '#20B2AA' : '#1D7A76';
  const ringColor = isThinking ? '#FFA940' : '#E06D3B';

  return (
    <group>
      {/* Central Luminescent Energy Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.72, 2]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={emissiveColor}
          emissiveIntensity={isThinking ? 1.4 : 0.8}
          roughness={0.2}
          metalness={0.7}
          wireframe={isThinking}
        />
      </mesh>

      {/* Primary Gyroscopic Orbital Ring */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.15, 0.035, 16, 64]} />
        <meshStandardMaterial
          color="#0D4744"
          emissive="#1D7A76"
          emissiveIntensity={0.6}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* Secondary Accent Orbital Ring */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.35, 0.028, 16, 64]} />
        <meshStandardMaterial
          color={ringColor}
          emissive={ringColor}
          emissiveIntensity={isResponding ? 1.0 : 0.5}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* Tertiary Thin Stabilizer Ring */}
      <mesh ref={ring3Ref}>
        <torusGeometry args={[1.55, 0.02, 16, 64]} />
        <meshStandardMaterial
          color="#E8E4DC"
          emissive="#DFD8C8"
          emissiveIntensity={0.3}
          roughness={0.5}
          metalness={0.9}
        />
      </mesh>

      {/* Floating Constellation Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color={isThinking ? '#E06D3B' : '#20B2AA'}
          transparent
          opacity={0.75}
          sizeAttenuation
        />
      </points>

      {/* Ambient and local point light emanations */}
      <pointLight
        color={emissiveColor}
        intensity={isThinking ? 2.5 : 1.2}
        distance={4.0}
      />
    </group>
  );
}

export function AIBuddyAvatar3D({
  state = 'idle',
  className = 'w-24 h-24',
}: {
  state?: AICompanionState;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 3.8], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 6, 5]} intensity={1.2} />
        <directionalLight position={[-4, -3, -3]} intensity={0.4} color="#E06D3B" />
        <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.5}>
          <HolographicOrb state={state} />
        </Float>
      </Canvas>
    </div>
  );
}

