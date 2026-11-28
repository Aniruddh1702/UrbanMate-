'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Compass, 
  MapPin, 
  BookOpen, 
  Building2, 
  Home, 
  Library,
  ShieldCheck, 
  RotateCw, 
  Sparkles,
  Clock,
  CheckCircle2,
  Wifi,
  Users,
  Search,
  ArrowRight
} from 'lucide-react';

export interface CampusFacilityNode {
  id: string;
  name: string;
  category: 'hostel' | 'library';
  coords: { x: number; y: number; z: number };
  title: string;
  subtitle: string;
  location: string;
  walkTime: string;
  timingsOrCurfew: string;
  capacityOrCollection: string;
  safetyScore: string;
  color: string;
  tags: string[];
  features: string[];
  description: string;
}

const CAMPUS_FACILITIES: CampusFacilityNode[] = [
  {
    id: 'fac_central_lib',
    name: 'Central Archival & Digital Library',
    category: 'library',
    coords: { x: 0.05, y: -0.12, z: 0.98 },
    title: 'University Sovereign Knowledge & Research Repository',
    subtitle: 'Central Block, Levels 4, 5 & 6 (Near Main Quadrangle)',
    location: 'Central Academic Block',
    walkTime: '1 min walk from Main Quad',
    timingsOrCurfew: '8:00 AM – 9:30 PM (Biometric Entry)',
    capacityOrCollection: '250,000+ Books · JSTOR & EBSCO Stacks',
    safetyScore: '100% Monitored Zone',
    color: '#0066F5',
    tags: ['Quiet Research Pods', 'Digital Terminal Hub', 'Air-Conditioned', 'High-Speed Wi-Fi'],
    features: ['Individual study cubicles', 'Full JSTOR & Springer digital access', 'Thesis & archival section', 'Automated book issue kiosks'],
    description: 'The academic flagship of the university spanning three air-conditioned floors. Features 600+ individual reading desks, dedicated thesis research archives, and high-speed fiber-connected digital terminals.',
  },
  {
    id: 'fac_jonas_hall',
    name: 'Jonas Hall (Campus Girls Hostel)',
    category: 'hostel',
    coords: { x: -0.32, y: -0.18, z: 0.92 },
    title: 'On-Campus Premier Residence for Women',
    subtitle: 'South Quadrangle, Direct Walk to Academic Gate 2',
    location: 'South Campus Quadrangle',
    walkTime: '2 min walk to Lecture Blocks',
    timingsOrCurfew: '8:30 PM In-Time · 24/7 Guarded Gate',
    capacityOrCollection: '320 Vetted Beds (Double & Triple Sharing)',
    safetyScore: '99.9% Secure Perimeter',
    color: '#8B5CF6',
    tags: ['Women Residence', 'Attached Dining Mess', 'Solar Hot Water', 'Resident Sisters'],
    features: ['Attached hygienic dining mess', '24/7 biometric security and warden', 'Silent study hall on each floor', 'Backup generator & laundry'],
    description: 'A serene on-campus hall of residence for female students with lush garden walkways, nutritious dining options, biometric security turnstiles, and round-the-clock resident wardens.',
  },
  {
    id: 'fac_kuriakose_hall',
    name: 'St. Kuriakose Elias Hall (Boys Hostel)',
    category: 'hostel',
    coords: { x: 0.38, y: -0.08, z: 0.91 },
    title: 'University On-Campus Residence for Men',
    subtitle: 'Adjacent to University Sports Arena & Gate 3',
    location: 'Sports Enclave / Gate 3',
    walkTime: '3 min walk to Main Foyer',
    timingsOrCurfew: '9:00 PM In-Time · Biometric Access',
    capacityOrCollection: '450 Resident Beds (Single & Twin Rooms)',
    safetyScore: '99.8% Campus Security',
    color: '#10B981',
    tags: ['Men Residence', 'Gym Access', 'High-Speed LAN', 'Dedicated Study Room'],
    features: ['Direct access to university sports ground', 'High-speed LAN in every room', 'Resident sports gymnasium', 'On-campus health clinic doctor'],
    description: 'Premier collegiate men residence located right beside the athletic turf. Equipped with high-speed fiber LAN, dedicated quiet study rooms on each wing, indoor games, and round-the-clock medical care.',
  },
  {
    id: 'fac_law_lib',
    name: 'Knowledge Centre & Law Library (Block IV)',
    category: 'library',
    coords: { x: -0.18, y: 0.28, z: 0.94 },
    title: 'Specialised Legal & Jurisprudence Library',
    subtitle: 'Block IV, 2nd & 3rd Floors (School of Law & Business)',
    location: 'Block IV Academic Complex',
    walkTime: '2 min walk from Gate 1',
    timingsOrCurfew: '8:00 AM – 8:30 PM · Student ID Scan',
    capacityOrCollection: '75,000+ Legal Volumes · SCC & HeinOnline',
    safetyScore: '100% Monitored Zone',
    color: '#0066F5',
    tags: ['Moot Court Archives', 'Case Law Terminals', 'Audio-Visual Rooms', 'Bar Council Stacks'],
    features: ['SCC Online & Manupatra database stations', 'Sound-isolated moot preparation rooms', 'Complete law reports from 1950', 'Individual power study carrels'],
    description: 'Specialised academic library catering to law, management, and social sciences. Housing landmark Indian & Commonwealth law reports, digital research docks, and sound-treated moot team chambers.',
  },
  {
    id: 'fac_devadan_hall',
    name: 'Devadan Hall (Freshers Hostel)',
    category: 'hostel',
    coords: { x: 0.28, y: 0.25, z: 0.92 },
    title: 'Heritage Campus Dormitory for Undergraduates',
    subtitle: 'West Perimeter, Beside Football Turf & Canteen 2',
    location: 'West Campus Enclave',
    walkTime: '4 min walk to Main Foyer',
    timingsOrCurfew: '8:45 PM In-Time · Faculty Warden',
    capacityOrCollection: '220 Scholar Beds with Study Workspaces',
    safetyScore: '99.7% Security Patrolled',
    color: '#F59E0B',
    tags: ['Undergrad Men', 'Nutritious Mess', 'Solar Water', 'Recreation Room'],
    features: ['Veg & Non-Veg dining options', 'Regular faculty mentorship visits', 'Water purification plant on premises', 'Common multimedia recreation room'],
    description: 'Historic campus hall offering supportive, community-centered living for first-year undergraduate students. Managed directly by university faculty wardens with dedicated mentorship.',
  },
  {
    id: 'fac_pg_research_lib',
    name: 'K-Block PG & Research Library',
    category: 'library',
    coords: { x: -0.42, y: 0.12, z: 0.89 },
    title: 'Postgraduate & Doctoral Research Archives',
    subtitle: 'K-Block, 3rd Floor (Science & Engineering R&D Wing)',
    location: 'K-Block R&D Wing',
    walkTime: '3 min walk from Science Block',
    timingsOrCurfew: '8:30 AM – 8:00 PM · Scholar Badge Scan',
    capacityOrCollection: '40,000+ Research Theses & IEEE Journals',
    safetyScore: '100% Monitored Zone',
    color: '#0066F5',
    tags: ['Postgraduate Access', 'IEEE / Scopus Terminals', 'Thesis Repository', 'High-Speed Wi-Fi'],
    features: ['High-performance computing terminals', 'Access to Elsevier, IEEE, and Nature', 'Silent individual study pods', 'Printing and binding facility'],
    description: 'Focused academic enclave designed for Masters and PhD scholars. Provides authenticated access to high-impact international journals, statistical computing tools, and thesis preservation repositories.',
  },
  {
    id: 'fac_christ_residence',
    name: 'Christ Hall of Residence (Scholars Annex)',
    category: 'hostel',
    coords: { x: 0.15, y: -0.38, z: 0.90 },
    title: 'Modern Collegiate Residence for Senior Scholars',
    subtitle: 'North Wing Boulevard, Gate 1 Annex',
    location: 'North Campus Boulevard',
    walkTime: '2 min walk to Auditorium Block',
    timingsOrCurfew: '9:00 PM In-Time · Turnstile Access',
    capacityOrCollection: '180 Twin-Sharing Executive Rooms',
    safetyScore: '99.9% Perimeter Safe',
    color: '#8B5CF6',
    tags: ['Senior Scholars', 'Attached Cafe', 'High-Speed Wi-Fi', 'Biometric Access'],
    features: ['Executive dual-occupancy rooms with balconies', 'Attached campus cafe & cafeteria', 'Biometric turnstile check-in', 'Full generator power backup'],
    description: 'Modern campus residence tailored for senior scholars and postgraduate researchers. Offers comfortable twin-sharing rooms, ergonomic study setups, high-speed Wi-Fi, and quick access to university cafes.',
  },
];

