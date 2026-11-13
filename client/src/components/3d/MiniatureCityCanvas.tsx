'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Text } from '@react-three/drei';
import * as THREE from 'three';

// Building representation
const Building = ({
  position,
  size,
  color,
  label,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  label?: string;
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <group position={position}>
      <mesh ref={meshRef} castShadow receiveShadow position={[0, size[1] / 2, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Roof accent */}
      <mesh position={[0, size[1] + 0.05, 0]}>
        <boxGeometry args={[size[0] * 0.9, 0.1, size[2] * 0.9]} />
        <meshStandardMaterial color="#E06D3B" roughness={0.5} />
      </mesh>
      {label && (
        <Text
          position={[0, size[1] + 0.8, 0]}
          fontSize={0.32}
          color="#1A1A1A"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      )}
    </group>
  );
};

// Floating Location Pin
const LocationPin = ({
  position,
  color,
  title,
}: {
  position: [number, number, number];
  color: string;
  title: string;
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.8;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8} position={position}>
      <group ref={groupRef}>
        <mesh position={[0, 0.5, 0]}>
          <octahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
        </mesh>
        <Text
          position={[0, 1.1, 0]}
          fontSize={0.28}
          color="#0D4744"
          anchorX="center"
          anchorY="middle"
        >
          {title}
        </Text>
      </group>
    </Float>
  );
};

// Ground and street grid
const CityGround = () => {
  return (
    <group>
      {/* Main Baseplate */}
      <mesh receiveShadow position={[0, -0.1, 0]}>
        <cylinderGeometry args={[7, 7, 0.2, 48]} />
        <meshStandardMaterial color="#ECE6DA" roughness={0.7} />
      </mesh>

      {/* Street transit lines */}
      <mesh receiveShadow position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.35, 64]} />
        <meshBasicMaterial color="#0D4744" opacity={0.6} transparent />
      </mesh>

      {/* Inner campus green patch */}
      <mesh receiveShadow position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 32]} />
        <meshStandardMaterial color="#D1CCC0" roughness={0.8} />
      </mesh>
    </group>
  );
};

// 2D Graceful Fallback
export const CanvasFallback = () => (
  <div className="w-full h-full flex flex-col items-center justify-center bg-sand-light rounded-3xl border border-sand p-8 text-center">
    <div className="w-16 h-16 rounded-2xl bg-teal-deep text-ivory-100 flex items-center justify-center font-bold text-xl mb-4 shadow-spatial">
      UM
    </div>
    <h3 className="text-xl font-bold text-charcoal-500 mb-2">Interactive Student City Hub</h3>
    <p className="text-sm text-charcoal-200 max-w-sm">
      Explore verified student accommodations and campus transit zones in 3D.
    </p>
  </div>
);

export default function MiniatureCityCanvas() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <CanvasFallback />;
  }

  return (
    <div className="w-full h-[450px] lg:h-[550px] relative rounded-3xl overflow-hidden bg-ivory-100 border border-sand shadow-spatial">
      <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-ivory-100/90 backdrop-blur border border-sand text-xs font-medium text-teal-deep flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-accent-orange animate-pulse" />
        Interactive 3D Miniature Campus Block • Drag to inspect
      </div>

      <Canvas
        shadows
        camera={{ position: [6, 6, 7], fov: 38 }}
        fallback={<CanvasFallback />}
      >
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[8, 12, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <hemisphereLight intensity={0.4} groundColor="#DFD8C8" />

        <CityGround />

        {/* Central College Campus */}
        <Building
          position={[0, 0, 0]}
          size={[2, 1.8, 2]}
          color="#0D4744"
          label="College Campus"
        />

        {/* Verified Student PGs & Hostels */}
        <Building
          position={[-2.8, 0, -1.2]}
          size={[1.2, 2.6, 1.4]}
          color="#242424"
          label="North Campus PG"
        />
        <Building
          position={[2.4, 0, -1.8]}
          size={[1.3, 2.2, 1.2]}
          color="#3A3A3A"
          label="Girls Student Hostel"
        />
        <Building
          position={[-1.8, 0, 2.2]}
          size={[1.4, 1.9, 1.2]}
          color="#1A1A1A"
          label="Shared Flat"
        />
        <Building
          position={[2.2, 0, 1.8]}
          size={[1.2, 2.4, 1.3]}
          color="#2E2E2E"
          label="Co-Ed PG"
        />

        {/* Floating Pins */}
        <LocationPin
          position={[-2.8, 3.2, -1.2]}
          color="#E06D3B"
          title="₹10.5k/mo"
        />
        <LocationPin
          position={[2.4, 2.8, -1.8]}
          color="#135E5B"
          title="Verified"
        />
        <LocationPin
          position={[0, 2.5, 0]}
          color="#0D4744"
          title="Campus Gate"
        />

        <OrbitControls
          enableZoom={false}
          maxPolarAngle={Math.PI / 2.3}
          minPolarAngle={Math.PI / 6}
          dampingFactor={0.05}
          autoRotate
          autoRotateSpeed={0.8}
        />
      </Canvas>
    </div>
  );
}

