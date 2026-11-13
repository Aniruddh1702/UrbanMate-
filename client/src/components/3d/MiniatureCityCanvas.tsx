'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  Building2,
  Compass,
  MapPin,
  ShieldCheck,
  Train,
  Sparkles,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  ExternalLink,
  X,
} from 'lucide-react';

export interface CampusPOI {
  id: string;
  name: string;
  category: 'campus' | 'pg' | 'hostel' | 'flat' | 'transit' | 'food' | 'service';
  position: [number, number, number];
  size: [number, number, number];
  distanceToCampus: string;
  priceNote: string;
  rating: number;
  tags: string[];
  description: string;
  color: string;
  accentColor: string;
}

const CAMPUS_POIS: CampusPOI[] = [
  {
    id: 'central-campus',
    name: 'University Main Hall & Library',
    category: 'campus',
    position: [0, 0, 0],
    size: [2.4, 2.2, 2.2],
    distanceToCampus: 'Central Landmark',
    priceNote: 'Campus Core',
    rating: 4.9,
    tags: ['Gate 1', 'Main Library', 'Auditorium', 'Wi-Fi Zone'],
    description: 'Central academic complex with 24/7 digital library, faculty offices, and direct student transit access.',
    color: '#0D4744',
    accentColor: '#E06D3B',
  },
  {
    id: 'poi-cambridge-pg',
    name: 'Stanza - Cambridge House',
    category: 'pg',
    position: [-2.9, 0, -1.3],
    size: [1.5, 3.2, 1.6],
    distanceToCampus: '250m • 3 min walk to Gate 2',
    priceNote: '₹11,000/mo (Meals incl.)',
    rating: 4.8,
    tags: ['Biometric', '300 Mbps Wi-Fi', '3x Meals', 'Study Room'],
    description: 'Premium student co-living with silent study halls, chef-curated meals, and biometric entry.',
    color: '#263238',
    accentColor: '#135E5B',
  },
  {
    id: 'poi-zolo-scholar',
    name: 'Zolo Scholar Boys Residency',
    category: 'hostel',
    position: [2.7, 0, -1.8],
    size: [1.6, 2.8, 1.5],
    distanceToCampus: '400m • 5 min walk to Campus',
    priceNote: '₹9,500/mo (Double Sharing)',
    rating: 4.6,
    tags: ['Boys Only', 'Power Backup', 'Gym', 'No Curfew'],
    description: 'Designed exclusively for university scholars. Equipped with gym facilities and 24/7 warden support.',
    color: '#37474F',
    accentColor: '#E06D3B',
  },
  {
    id: 'poi-saraswati-girls',
    name: 'Saraswati Girls Residency',
    category: 'hostel',
    position: [-2.2, 0, 2.2],
    size: [1.6, 2.4, 1.4],
    distanceToCampus: '350m • 4 min walk to Gate 1',
    priceNote: '₹10,500/mo (Triple & Double)',
    rating: 4.7,
    tags: ['Girls Only', 'CCTV 24/7', 'Home Cooked Food', 'Attached Washroom'],
    description: 'Verified student residency with dedicated security, in-house laundry, and night travel support.',
    color: '#2E3D3B',
    accentColor: '#E06D3B',
  },
  {
    id: 'poi-shared-flats',
    name: 'Green View Shared Student Flats',
    category: 'flat',
    position: [2.5, 0, 1.9],
    size: [1.5, 2.6, 1.5],
    distanceToCampus: '600m • 8 min walk / 2 min cycle',
    priceNote: '₹7,500/mo (Split rent)',
    rating: 4.5,
    tags: ['Independent Flat', 'Kitchen Included', 'Balcony', 'Zero Curfew'],
    description: 'Furnished 3BHK flats occupied by university seniors. Ideal for collaborative student living.',
    color: '#1E282D',
    accentColor: '#135E5B',
  },
  {
    id: 'poi-annapurna-tiffin',
    name: 'Annapurna Home Tiffin Kitchen',
    category: 'food',
    position: [-1.4, 0, -3.2],
    size: [1.3, 1.6, 1.3],
    distanceToCampus: '150m • Right beside Back Gate',
    priceNote: '₹3,200/mo (Lunch + Dinner)',
    rating: 4.8,
    tags: ['Home Cooked', 'Pure Veg', 'Free Delivery', 'Trial Box ₹120'],
    description: 'Family-run student kitchen preparing hygienic north and south Indian thalis with daily menu rotation.',
    color: '#3E2723',
    accentColor: '#E06D3B',
  },
  {
    id: 'poi-express-laundry',
    name: 'Campus Express Laundry & Care',
    category: 'service',
    position: [3.3, 0, 0.2],
    size: [1.2, 1.5, 1.2],
    distanceToCampus: '200m • College Cross Road',
    priceNote: '₹79/bag (Wash & Iron)',
    rating: 4.7,
    tags: ['Same Day Return', 'Hostel Pickup', 'Antiseptic Wash'],
    description: 'Quick student laundry service with dedicated hostel pickups, fold packaging, and stain treatment.',
    color: '#1A237E',
    accentColor: '#135E5B',
  },
  {
    id: 'poi-metro-transit',
    name: 'Campus Metro & Feeder Bus Bay',
    category: 'transit',
    position: [0, 0, 3.4],
    size: [1.8, 1.0, 1.2],
    distanceToCampus: 'Direct at South Gate',
    priceNote: '₹10–₹25 BMTC / Metro',
    rating: 4.9,
    tags: ['Purple Line Metro', 'Feeder Bus 342F', 'E-Rickshaw Stand'],
    description: 'Integrated transit interchange connecting North/South campus to central railway and downtown.',
    color: '#0D4744',
    accentColor: '#E06D3B',
  },
];

