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
  ArrowUpRight,
  Clock,
  Zap
} from 'lucide-react';

interface CityNode {
  id: string;
  name: string;
  category: 'campus' | 'housing' | 'transit' | 'food';
  coords: { x: number; y: number; z: number };
  title: string;
  subtitle: string;
  stats: string;
  walkTime: string;
  rentRange: string;
  safetyScore: string;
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
      title: 'Academic Anchor & Main Gate 1 & 2',
      subtitle: 'SG Palya / Hosur Main Road',
      stats: '18,500+ Active Scholars',
      walkTime: '0 min (Campus Core)',
      rentRange: 'University Hostels',
      safetyScore: '99.9% Vetted',
      color: '#0066F5',
    },
    {
      id: 'node_2',
      name: 'SG Palya Main Boulevard',
      category: 'housing',
      coords: { x: 0.35, y: -0.1, z: 0.93 },
      title: 'Primary Student Quarters & Mess Row',
      subtitle: '300m Direct Walk to Campus Gate 2',
      stats: '850+ Vetted Beds',
      walkTime: '3 min walk',
      rentRange: '₹8,500 - ₹16,500',
      safetyScore: '99.4% Safe Zone',
      color: '#0052C7',
    },
    {
      id: 'node_3',
      name: 'Dairy Circle Rapid Metro Terminal',
      category: 'transit',
      coords: { x: -0.28, y: -0.25, z: 0.92 },
      title: 'Namma Metro Transit & Feeder Station',
      subtitle: 'Pink & Green Line Connectivity',
      stats: 'Trains Every 5 Mins',
      walkTime: '6 min via Feeder',
      rentRange: 'Metro Fare ₹20',
      safetyScore: '98.8% Protected',
      color: '#10B981',
    },
    {
      id: 'node_4',
      name: 'Tavarekere Scholar Hub & Lofts',
      category: 'housing',
      coords: { x: -0.15, y: 0.3, z: 0.94 },
      title: 'Executive Student Lofts & Cafes',
      subtitle: 'Koramangala 1st Block Border',
      stats: '620+ Modern Suites',
      walkTime: '7 min walk',
      rentRange: '₹9,500 - ₹18,000',
      safetyScore: '99.1% Safe Zone',
      color: '#0066F5',
    },
    {
      id: 'node_5',
      name: 'Koramangala 5th Block Cultural District',
      category: 'food',
      coords: { x: 0.45, y: 0.2, z: 0.87 },
      title: 'Student Reading Lounges & Cafes',
      subtitle: 'Jyoti Nivas College Corridor',
      stats: '75+ Student Cafes',
      walkTime: '12 min walk / 4 min auto',
      rentRange: 'Avg Meal ₹150',
      safetyScore: '99.5% Safe Zone',
      color: '#EC4899',
    },
  ];

  // Auto-rotation loop
  useEffect(() => {
    if (!isAutoRotate) return;
    const interval = setInterval(() => {
      setRotation((prev) => ({
        ...prev,
        y: prev.y + 0.005,
      }));
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotate]);

  // Generate sphere dots mathematically
  const sphereDots = useMemo(() => {
    const dots: { x: number; y: number; z: number }[] = [];
    const count = 450;
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;

      dots.push({ x, y, z });
    }
    return dots;
  }, []);

  // 3D rotation projection helper
  const project3D = (
    pos: { x: number; y: number; z: number },
    rot: { x: number; y: number },
    radius = 120
  ) => {
    const cosY = Math.cos(rot.y);
    const sinY = Math.sin(rot.y);
    const x1 = pos.x * cosY + pos.z * sinY;
    const z1 = -pos.x * sinY + pos.z * cosY;

    const cosX = Math.cos(rot.x);
    const sinX = Math.sin(rot.x);
    const y2 = pos.y * cosX - z1 * sinX;
    const z2 = pos.y * sinX + z1 * cosX;

    const scale = (z2 + 2) / 3;
    const projX = 150 + x1 * radius;
    const projY = 150 + y2 * radius;

    return {
      x: projX,
      y: projY,
      z: z2,
      scale,
      visible: z2 > -0.2,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    setIsAutoRotate(false);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;

    setRotation((prev) => ({
      x: Math.max(-0.9, Math.min(0.9, prev.x + deltaY * 0.006)),
      y: prev.y + deltaX * 0.006,
    }));

    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  const filteredNodes = useMemo(() => {
    if (activeCategory === 'all') return nodes;
    return nodes.filter((n) => n.category === activeCategory);
  }, [nodes, activeCategory]);

  return (
    <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-7 space-y-5">
      {/* Top Header & Zone Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-skyBrand-50 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-lg font-bold text-navyText">Interactive Campus Habitat Radar</h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-skyBrand-100 text-skyBrand-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live 3D Matrix
            </span>
          </div>
          <p className="text-xs text-navyText-400 font-medium">Spatial visualization of student quarters, metro feeds, and campus corridors</p>
        </div>

        {/* Hub Category Switcher */}
        <div className="flex items-center gap-1.5 bg-skyBrand-50/70 p-1 rounded-xl border border-skyBrand-100 self-start sm:self-auto overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeCategory === 'all'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText'
            }`}
          >
            All Zones
          </button>
          <button
            onClick={() => setActiveCategory('housing')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeCategory === 'housing'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText'
            }`}
          >
            Quarters
          </button>
          <button
            onClick={() => setActiveCategory('transit')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeCategory === 'transit'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText'
            }`}
          >
            Transit
          </button>
          <button
            onClick={() => setActiveCategory('food')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeCategory === 'food'
                ? 'bg-skyBrand-500 text-white shadow-xs'
                : 'text-navyText-600 hover:text-navyText'
            }`}
          >
            Cafes
          </button>
        </div>
      </div>

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Column: 3D Dotted Canvas (7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
          <div
            className="w-full max-w-[280px] sm:max-w-[320px] aspect-square relative cursor-grab active:cursor-grabbing select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-skyBrand-100/50 via-lavenderBrand-100/30 to-transparent blur-xl pointer-events-none" />

            <svg
              viewBox="0 0 300 300"
              className="w-full h-full overflow-visible"
            >
              {/* Core Orbital Ring */}
              <circle
                cx="150"
                cy="150"
                r="120"
                fill="none"
                stroke="#0066F5"
                strokeWidth="1"
                strokeDasharray="4 6"
                opacity="0.25"
              />

              {/* Sphere Mathematical Dots */}
              {sphereDots.map((dot, index) => {
                const projected = project3D(dot, rotation, 120);
                if (!projected.visible) return null;
                const opacity = Math.max(0.12, (projected.z + 1) / 2) * 0.45;
                const r = Math.max(0.7, projected.scale * 1.3);

                return (
                  <circle
                    key={index}
                    cx={projected.x}
                    cy={projected.y}
                    r={r}
                    fill="#0066F5"
                    opacity={opacity}
                  />
                );
              })}

              {/* Campus Landmark Nodes */}
              {filteredNodes.map((node) => {
                const projected = project3D(node.coords, rotation, 120);
                if (!projected.visible) return null;
                const isSelected = selectedNodeId === node.id;

                return (
                  <g
                    key={node.id}
                    className="cursor-pointer transition-all duration-150"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                    }}
                  >
                    {/* Pulsing ring for selected node */}
                    {isSelected && (
                      <circle
                        cx={projected.x}
                        cy={projected.y}
                        r="14"
                        fill="none"
                        stroke={node.color}
                        strokeWidth="2"
                        className="animate-ping"
                        opacity="0.4"
                      />
                    )}

                    {/* Node Circle */}
                    <circle
                      cx={projected.x}
                      cy={projected.y}
                      r={isSelected ? 7 : 5}
                      fill={node.color}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />

                    {/* Node Text Label */}
                    <text
                      x={projected.x + 9}
                      y={projected.y + 3}
                      fill="#0A1628"
                      fontSize="9"
                      fontWeight="bold"
                      className="pointer-events-none drop-shadow-sm"
                    >
                      {node.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive Hint & Auto-rotate Toggle */}
          <div className="flex items-center gap-3 pt-2 text-[11px] text-navyText-400 font-medium">
            <span>Drag to rotate 3D matrix</span>
            <span>•</span>
            <button
              onClick={() => setIsAutoRotate(!isAutoRotate)}
              className="text-skyBrand-600 font-bold hover:underline flex items-center gap-1"
            >
              <RotateCw className={`w-3 h-3 ${isAutoRotate ? 'animate-spin' : ''}`} />
              <span>{isAutoRotate ? 'Pause Rotation' : 'Resume Spin'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Selected Zone Spotlight Card (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 bg-gradient-to-br from-skyBrand-50/60 via-white to-skyBrand-50/30 rounded-2xl border border-skyBrand-100 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-white border border-skyBrand-100 text-skyBrand-700">
                Focal Zone Spotlight
              </span>
              <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> {selectedNode.safetyScore}
              </span>
            </div>

            <div>
              <h3 className="font-heading font-extrabold text-base text-navyText">
                {selectedNode.name}
              </h3>
              <p className="text-xs text-navyText-500 font-medium mt-0.5">
                {selectedNode.title}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 bg-white rounded-xl border border-skyBrand-100/70">
                <span className="text-[10px] text-navyText-400 font-medium block">Proximity to Gate</span>
                <span className="font-heading font-bold text-navyText flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3 text-skyBrand-500" />
                  {selectedNode.walkTime}
                </span>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-skyBrand-100/70">
                <span className="text-[10px] text-navyText-400 font-medium block">Rental Index</span>
                <span className="font-heading font-bold text-navyText flex items-center gap-1 mt-0.5">
                  <Zap className="w-3 h-3 text-amber-500" />
                  {selectedNode.rentRange}
                </span>
              </div>
            </div>

            <p className="text-xs text-navyText-500 font-medium leading-relaxed bg-white/80 p-2.5 rounded-xl border border-skyBrand-100/50">
              {selectedNode.subtitle}. Synchronized with active Christ University transit feeds and night safety patrols.
            </p>

            {/* Quick Switch Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {nodes.map((node) => (
                <button
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    selectedNodeId === node.id
                      ? 'bg-skyBrand-500 text-white shadow-xs'
                      : 'bg-white text-navyText-600 hover:bg-skyBrand-50 border border-skyBrand-100'
                  }`}
                >
                  {node.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