export default function DottedCityGlobe() {
  const [rotation, setRotation] = useState({ x: 0.25, y: -0.4 });
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'all' | 'hostel' | 'library'>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('fac_central_lib');
  const [searchQuery, setSearchQuery] = useState('');
  
  const isDraggingRef = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const mapContainerRef = useRef<HTMLDivElement>(null);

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

  const selectedNode = useMemo(() => {
    return CAMPUS_FACILITIES.find((n) => n.id === selectedNodeId) || CAMPUS_FACILITIES[0];
  }, [selectedNodeId]);

  const filteredNodes = useMemo(() => {
    return CAMPUS_FACILITIES.filter((facility) => {
      const matchesCategory = activeCategory === 'all' || facility.category === activeCategory;
      const matchesSearch = 
        facility.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        facility.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        facility.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        facility.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleSelectFacility = (id: string) => {
    setSelectedNodeId(id);
    if (mapContainerRef.current) {
      mapContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="space-y-6">
      {/* 3D Radar & Focus Spotlight */}
      <div 
        ref={mapContainerRef}
        className="bg-white rounded-3xl border border-skyBrand-100 shadow-sm p-5 sm:p-7 space-y-6"
      >
        {/* Top Header & Facility Filter Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-skyBrand-50 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-navyText">
                Campus Find: Hostels & Libraries Radar
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> 7 Active Facilities
              </span>
            </div>
            <p className="text-xs text-navyText-400 font-medium mt-1">
              Explore verified on-campus hostels, university libraries, study pavilions, and residential halls.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-skyBrand-50/80 p-1 rounded-2xl border border-skyBrand-100 self-start sm:self-auto">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'bg-skyBrand-500 text-white shadow-xs'
                  : 'text-navyText-600 hover:text-navyText'
              }`}
            >
              All Facilities ({CAMPUS_FACILITIES.length})
            </button>
            <button
              onClick={() => setActiveCategory('hostel')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === 'hostel'
                  ? 'bg-skyBrand-500 text-white shadow-xs'
                  : 'text-navyText-600 hover:text-navyText'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Campus Hostels (4)</span>
            </button>
            <button
              onClick={() => setActiveCategory('library')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === 'library'
                  ? 'bg-skyBrand-500 text-white shadow-xs'
                  : 'text-navyText-600 hover:text-navyText'
              }`}
            >
              <Library className="w-3.5 h-3.5" />
              <span>Campus Libraries (3)</span>
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Layout: 3D Sphere & Spotlight Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: 3D Dotted Matrix (6 cols) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
            <div
              className="w-full max-w-[280px] sm:max-w-[320px] aspect-square relative cursor-grab active:cursor-grabbing select-none"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {/* Ambient Glow */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-skyBrand-100/50 via-lavenderBrand-100/30 to-transparent blur-xl pointer-events-none" />

              <svg
                viewBox="0 0 300 300"
                className="w-full h-full overflow-visible"
              >
                {/* Core Ring */}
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

                {/* Sphere Dots */}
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

                {/* Facilities Nodes on 3D Globe */}
                {filteredNodes.map((facility) => {
                  const projected = project3D(facility.coords, rotation, 120);
                  if (!projected.visible) return null;
                  const isSelected = selectedNodeId === facility.id;

                  return (
                    <g
                      key={facility.id}
                      className="cursor-pointer transition-all duration-150"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(facility.id);
                      }}
                    >
                      {/* Pulsing ring for selected node */}
                      {isSelected && (
                        <circle
                          cx={projected.x}
                          cy={projected.y}
                          r="15"
                          fill="none"
                          stroke={facility.color}
                          strokeWidth="2"
                          className="animate-ping"
                          opacity="0.45"
                        />
                      )}

                      {/* Node Circle */}
                      <circle
                        cx={projected.x}
                        cy={projected.y}
                        r={isSelected ? 7 : 5}
                        fill={facility.color}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />

                      {/* Node Label */}
                      <text
                        x={projected.x + 9}
                        y={projected.y + 3}
                        fill="#0A1628"
                        fontSize="9"
                        fontWeight="bold"
                        className="pointer-events-none drop-shadow-sm select-none"
                      >
                        {facility.name.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Interactive hint */}
            <div className="flex items-center gap-3 pt-2 text-[11px] text-navyText-400 font-medium">
              <span>Drag to rotate 3D campus matrix</span>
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

          {/* Right Column: Selected Facility Spotlight Dossier (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-6 bg-gradient-to-br from-skyBrand-50/50 via-white to-skyBrand-50/20 rounded-3xl border border-skyBrand-100 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                  selectedNode.category === 'hostel' 
                    ? 'bg-purple-50 text-purple-700 border-purple-200' 
                    : 'bg-skyBrand-50 text-skyBrand-700 border-skyBrand-200'
                }`}>
                  {selectedNode.category === 'hostel' ? 'Campus Hostel' : 'Campus Library'}
                </span>
                <span className="text-[11px] text-emerald-600 font-extrabold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> {selectedNode.safetyScore}
                </span>
              </div>

              <div>
                <h3 className="font-heading font-extrabold text-lg text-navyText">
                  {selectedNode.name}
                </h3>
                <p className="text-xs text-navyText-500 font-semibold mt-0.5">
                  {selectedNode.title}
                </p>
                <p className="text-[11px] text-navyText-400 font-medium mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-skyBrand-500" />
                  {selectedNode.subtitle}
                </p>
              </div>

              {/* Key Quick Stats */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs">
                  <span className="text-[10px] text-navyText-400 font-medium block">Proximity / Walk</span>
                  <span className="font-heading font-bold text-navyText flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-skyBrand-500" />
                    {selectedNode.walkTime}
                  </span>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs">
                  <span className="text-[10px] text-navyText-400 font-medium block">
                    {selectedNode.category === 'hostel' ? 'Curfew / Gate' : 'Operating Hours'}
                  </span>
                  <span className="font-heading font-bold text-navyText flex items-center gap-1.5 mt-0.5">
                    {selectedNode.category === 'hostel' ? (
                      <Building2 className="w-3.5 h-3.5 text-purple-500" />
                    ) : (
                      <BookOpen className="w-3.5 h-3.5 text-skyBrand-500" />
                    )}
                    {selectedNode.timingsOrCurfew}
                  </span>
                </div>
              </div>

              {/* Capacity or Collection highlight */}
              <div className="p-3 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs flex items-center justify-between text-xs">
                <span className="text-navyText-500 font-medium">
                  {selectedNode.category === 'hostel' ? 'Resident Capacity:' : 'Collection Stacks:'}
                </span>
                <span className="font-bold text-navyText font-heading">
                  {selectedNode.capacityOrCollection}
                </span>
              </div>

              {/* Description */}
              <p className="text-xs text-navyText-600 font-medium leading-relaxed bg-white/80 p-3 rounded-2xl border border-skyBrand-100/60">
                {selectedNode.description}
              </p>

              {/* Key Features Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedNode.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-100"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Campus Directory: Listing at least 5-6 Campus Hostels & Libraries */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-navyText">
              Campus Hostels & Libraries Directory
            </h3>
            <p className="text-xs text-navyText-400 font-medium">
              Showing verified university facilities located directly within Christ University campus perimeter.
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-navyText-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search hostel or library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-skyBrand-100 bg-white focus:outline-none focus:border-skyBrand-400 text-navyText shadow-2xs"
            />
          </div>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNodes.map((facility) => {
            const isSelected = selectedNodeId === facility.id;
            const isHostel = facility.category === 'hostel';

            return (
              <div
                key={facility.id}
                onClick={() => handleSelectFacility(facility.id)}
                className={`group bg-white rounded-3xl border transition-all duration-200 p-5 cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-md ${
                  isSelected 
                    ? 'border-skyBrand-400 ring-2 ring-skyBrand-100 bg-skyBrand-50/10' 
                    : 'border-skyBrand-100 hover:border-skyBrand-300'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border flex items-center gap-1.5 ${
                      isHostel 
                        ? 'bg-purple-50 text-purple-700 border-purple-200' 
                        : 'bg-skyBrand-50 text-skyBrand-700 border-skyBrand-200'
                    }`}>
                      {isHostel ? (
                        <>
                          <Building2 className="w-3 h-3" /> Campus Hostel
                        </>
                      ) : (
                        <>
                          <Library className="w-3 h-3" /> Campus Library
                        </>
                      )}
                    </span>
                    <span className="text-[11px] font-bold text-navyText-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-skyBrand-500" />
                      {facility.walkTime.split(' ')[0]} {facility.walkTime.split(' ')[1]}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-heading font-extrabold text-base text-navyText group-hover:text-skyBrand-600 transition-colors">
                      {facility.name}
                    </h4>
                    <p className="text-xs text-navyText-500 font-medium line-clamp-1 mt-0.5">
                      {facility.subtitle}
                    </p>
                  </div>

                  {/* Highlights */}
                  <div className="space-y-1.5 bg-skyBrand-50/40 p-3 rounded-2xl border border-skyBrand-50 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-navyText-400 font-medium">Location:</span>
                      <span className="font-bold text-navyText truncate max-w-[170px]">{facility.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-navyText-400 font-medium">
                        {isHostel ? 'Curfew:' : 'Timings:'}
                      </span>
                      <span className="font-bold text-navyText truncate max-w-[170px]">{facility.timingsOrCurfew}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-navyText-400 font-medium">
                        {isHostel ? 'Beds:' : 'Collection:'}
                      </span>
                      <span className="font-bold text-navyText truncate max-w-[170px]">{facility.capacityOrCollection}</span>
                    </div>
                  </div>

                  {/* Feature Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {facility.tags.slice(0, 2).map((t, idx) => (
                      <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-skyBrand-50 text-navyText-600 border border-skyBrand-100">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-skyBrand-50">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectFacility(facility.id);
                    }}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-skyBrand-500 text-white shadow-xs'
                        : 'bg-skyBrand-50 text-skyBrand-700 hover:bg-skyBrand-500 hover:text-white'
                    }`}
                  >
                    <span>{isSelected ? 'Focused on Radar' : 'Locate on Radar'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
