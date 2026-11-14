'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Compass, 
  MapPin, 
  Navigation, 
  School, 
  Home, 
  Coffee, 
  Train, 
  ShieldCheck, 
  RotateCw, 
  ZoomIn, 
  Sparkles,
  Layers,
  ArrowUpRight,
  Eye
} from 'lucide-react';

interface CityNode {
  id: string;
  name: string;
  category: 'campus' | 'housing' | 'transit' | 'food';
  coords: { x: number; y: number; z: number }; // 3D coordinates on unit sphere
  title: string;
  subtitle: string;
  stats: string;
  color: string;
}

export default function DottedCityGlobe() {
  const [rotation, setRotation] = useState({ x: 0.25, y: -0.4 });
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node_1');
  const isDraggingRef = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Key Student Geographic Nodes in Bengaluru (projected onto spatial coordinates)
  const nodes: CityNode[] = [
    {
      id: 'node_1',
      name: 'Christ University Central Campus',
      category: 'campus',
      coords: { x: 0.05, y: -0.15, z: 0.98 },
      title: 'Collegiate Academic Anchor',
      subtitle: 'SG Palya / Hosur Main Road',
      stats: '18,500+ Active Scholars',
      color: '#0066F5',
    },
    {
      id: 'node_2',
      name: 'SG Palya & Tavarekere Student Hub',
      category: 'housing',
      coords: { x: 0.35, y: -0.1, z: 0.93 },
      title: 'Premier Verified Residences',
      subtitle: '350m Walk to Campus Gate',
      stats: '1,240+ Vetted Beds Available',
      color: '#0052C7',
    },
    {
      id: 'node_3',
      name: 'Dairy Circle Rapid Metro Terminal',
      category: 'transit',
      coords: { x: -0.28, y: -0.25, z: 0.92 },
      title: 'Namma Metro Transit Node',
      subtitle: 'Pink & Green Line Feeder',
      stats: 'Trains Every 6 Mins • ₹20 Fare',
      color: '#10B981',
    },
    {
      id: 'node_4',
      name: 'Koramangala 5th Block Cultural District',
      category: 'food',
      coords: { x: 0.42, y: 0.22, z: 0.88 },
      title: 'Student Cafes & Homestyle Messes',
      subtitle: '1.2 km from Hostels',
      stats: '85+ Student Discount Eateries',
      color: '#F45D82',
    },
    {
      id: 'node_5',
      name: 'Silk Board & BTM Layout Corridor',
      category: 'transit',
      coords: { x: 0.1, y: -0.52, z: 0.85 },
      title: 'BMTC Bus Interchange',
      subtitle: 'Outer Ring Road Link',
      stats: '42 Direct Bus Routes',
      color: '#7B7EF6',
    },
  ];

  // Generate mathematical 3D Dotted Globe Matrix (fibonacci sphere dots)
  const sphereDots = useMemo(() => {
    const dots: { x: number; y: number; z: number; id: number }[] = [];
    const numDots = 380;
    const phi = Math.PI * (3 - Math.sqrt(5)); // Golden ratio angle

    for (let i = 0; i < numDots; i++) {
      const y = 1 - (i / (numDots - 1)) * 2; // y goes from 1 to -1
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;

      dots.push({ x, y, z, id: i });
    }
    return dots;
  }, []);

  // Auto-rotation loop
  useEffect(() => {
    if (!isAutoRotate) return;
    const interval = setInterval(() => {
      setRotation((prev) => ({
        x: prev.x,
        y: prev.y + 0.004,
      }));
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotate]);

  // Project 3D Point to 2D Screen Coordinates with Perspective
  const project = (point: { x: number; y: number; z: number }, radius: number, center: number) => {
    // Rotate around Y-axis
    const cosY = Math.cos(rotation.y);
    const sinY = Math.sin(rotation.y);
    const x1 = point.x * cosY + point.z * sinY;
    const z1 = -point.x * sinY + point.z * cosY;

    // Rotate around X-axis
    const cosX = Math.cos(rotation.x);
    const sinX = Math.sin(rotation.x);
    const y2 = point.y * cosX - z1 * sinX;
    const z2 = point.y * sinX + z1 * cosX;

    // Perspective projection
    const fov = 3.5;
    const scale = fov / (fov + z2);

    return {
      screenX: center + x1 * radius * scale,
      screenY: center - y2 * radius * scale,
      isFront: z2 > -0.2,
      depthScale: Math.max(0.2, (z2 + 1) / 2),
    };
  };

  // Mouse drag handlers for manual 3D rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    setIsAutoRotate(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    setRotation((prev) => ({
      x: Math.max(-0.8, Math.min(0.8, prev.x - deltaY * 0.005)),
      y: prev.y + deltaX * 0.007,
    }));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const activeNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];
  const globeRadius = 145;
  const globeCenter = 175;

  const filteredNodes = nodes.filter((n) => activeCategory === 'all' || n.category === activeCategory);

  return (
    <div className="serko-surface p-6 sm:p-8 bg-gradient-to-br from-white via-skyBrand-50/40 to-lavenderBrand-50/30 overflow-hidden relative">
      {/* Top Banner Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="serko-pill bg-skyBrand-100 text-skyBrand-700 font-semibold border border-skyBrand-200">
              <Sparkles className="w-3.5 h-3.5 text-skyBrand-500" /> Bengaluru Campus Spatial Matrix
            </span>
            <span className="text-xs text-navyText-400 font-medium hidden sm:inline">• Live 3D Geographical Mesh</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navyText">
            Explore Your New Campus World
          </h2>
          <p className="text-xs sm:text-sm text-navyText-500 max-w-xl">
            Interactive spatial visualization connecting Christ University with verified student hostels, Namma Metro transit links, and dining corridors.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white/90 backdrop-blur-md rounded-2xl border border-skyBrand-100 shadow-sm">
          {[
            { id: 'all', label: 'All Hotspots' },
            { id: 'campus', label: 'University' },
            { id: 'housing', label: 'Residences' },
            { id: 'transit', label: 'Transit' },
            { id: 'food', label: 'Food & Cafes' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                activeCategory === cat.id
                  ? 'bg-skyBrand-500 text-white shadow-sm'
                  : 'text-navyText-600 hover:text-navyText hover:bg-skyBrand-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Spatial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* 3D Dotted Interactive Globe Visualizer */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative select-none">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute w-80 h-80 rounded-full bg-gradient-to-tr from-skyBrand-200/50 via-lavenderBrand-200/40 to-roseBrand-100/30 blur-3xl pointer-events-none" />

          {/* SVG Canvas for Dotted Sphere & Arcs */}
          <div 
            className="relative w-[350px] h-[350px] cursor-grab active:cursor-grabbing flex items-center justify-center"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <svg width="350" height="350" className="overflow-visible">
              <defs>
                {/* Radial Glow Gradient */}
                <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0066F5" stopOpacity="0.12" />
                  <stop offset="70%" stopColor="#7B7EF6" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>

                {/* Connection Arc Gradient */}
                <linearGradient id="arcLine" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0066F5" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#7B7EF6" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              {/* Back Sphere Atmosphere */}
              <circle cx={globeCenter} cy={globeCenter} r={globeRadius} fill="url(#globeGlow)" />
              <circle cx={globeCenter} cy={globeCenter} r={globeRadius} stroke="#E2EEFD" strokeWidth="1.5" fill="none" opacity="0.8" />

              {/* Mathematical Dotted Grid Matrix */}
              {sphereDots.map((dot) => {
                const proj = project(dot, globeRadius, globeCenter);
                if (!proj.isFront) return null; // cull back-facing dots
                return (
                  <circle
                    key={dot.id}
                    cx={proj.screenX}
                    cy={proj.screenY}
                    r={Math.max(0.8, 1.8 * proj.depthScale)}
                    fill="#3B82F6"
                    opacity={0.15 + 0.65 * proj.depthScale}
                  />
                );
              })}

              {/* Connecting Flight/Commute Arcs between Nodes */}
              {(() => {
                const campusNode = nodes[0];
                const campusProj = project(campusNode.coords, globeRadius, globeCenter);

                if (!campusProj.isFront) return null;

                return nodes.slice(1).map((targetNode) => {
                  const targetProj = project(targetNode.coords, globeRadius, globeCenter);
                  if (!targetProj.isFront) return null;

                  // Curved quadratic bezier arc
                  const midX = (campusProj.screenX + targetProj.screenX) / 2;
                  const midY = (campusProj.screenY + targetProj.screenY) / 2 - 25;

                  return (
                    <path
                      key={`arc-${targetNode.id}`}
                      d={`M ${campusProj.screenX} ${campusProj.screenY} Q ${midX} ${midY} ${targetProj.screenX} ${targetProj.screenY}`}
                      fill="none"
                      stroke="url(#arcLine)"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      className="animate-pulse"
                    />
                  );
                });
              })()}

              {/* Floating Illuminated Location Node Pins */}
              {filteredNodes.map((node) => {
                const proj = project(node.coords, globeRadius, globeCenter);
                if (!proj.isFront) return null;

                const isSelected = selectedNodeId === node.id;

                return (
                  <g 
                    key={node.id} 
                    transform={`translate(${proj.screenX}, ${proj.screenY})`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                    }}
                  >
                    {/* Animated Pulsing Ring */}
                    {isSelected && (
                      <circle
                        r="18"
                        fill={node.color}
                        opacity="0.25"
                        className="pulse-ring-active"
                      />
                    )}

                    {/* Outer Pin Halo */}
                    <circle
                      r={isSelected ? 11 : 8}
                      fill={node.color}
                      className="transition-all duration-200"
                    />
                    <circle
                      r={isSelected ? 6 : 4}
                      fill="#FFFFFF"
                    />

                    {/* Node Hover Label */}
                    <text
                      y={-14}
                      textAnchor="middle"
                      fill="#0A1A2F"
                      fontSize="10"
                      fontWeight="700"
                      className="pointer-events-none drop-shadow-sm"
                    >
                      {node.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Rotation Control Pill */}
            <div className="absolute bottom-1 right-2 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-skyBrand-200 shadow-sm text-[11px] text-navyText-600 font-semibold">
              <button
                onClick={() => setIsAutoRotate(!isAutoRotate)}
                className="flex items-center gap-1 hover:text-skyBrand-500"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isAutoRotate ? 'animate-spin' : ''}`} />
                <span>{isAutoRotate ? 'Rotating' : 'Paused'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected Node Inspection Dossier */}
        <div className="lg:col-span-5 bg-white/95 backdrop-blur-md p-6 rounded-3xl border border-skyBrand-100 shadow-sky-soft space-y-4">
          <div className="flex items-center justify-between">
            <span 
              className="serko-pill text-[11px] text-white font-bold"
              style={{ backgroundColor: activeNode.color }}
            >
              {activeNode.category.toUpperCase()} NODE
            </span>
            <span className="text-xs font-bold text-skyBrand-500 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Verified Zone
            </span>
          </div>

          <div>
            <h3 className="font-heading text-xl font-bold text-navyText mb-1">
              {activeNode.name}
            </h3>
            <p className="text-xs text-navyText-500 font-medium">
              {activeNode.subtitle}
            </p>
          </div>

          <div className="p-3.5 bg-skyBrand-50/70 rounded-2xl border border-skyBrand-100 space-y-1">
            <span className="text-[10px] uppercase font-bold text-skyBrand-700 tracking-wider block">
              {activeNode.title}
            </span>
            <span className="text-xs font-semibold text-navyText block">
              {activeNode.stats}
            </span>
          </div>

          {/* Quick Action Matrix for Selected Node */}
          <div className="pt-2 flex items-center gap-3">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(activeNode.name + ' Bengaluru')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-sm hover:shadow-sky-soft"
            >
              <span>Explore on Google Maps</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