// Tree Component with stylized low-poly foliage
function StylizedTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Trunk */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.7, 8]} />
        <meshStandardMaterial color="#6D4C41" roughness={0.9} />
      </mesh>
      {/* Foliage Cone 1 */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <coneGeometry args={[0.5, 0.7, 7]} />
        <meshStandardMaterial color="#2E7D32" roughness={0.6} />
      </mesh>
      {/* Foliage Cone 2 */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <coneGeometry args={[0.38, 0.6, 7]} />
        <meshStandardMaterial color="#388E3C" roughness={0.6} />
      </mesh>
      {/* Foliage Tip */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <coneGeometry args={[0.24, 0.45, 7]} />
        <meshStandardMaterial color="#4CAF50" roughness={0.6} />
      </mesh>
    </group>
  );
}

// Streetlight Component with subtle emissive glow
function StreetLight({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Pole */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 1.5, 8]} />
        <meshStandardMaterial color="#455A64" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Horizontal arm */}
      <mesh position={[0.15, 1.45, 0]}>
        <boxGeometry args={[0.3, 0.03, 0.03]} />
        <meshStandardMaterial color="#455A64" />
      </mesh>
      {/* Lantern */}
      <mesh position={[0.28, 1.4, 0]}>
        <boxGeometry args={[0.08, 0.08, 0.08]} />
        <meshStandardMaterial color="#FFF9C4" emissive="#FFF59D" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

// Low-poly Campus Feeder Bus
function CampusFeederBus({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Bus Body */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[0.9, 0.35, 0.4]} />
        <meshStandardMaterial color="#0D4744" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Bus Roof Stripe */}
      <mesh position={[0, 0.43, 0]}>
        <boxGeometry args={[0.85, 0.04, 0.36]} />
        <meshStandardMaterial color="#E06D3B" roughness={0.4} />
      </mesh>
      {/* Windows */}
      <mesh position={[0, 0.3, 0.205]}>
        <planeGeometry args={[0.75, 0.12]} />
        <meshBasicMaterial color="#E0F2F1" />
      </mesh>
      <mesh position={[0, 0.3, -0.205]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.75, 0.12]} />
        <meshBasicMaterial color="#E0F2F1" />
      </mesh>
      {/* Wheels */}
      {[-0.3, 0.3].map((x) =>
        [-0.2, 0.2].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.08, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 12]} />
            <meshStandardMaterial color="#212121" roughness={0.9} />
          </mesh>
        ))
      )}
    </group>
  );
}

// Animated Campus Feeder Bus that circles the perimeter ring road
function AnimatedCampusShuttle() {
  const shuttleRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!shuttleRef.current) return;
    const t = state.clock.getElapsedTime() * 0.45;
    const radius = 3.65;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    shuttleRef.current.position.set(x, 0.05, z);
    shuttleRef.current.rotation.y = -t + Math.PI / 2;
  });

  return (
    <group ref={shuttleRef}>
      <CampusFeederBus position={[0, 0, 0]} />
      <pointLight position={[0.45, 0.25, 0]} color="#FFF9C4" intensity={0.8} distance={1.8} />
    </group>
  );
}

