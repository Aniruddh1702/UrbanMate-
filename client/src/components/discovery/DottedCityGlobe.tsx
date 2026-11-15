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
  Sparkles,
  ArrowUpRight
} from 'lucide-react';

interface CityNode {
  id: string;
  name: string;
  category: 'campus' | 'housing' | 'transit' | 'food';
  coords: { x: number; y: number; z: number };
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

  const sphereDots = useMemo(() => {
    const dots: { x: number; y: number; z: number; id: number }[] = [];
    const numDots = 320;
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < numDots; i++) {
      const y = 1 - (i / (numDots - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;

      dots.push({ x, y, z, id: i });
    }
    return dots;
  }, []);

  useEffect(() => {
    if (!isAutoRotate) return;
    const interval = setInterval(() => {
      setRotation((prev) => ({
        x: prev.x,
        y: prev.y + 0.0035,
      }));
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotate]);

  const project = (point: { x: number; y: number; z: number }, radius: number, center: number) => {
    const cosY = Math.cos(rotation.y);
    const sinY = Math.sin(rotation.y);
    const x1 = point.x * cosY + point.z * sinY;
    const z1 = -point.x * sinY + point.z * cosY;

    const cosX = Math.cos(rotation.x);
    const sinX = Math.sin(rotation.x);
    const y2 = point.y * cosX - z1 * sinX;
    const z2 = point.y * sinX + z1 * cosX;

    const fov = 3.5;
    const scale = fov / (fov + z2);

    return {
      screenX: center + x1 * radius * scale,
      screenY: center - y2 * radius * scale,
      isFront: z2 > -0.2,
      depthScale: Math.max(0.2, (z2 + 1) / 2),
    };
  };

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
  const globeRadius = 120;
  const globeCenter = 150;

  const filteredNodes = nodes.filter((n) => activeCategory === 'all' || n.category === activeCategory);

  return (
    <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
      {/* Top Banner Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-skyBrand-50 pb-3.5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-skyBrand-100 text-skyBrand-700 border border-skyBrand-200">
              <Sparkles className="w-3 h-3 text-skyBrand-500" /> Interactive Spatial Matrix
            </span>
            <span className="text-[11px] text-navyText-400 font-medium hidden sm:inline">• Bengaluru Hotspots</span>
          </div>
          <h2 className="font-heading text-lg sm:text-xl font-bold text-navyText">
            Campus Geographical Discovery
          </h2>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-skyBrand-50/70 rounded-xl border border-skyBrand-100 w-fit">
          {[
            { id: 'all', label: 'All' },
            { id: 'campus', label: 'University' },
            { id: 'housing', label: 'Hostels' },
            { id: 'transit', label: 'Metro' },
            { id: 'food', label: 'Food' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                activeCategory === cat.id
                  ? 'bg-skyBrand-500 text-white shadow-xs'
                  : 'text-navyText-600 hover:text-navyText hover:bg-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Spatial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* 3D Dotted Interactive Globe Visualizer */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative select-none py-2">
          <div 
            className="relative w-full max-w-[300px] aspect-square cursor-grab active:cursor-grabbing flex items-center justify-center"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <svg viewBox="0 0 300 300" className="w-full h-full overflow-visible">
              <defs>
                <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0066F5" stopOpacity="0.10" />
                  <stop offset="70%" stopColor="#7B7EF6" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="arcLine" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0066F5" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#7B7EF6" stopOpacity="0.2" />
                </linearGradient>
              </defs>

              <circle cx={globeCenter} cy={globeCenter} r={globeRadius} fill="url(#globeGlow)" />
              <circle cx={globeCenter} cy={globeCenter} r={globeRadius} stroke="#E2EEFD" strokeWidth="1" fill="none" opacity="0.8" />

              {/* Dotted Grid Matrix */}
              {sphereDots.map((dot) => {
                const proj = project(dot, globeRadius, globeCenter);
                if (!proj.isFront) return null;
                return (
                  <circle
                    key={dot.id}
                    cx={proj.screenX}
                    cy={proj.screenY}
                    r={Math.max(0.7, 1.5 * proj.depthScale)}
                    fill="#3B82F6"
                    opacity={0.15 + 0.65 * proj.depthScale}
                  />
                );
              })}

              {/* Connecting Arcs */}
              {(() => {
                const campusNode = nodes[0];
                const campusProj = project(campusNode.coords, globeRadius, globeCenter);
                if (!campusProj.isFront) return null;

                return nodes.slice(1).map((targetNode) => {
                  const targetProj = project(targetNode.coords, globeRadius, globeCenter);
                  if (!targetProj.isFront) return null;

                  const midX = (campusProj.screenX + targetProj.screenX) / 2;
                  const midY = (campusProj.screenY + targetProj.screenY) / 2 - 20;

                  return (
                    <path
                      key={`arc-${targetNode.id}`}
                      d={`M ${campusProj.screenX} ${campusProj.screenY} Q ${midX} ${midY} ${targetProj.screenX} ${targetProj.screenY}`}
                      fill="none"
                      stroke="url(#arcLine)"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                  );
                });
              })()}

              {/* Node Pins */}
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
                    {isSelected && (
                      <circle
                        r="14"
                        fill={node.color}
                        opacity="0.25"
                        className="pulse-ring-active"
                      />
                    )}

                    <circle
                      r={isSelected ? 9 : 6}
                      fill={node.color}
                      className="transition-all duration-200"
                    />
                    <circle
                      r={isSelected ? 4.5 : 3}
                      fill="#FFFFFF"
                    />

                    <text
                      y={-11}
                      textAnchor="middle"
                      fill="#0A1A2F"
                      fontSize="9"
                      fontWeight="700"
                      className="pointer-events-none drop-shadow-xs"
                    >
                      {node.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Rotation Toggle */}
            <div className="absolute bottom-0 right-0 flex items-center gap-1 bg-white/95 px-2.5 py-1 rounded-full border border-skyBrand-200 shadow-xs text-[10px] text-navyText-600 font-bold">
              <button
                onClick={() => setIsAutoRotate(!isAutoRotate)}
                className="flex items-center gap-1 hover:text-skyBrand-500"
              >
                <RotateCw className={`w-3 h-3 ${isAutoRotate ? 'animate-spin' : ''}`} />
                <span>{isAutoRotate ? 'Rotating' : 'Paused'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected Node Details Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-skyBrand-50/60 to-white p-4 sm:p-5 rounded-2xl border border-skyBrand-100 space-y-3">
          <div className="flex items-center justify-between">
            <span 
              className="px-2 py-0.5 rounded-full text-[9px] text-white font-extrabold uppercase tracking-wide"
              style={{ backgroundColor: activeNode.color }}
            >
              {activeNode.category}
            </span>
            <span className="text-[11px] font-bold text-skyBrand-600 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Verified Landmark
            </span>
          </div>

          <div>
            <h3 className="font-heading text-base font-bold text-navyText leading-snug">
              {activeNode.name}
            </h3>
            <p className="text-xs text-navyText-500 font-medium">
              {activeNode.subtitle}
            </p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-skyBrand-100/80 space-y-0.5 shadow-xs">
            <span className="text-[9px] uppercase font-bold text-skyBrand-600 tracking-wider block">
              {activeNode.title}
            </span>
            <span className="text-xs font-semibold text-navyText block font-mono">
              {activeNode.stats}
            </span>
          </div>

          <div className="pt-1">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(activeNode.name + ' Bengaluru')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-skyBrand-500 text-white rounded-xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-xs"
            >
              <span>View Location on Map</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