// Dynamic Camera Controller that smoothly flies to focused POIs
function CameraController({
  targetPoi,
  controlsRef,
}: {
  targetPoi: CampusPOI | null;
  controlsRef: React.RefObject<any>;
}) {
  useFrame((state, delta) => {
    if (!controlsRef.current) return;
    if (targetPoi) {
      const targetVec = new THREE.Vector3(
        targetPoi.position[0],
        targetPoi.position[1] + 0.6,
        targetPoi.position[2]
      );
      controlsRef.current.target.lerp(targetVec, delta * 3.5);

      const desiredPos = new THREE.Vector3(
        targetPoi.position[0] + 3.4,
        targetPoi.position[1] + 3.8,
        targetPoi.position[2] + 4.0
      );
      state.camera.position.lerp(desiredPos, delta * 3.0);
    } else {
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0.4, 0), delta * 2.0);
    }
    controlsRef.current.update();
  });
  return null;
}

// Animated Floating Campus Pin with Non-Mirrored HTML Badge
function POIPin({
  poi,
  isSelected,
  onClick,
}: {
  poi: CampusPOI;
  isSelected: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={[poi.position[0], poi.position[1] + poi.size[1], poi.position[2]]}>
      {/* Interactive Anchor Marker */}
      <Float speed={2.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <mesh
          position={[0, 0.4, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'default';
          }}
        >
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color={isSelected ? '#E06D3B' : hovered ? '#135E5B' : poi.accentColor}
            emissive={isSelected ? '#E06D3B' : poi.accentColor}
            emissiveIntensity={isSelected || hovered ? 0.9 : 0.4}
          />
        </mesh>

        {/* Crisp HTML Label - Never Mirrored! */}
        <Html
          center
          distanceFactor={11}
          position={[0, 0.95, 0]}
          style={{
            pointerEvents: 'auto',
            transform: 'translate3d(-50%, -100%, 0)',
            transition: 'all 0.2s ease-out',
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md transition-all whitespace-nowrap border ${
              isSelected
                ? 'bg-[#0D4744] text-white border-[#E06D3B] ring-2 ring-[#E06D3B]/40 scale-105'
                : hovered
                ? 'bg-[#135E5B] text-white border-white/60 scale-105'
                : 'bg-white/95 text-[#1A1A1A] border-[#E8E4DC] hover:border-[#0D4744]'
            }`}
          >
            {poi.category === 'campus' && <Building2 className="w-3 h-3 text-[#E06D3B]" />}
            {poi.category === 'transit' && <Train className="w-3 h-3 text-[#0D4744]" />}
            {(poi.category === 'pg' || poi.category === 'hostel' || poi.category === 'flat') && (
              <ShieldCheck className="w-3 h-3 text-[#0D4744]" />
            )}
            <span>{poi.name.split(' ')[0]}</span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-black/5 text-[#636363] font-medium">
              {poi.priceNote.split(' ')[0]}
            </span>
          </button>
        </Html>
      </Float>
    </group>
  );
}

// Architectural Building Mesh with Windows & Parapets
function CampusStructure({
  poi,
  isSelected,
  onClick,
}: {
  poi: CampusPOI;
  isSelected: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const [width, height, depth] = poi.size;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = isSelected ? 0.22 : hovered ? 0.14 : 0;
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      poi.position[1] + targetY,
      8,
      delta
    );
  });

  // Window grid generation
  const windowRows = Math.max(2, Math.floor(height * 2.2));
  const windowCols = Math.max(2, Math.floor(width * 2));

  return (
    <group
      ref={groupRef}
      position={poi.position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
    >
      {/* Base Podium / Foundation */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[width + 0.15, 0.1, depth + 0.15]} />
        <meshStandardMaterial color="#D1CCC0" roughness={0.8} />
      </mesh>

      {/* Main Structural Body */}
      <mesh position={[0, height / 2 + 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={poi.color}
          roughness={0.4}
          metalness={0.15}
          emissive={isSelected ? '#0D4744' : hovered ? '#135E5B' : '#000000'}
          emissiveIntensity={isSelected ? 0.35 : hovered ? 0.2 : 0}
        />
      </mesh>

      {/* Modern Roof Parapet / Terrace */}
      <mesh position={[0, height + 0.15, 0]} castShadow>
        <boxGeometry args={[width * 0.95, 0.12, depth * 0.95]} />
        <meshStandardMaterial color={poi.accentColor} roughness={0.5} />
      </mesh>

      {/* University Quad Clock Tower / Apex for Main Campus */}
      {poi.category === 'campus' && (
        <group position={[0, height + 0.5, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.8, 0.7]} />
            <meshStandardMaterial color="#0D4744" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.6, 0]} castShadow>
            <coneGeometry args={[0.48, 0.6, 4]} />
            <meshStandardMaterial color="#E06D3B" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Simulated Window Panes (Front & Back Faces) */}
      {Array.from({ length: windowRows }).map((_, rIdx) => {
        const yPos = 0.35 + (rIdx * (height - 0.5)) / (windowRows - 1);
        return Array.from({ length: windowCols }).map((_, cIdx) => {
          const xPos = -width / 2 + 0.2 + (cIdx * (width - 0.4)) / (windowCols - 1);
          return (
            <mesh key={`win-f-${rIdx}-${cIdx}`} position={[xPos, yPos, depth / 2 + 0.01]}>
              <planeGeometry args={[0.18, 0.22]} />
              <meshBasicMaterial color={hovered || isSelected ? '#FFE082' : '#E0F2F1'} />
            </mesh>
          );
        });
      })}

      {/* Entrance Door Canopy */}
      <mesh position={[0, 0.35, depth / 2 + 0.08]} castShadow>
        <boxGeometry args={[0.45, 0.04, 0.2]} />
        <meshStandardMaterial color="#E06D3B" />
      </mesh>
    </group>
  );
}

// Comprehensive Ground Platform with Roads, Courtyard, and Green Lawns
function DetailedCityPlatform() {
  return (
    <group position={[0, 0, 0]}>
      {/* Primary Circular Platform Slab */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[5.8, 6.0, 0.3, 64]} />
        <meshStandardMaterial color="#E8E4DC" roughness={0.7} />
      </mesh>

      {/* Central University Green Quadrangle */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.6, 3.6]} />
        <meshStandardMaterial color="#C8E6C9" roughness={0.9} />
      </mesh>

      {/* University Circular Fountain Base in Quad */}
      <mesh position={[0, 0.03, 1.4]} receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.08, 24]} />
        <meshStandardMaterial color="#B0BEC5" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.07, 1.4]}>
        <cylinderGeometry args={[0.36, 0.36, 0.02, 24]} />
        <meshStandardMaterial color="#4FC3F7" roughness={0.1} metalness={0.2} />
      </mesh>

      {/* Outer Asphalt Ring Road */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[3.8, 5.0, 64]} />
        <meshStandardMaterial color="#37474F" roughness={0.6} />
      </mesh>

      {/* Painted Dashed Street Transit Lines */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.38, 4.42, 64]} />
        <meshBasicMaterial color="#FFFFFF" opacity={0.75} transparent />
      </mesh>

      {/* Pedestrian Zebra Crossings */}
      {[-Math.PI / 2, 0, Math.PI / 2, Math.PI].map((angle, i) => (
        <group key={`cross-${i}`} rotation={[0, angle, 0]} position={[0, 0.016, 0]}>
          {[-0.2, -0.07, 0.06, 0.19].map((offset, j) => (
            <mesh key={`stripe-${j}`} position={[4.4, 0, offset]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.65, 0.07]} />
              <meshBasicMaterial color="#FFFFFF" opacity={0.9} transparent />
            </mesh>
          ))}
        </group>
      ))}

      {/* Tree Line Clusters around the perimeter */}
      {[
        [-3.6, 0, -2.6],
        [-3.8, 0, 0.2],
        [-3.6, 0, 2.8],
        [3.6, 0, -2.8],
        [3.8, 0, 0.2],
        [3.6, 0, 2.8],
        [-1.3, 0, -1.8],
        [1.3, 0, -1.8],
        [-1.4, 0, 1.4],
        [1.4, 0, 1.4],
      ].map((coords, i) => (
        <StylizedTree
          key={`tree-${i}`}
          position={coords as [number, number, number]}
          scale={0.8 + (i % 3) * 0.15}
        />
      ))}

      {/* Streetlights along ring road */}
      {[
        [-3.9, 0, -1.5, Math.PI / 3],
        [-3.9, 0, 1.5, (2 * Math.PI) / 3],
        [3.9, 0, -1.5, -Math.PI / 3],
        [3.9, 0, 1.5, -(2 * Math.PI) / 3],
        [0, 0, 4.9, 0],
      ].map(([x, y, z, rot], idx) => (
        <StreetLight
          key={`light-${idx}`}
          position={[x as number, y as number, z as number]}
          rotation={rot as number}
        />
      ))}

      {/* Campus Transit Feeder Bus */}
      <CampusFeederBus position={[-1.2, 0.01, 4.4]} rotation={-Math.PI / 8} />
    </group>
  );
}

// 2D Fallback for Low-Spec / Reduced-Motion
export const CanvasFallback = () => (
  <div className="w-full h-full flex flex-col items-center justify-center bg-[#F8F6F0] rounded-3xl border border-[#E8E4DC] p-8 text-center">
    <div className="w-14 h-14 rounded-2xl bg-[#0D4744] text-white flex items-center justify-center font-bold text-xl mb-3 shadow-lg">
      <Compass className="w-7 h-7 text-[#E06D3B]" />
    </div>
    <h3 className="text-lg font-bold text-[#1A1A1A] mb-1">Interactive Campus Block</h3>
    <p className="text-xs text-[#636363] max-w-sm">
      Verified student accommodations, campus libraries, and transit stations within walking distance.
    </p>
  </div>
);

export interface MiniatureCityCanvasProps {
  onSelectBuilding?: (poi: CampusPOI) => void;
  selectedBuildingId?: string | null;
  hideOverlayCard?: boolean;
  className?: string;
}

export default function MiniatureCityCanvas({
  onSelectBuilding,
  selectedBuildingId,
  hideOverlayCard = false,
  className = 'w-full h-[520px] lg:h-[600px]',
}: MiniatureCityCanvasProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedPoi, setSelectedPoi] = useState<CampusPOI | null>(CAMPUS_POIS[1]); // Default to Cambridge PG
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync external selection if provided
  useEffect(() => {
    if (selectedBuildingId) {
      const match = CAMPUS_POIS.find((p) => p.id === selectedBuildingId);
      if (match) {
        setSelectedPoi(match);
        setAutoRotate(false);
      }
    }
  }, [selectedBuildingId]);

  const handleSelectPoi = (poi: CampusPOI) => {
    setSelectedPoi(poi);
    setAutoRotate(false);
    onSelectBuilding?.(poi);
  };

  const handleResetCamera = () => {
    setSelectedPoi(null);
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const filteredPois = useMemo(() => {
    if (activeCategoryFilter === 'all') return CAMPUS_POIS;
    if (activeCategoryFilter === 'essentials') {
      return CAMPUS_POIS.filter((p) => p.category === 'food' || p.category === 'service');
    }
    return CAMPUS_POIS.filter((p) => p.category === activeCategoryFilter);
  }, [activeCategoryFilter]);

  if (!mounted) {
    return <CanvasFallback />;
  }

  return (
    <div className={`${className} relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#FAF8F3] via-[#F5F2EB] to-[#ECE7DC] border border-[#E8E4DC] shadow-2xl select-none`}>
      {/* Top Floating Header & Filter Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Title Tag */}
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E8E4DC] shadow-md text-xs font-bold text-[#1A1A1A]">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span>Interactive 3D Campus Block</span>
          <span className="text-[10px] text-[#636363] font-normal border-l border-[#E8E4DC] pl-2 hidden sm:inline">
            Spatial Relocation Simulator
          </span>
        </div>

        {/* Category Filters */}
        <div className="pointer-events-auto hidden sm:flex items-center gap-1 p-1 rounded-xl bg-white/90 backdrop-blur-md border border-[#E8E4DC] shadow-sm text-xs font-semibold">
          {[
            { id: 'all', label: 'All Layers' },
            { id: 'campus', label: 'Campus' },
            { id: 'pg', label: 'PGs' },
            { id: 'hostel', label: 'Hostels' },
            { id: 'essentials', label: 'Daily Essentials' },
            { id: 'transit', label: 'Transit' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategoryFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                activeCategoryFilter === tab.id
                  ? 'bg-[#0D4744] text-white shadow-sm'
                  : 'text-[#636363] hover:text-[#1A1A1A] hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 3D Viewport Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1 rounded-xl bg-white/90 backdrop-blur-md border border-[#E8E4DC] shadow-sm text-xs">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? 'Pause Rotation' : 'Auto Rotate'}
            className="p-1.5 rounded-lg text-[#1A1A1A] hover:bg-stone-100 transition"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5 text-[#0D4744]" /> : <Play className="w-3.5 h-3.5 text-[#E06D3B]" />}
          </button>
          <button
            onClick={handleResetCamera}
            title="Reset Camera & Center View"
            className="p-1.5 rounded-lg text-[#1A1A1A] hover:bg-stone-100 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Three.js R3F Canvas */}
      <Canvas
        shadows
        camera={{ position: [7.5, 6.5, 8.5], fov: 38 }}
        fallback={<CanvasFallback />}
      >
        <ambientLight intensity={0.8} />
        <directionalLight
          position={[10, 16, 8]}
          intensity={1.4}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={30}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        <hemisphereLight intensity={0.5} groundColor="#D7CCC8" color="#FFFFFF" />

        {/* City Ground Baseplate, Roads & Landscaping */}
        <DetailedCityPlatform />

        {/* Dynamic Animated Campus Shuttle Bus circling ring road */}
        <AnimatedCampusShuttle />

        {/* Smooth Camera Fly-To Lerp Controller */}
        <CameraController targetPoi={selectedPoi} controlsRef={controlsRef} />

        {/* Buildings and Structures */}
        {filteredPois.map((poi) => (
          <React.Fragment key={poi.id}>
            <CampusStructure
              poi={poi}
              isSelected={selectedPoi?.id === poi.id}
              onClick={() => handleSelectPoi(poi)}
            />
            <POIPin
              poi={poi}
              isSelected={selectedPoi?.id === poi.id}
              onClick={() => handleSelectPoi(poi)}
            />
          </React.Fragment>
        ))}

        {/* Orbit Controls with full Zoom & Smooth Damping */}
        <OrbitControls
          ref={controlsRef}
          enableZoom={true}
          minDistance={4.5}
          maxDistance={14.0}
          maxPolarAngle={Math.PI / 2.2}
          minPolarAngle={Math.PI / 7}
          dampingFactor={0.05}
          autoRotate={autoRotate}
          autoRotateSpeed={0.65}
        />
      </Canvas>

      {/* Bottom Information Inspector Card (if not suppressed by parent HUD) */}
      {!hideOverlayCard && selectedPoi && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-20 animate-fadeIn">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-[#E8E4DC] p-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0D4744]/10 text-[#0D4744] border border-[#0D4744]/20">
                    {selectedPoi.category}
                  </span>
                  <span className="text-xs text-amber-600 font-bold flex items-center gap-0.5">
                    ★ {selectedPoi.rating}
                  </span>
                  <span className="text-[11px] font-semibold text-[#0D4744]">
                    {selectedPoi.priceNote}
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-[#1A1A1A]">
                  {selectedPoi.name}
                </h4>
              </div>
              <button
                onClick={() => setSelectedPoi(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-[#636363] mb-3 leading-relaxed">
              {selectedPoi.description}
            </p>

            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#0D4744] mb-3">
              <MapPin className="w-3.5 h-3.5 text-[#E06D3B] shrink-0" />
              <span>{selectedPoi.distanceToCampus}</span>
            </div>

            {/* Tags Grid */}
            <div className="flex flex-wrap gap-1 mb-3">
              {selectedPoi.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#F5F2EB] text-[#2E2E2E]"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-2 pt-2 border-t border-[#E8E4DC]">
              <a
                href={selectedPoi.category === 'transit' ? '#transit' : '#accommodations'}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow transition"
              >
                <span>{selectedPoi.category === 'transit' ? 'Inspect Transit Routes' : 'View Verified PGs'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                onClick={() => {
                  const query = encodeURIComponent(`Tell me about ${selectedPoi.name} near campus and its budget options`);
                  window.dispatchEvent(new CustomEvent('open-ai-buddy', { detail: { prompt: query } }));
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#F5F2EB] hover:bg-[#E8E4DC] text-[#1A1A1A] text-xs font-bold transition"
              >
                <Sparkles className="w-3 h-3 text-[#E06D3B]" />
                <span>Ask Buddy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subdued Bottom Right Interaction Tip */}
      <div className="absolute bottom-4 right-4 z-10 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/80 backdrop-blur-sm border border-[#E8E4DC] text-[11px] font-medium text-[#636363]">
        <Compass className="w-3.5 h-3.5 text-[#0D4744]" />
        <span>Drag to rotate • Scroll to zoom • Click building to inspect</span>
      </div>
    </div>
  );
}
