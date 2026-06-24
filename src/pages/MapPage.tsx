import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, X, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { fetchHeroes, fetchMapLocations, type MapLocationItem } from "@/utils/api";
import type { Hero } from "@/types";
import Navbar from "@/components/Navbar";

const JINAN_BOUNDS = {
  minLat: 36.58,
  maxLat: 36.78,
  minLng: 116.90,
  maxLng: 117.20,
};

function coordToPercent(lat: number, lng: number) {
  const x = ((lng - JINAN_BOUNDS.minLng) / (JINAN_BOUNDS.maxLng - JINAN_BOUNDS.minLng)) * 100;
  const y = (1 - (lat - JINAN_BOUNDS.minLat) / (JINAN_BOUNDS.maxLat - JINAN_BOUNDS.minLat)) * 100;
  return { x, y };
}

export default function MapPage() {
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [locations, setLocations] = useState<MapLocationItem[]>([]);
  const [activeHeroId, setActiveHeroId] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<MapLocationItem | null>(null);

  // Map pan & zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchHeroes().then(setHeroes);
    fetchMapLocations().then(setLocations);
  }, []);

  const heroLocations = activeHeroId
    ? locations.filter((l) => l.heroId === activeHeroId)
    : [];

  const handleHeroClick = (hero: Hero) => {
    if (activeHeroId === hero.id) {
      setActiveHeroId(null);
      setSelectedLocation(null);
    } else {
      setActiveHeroId(hero.id);
      const heroLocs = locations.filter((l) => l.heroId === hero.id);
      setSelectedLocation(heroLocs[0] || null);
    }
  };

  const isModern = (era: string) => era === "近现代" || era.includes("革命");

  // Zoom with Ctrl+wheel
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoom((z) => Math.max(0.5, Math.min(4, z + delta)));
    }
  }, []);

  // Pan with mouse drag
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // left button only
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
  }, []);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const zoomIn = () => setZoom((z) => Math.min(4, z + 0.2));
  const zoomOut = () => setZoom((z) => Math.max(0.5, z - 0.2));
  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  return (
    <div className="min-h-screen bg-ink">
      <Navbar />

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-72 bg-ink-dark border-r border-gold/[0.08] overflow-y-auto flex-shrink-0"
        >
          <div className="p-5">
            <h2 className="font-serif text-lg font-bold text-gradient-gold mb-2 tracking-wider">
              英雄地图
            </h2>
            <p className="text-slate/50 text-xs mb-5 tracking-wider">
              点击英雄查看其在济南的活动地点
            </p>

            <div className="space-y-1.5">
              {heroes.map((hero) => {
                const active = activeHeroId === hero.id;
                const modern = isModern(hero.era);
                return (
                  <button
                    key={hero.id}
                    onClick={() => handleHeroClick(hero)}
                    className={`w-full text-left p-3 rounded-xl transition-all duration-300 flex items-center gap-3
                      ${active
                        ? modern
                          ? "bg-vermilion/10 border border-vermilion/25"
                          : "bg-gold/[0.08] border border-gold/20"
                        : "hover:bg-crimson-dark/30 border border-transparent"
                      }`}
                  >
                    <div className={`w-10 h-10 rounded-full overflow-hidden border flex-shrink-0
                                    transition-all duration-300
                                    ${active
                                      ? modern
                                        ? "border-vermilion/50 shadow-[0_0_12px_rgba(196,30,58,0.2)]"
                                        : "border-gold/50 shadow-[0_0_12px_rgba(212,168,83,0.2)]"
                                      : "border-gold/[0.08]"
                                    }`}>
                      <img src={hero.avatar} alt={hero.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium transition-colors duration-300
                                    ${active
                                      ? modern ? "text-vermilion-light" : "text-gold"
                                      : "text-paper/80"
                                    }`}>
                        {hero.name}
                      </p>
                      <p className="text-slate/40 text-xs truncate">{hero.era} · {hero.title}</p>
                    </div>
                    {active && (
                      <ChevronRight size={14} className={modern ? "text-vermilion/40" : "text-gold/40"} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Map area */}
        <div className="flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing"
          ref={mapRef}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Transformable map content */}
          <div
            className="absolute inset-0 bg-ink-dark"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: isDragging.current ? "none" : "transform 0.2s ease-out",
            }}
          >
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.04]">
              {Array.from({ length: 20 }, (_, i) => (
                <line key={`h${i}`} x1="0" y1={`${i * 5}%`} x2="100%" y2={`${i * 5}%`}
                  stroke="#c9a84c" strokeWidth="0.5" />
              ))}
              {Array.from({ length: 20 }, (_, i) => (
                <line key={`v${i}`} x1={`${i * 5}%`} y1="0" x2={`${i * 5}%`} y2="100%"
                  stroke="#c9a84c" strokeWidth="0.5" />
              ))}
            </svg>

            {/* Jinan geographic outline */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Jinan administrative boundary (simplified) */}
              <path
                d="M 25 15 L 45 12 L 65 14 L 80 20 L 88 30 L 90 45 L 87 60 L 82 72 L 75 82 L 60 88 L 45 90 L 30 85 L 18 75 L 12 60 L 10 45 L 13 30 L 20 20 Z"
                fill="none"
                stroke="rgba(212,168,83,0.12)"
                strokeWidth="0.3"
                strokeDasharray="2 2"
              />
              {/* Yellow River (running through north) */}
              <path
                d="M 5 22 Q 20 18, 35 24 Q 50 30, 65 22 Q 80 16, 95 20"
                fill="none"
                stroke="rgba(100,140,180,0.15)"
                strokeWidth="0.4"
              />
              {/* Xiaoqing River */}
              <path
                d="M 15 42 Q 30 38, 50 44 Q 70 50, 85 42"
                fill="none"
                stroke="rgba(100,140,180,0.1)"
                strokeWidth="0.25"
              />
              {/* Southern mountain range indicators */}
              <path
                d="M 20 82 L 25 78 L 32 83 L 38 77 L 45 82 L 52 76 L 58 81 L 65 75 L 72 80 L 78 74"
                fill="none"
                stroke="rgba(212,168,83,0.08)"
                strokeWidth="0.3"
              />
              {/* River labels */}
              <text x="50" y="17" textAnchor="middle" fill="rgba(100,140,180,0.12)" fontSize="2.5" fontFamily="serif">黄河</text>
              <text x="50" y="39" textAnchor="middle" fill="rgba(100,140,180,0.08)" fontSize="1.8" fontFamily="serif">小清河</text>
            </svg>

            {/* Jinan label - top left */}
            <div className="absolute top-6 left-6 text-center pointer-events-none">
              <p className="font-serif text-paper/[0.06] text-6xl font-black tracking-[0.3em] select-none">济南</p>
              <p className="text-slate/10 text-xs tracking-[0.3em] mt-1 select-none">JINAN</p>
            </div>

            {/* Decorative compass */}
            <div className="absolute top-8 right-8 w-16 h-16 opacity-[0.06] pointer-events-none">
              <svg viewBox="0 0 64 64" className="w-full h-full">
                <circle cx="32" cy="32" r="28" fill="none" stroke="#c9a84c" strokeWidth="1" />
                <circle cx="32" cy="32" r="20" fill="none" stroke="#c9a84c" strokeWidth="0.5" />
                <line x1="32" y1="4" x2="32" y2="60" stroke="#c9a84c" strokeWidth="0.5" />
                <line x1="4" y1="32" x2="60" y2="32" stroke="#c9a84c" strokeWidth="0.5" />
                <text x="32" y="14" textAnchor="middle" fill="#c9a84c" fontSize="8">N</text>
              </svg>
            </div>

            {/* All location markers */}
            {locations.map((loc) => {
              const pos = coordToPercent(loc.latitude, loc.longitude);
              const isActive = activeHeroId === loc.heroId;
              const modern = isModern(loc.heroEra);

              return (
                <div
                  key={loc.id}
                  className="absolute"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: "translate(-50%, -50%)" }}
                >
                  {/* Pulse ring for active markers */}
                  {isActive && (
                    <div className={`absolute inset-0 w-8 h-8 -translate-x-1/2 -translate-y-1/2
                                    rounded-full animate-ping
                                    ${modern ? "bg-vermilion/20" : "bg-gold/20"}`}
                      style={{ animationDuration: "2s" }} />
                  )}

                  {/* Marker dot */}
                  <button
                    onClick={(e) => { e.stopPropagation(); setSelectedLocation(loc); }}
                    className={`relative w-4 h-4 rounded-full border-2 transition-all duration-500
                               ${isActive
                                 ? modern
                                   ? "bg-vermilion border-vermilion-light shadow-[0_0_15px_rgba(196,30,58,0.5)] scale-150"
                                   : "bg-gold border-gold-light shadow-[0_0_15px_rgba(212,168,83,0.5)] scale-150"
                                 : activeHeroId
                                   ? "bg-ink-light border-gold/[0.08] scale-75 opacity-30"
                                   : "bg-ink-light/50 border-gold/[0.08] hover:border-gold/40 hover:scale-125"
                               }`}
                  />

                  {/* Label for active markers */}
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap
                                 px-2 py-0.5 rounded text-[10px] font-medium tracking-wider
                                 ${modern
                                   ? "bg-vermilion/20 text-vermilion-light border border-vermilion/20"
                                   : "bg-gold/15 text-gold border border-gold/15"
                                 }`}
                    >
                      {loc.name}
                    </motion.div>
                  )}
                </div>
              );
            })}

            {/* Connection lines for active hero - with flow animation */}
            {activeHeroId && heroLocations.length > 1 && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <defs>
                  <style>
                    {`
                      @keyframes flowDash {
                        to { stroke-dashoffset: -16; }
                      }
                      .flow-line {
                        animation: flowDash 1.5s linear infinite;
                      }
                    `}
                  </style>
                </defs>
                {heroLocations.map((loc, i) => {
                  if (i === 0) return null;
                  const from = coordToPercent(heroLocations[i - 1].latitude, heroLocations[i - 1].longitude);
                  const to = coordToPercent(loc.latitude, loc.longitude);
                  const modern = isModern(loc.heroEra);
                  return (
                    <g key={i}>
                      {/* Base line (subtle) */}
                      <line
                        x1={`${from.x}%`} y1={`${from.y}%`}
                        x2={`${to.x}%`} y2={`${to.y}%`}
                        stroke={modern ? "rgba(181,49,44,0.1)" : "rgba(201,168,76,0.1)"}
                        strokeWidth="1.5"
                      />
                      {/* Animated flow line */}
                      <motion.line
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.8, delay: i * 0.2 }}
                        x1={`${from.x}%`} y1={`${from.y}%`}
                        x2={`${to.x}%`} y2={`${to.y}%`}
                        stroke={modern ? "#b5312c" : "#c9a84c"}
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        className="flow-line"
                        opacity={0.4}
                      />
                      {/* Direction arrow at midpoint */}
                      <motion.circle
                        initial={{ opacity: 0, r: 0 }}
                        animate={{ opacity: 0.6, r: 1.5 }}
                        transition={{ duration: 0.5, delay: i * 0.2 + 0.4 }}
                        cx={`${(from.x + to.x) / 2}%`}
                        cy={`${(from.y + to.y) / 2}%`}
                        fill={modern ? "#b5312c" : "#c9a84c"}
                      />
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          {/* Zoom controls - fixed position */}
          <div className="absolute bottom-6 left-6 flex flex-col gap-2 z-10">
            <button
              onClick={zoomIn}
              className="w-9 h-9 rounded-lg bg-ink-dark/80 backdrop-blur-md border border-gold/[0.08]
                         flex items-center justify-center text-slate/50 hover:text-paper/70
                         transition-all duration-300 hover:border-gold/20"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={resetView}
              className="w-9 h-9 rounded-lg bg-ink-dark/80 backdrop-blur-md border border-gold/[0.08]
                         flex items-center justify-center text-slate/50 hover:text-paper/70
                         transition-all duration-300 hover:border-gold/20 text-xs font-mono"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={zoomOut}
              className="w-9 h-9 rounded-lg bg-ink-dark/80 backdrop-blur-md border border-gold/[0.08]
                         flex items-center justify-center text-slate/50 hover:text-paper/70
                         transition-all duration-300 hover:border-gold/20"
            >
              <ZoomOut size={16} />
            </button>
          </div>

          {/* Info popup */}
          <AnimatePresence>
            {selectedLocation && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="absolute bottom-6 right-6 w-80
                           bg-ink-dark/95 backdrop-blur-xl rounded-2xl border border-gold/[0.08]
                           p-5 shadow-[0_20px_50px_rgba(0,0,0,0.4)] z-20"
              >
                <button
                  onClick={() => setSelectedLocation(null)}
                  className="absolute top-3 right-3 text-slate/30 hover:text-paper/60 transition-colors"
                >
                  <X size={16} />
                </button>

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gold/25
                                  shadow-[0_0_10px_rgba(201,168,76,0.1)]">
                    <img src={selectedLocation.heroAvatar} alt={selectedLocation.heroName}
                      className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-serif text-paper font-bold tracking-wider">
                      {selectedLocation.heroName}
                    </h3>
                    <span className="text-xs text-gold/60 tracking-wider">
                      {selectedLocation.heroEra} · {selectedLocation.heroTitle}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-sm text-slate/60 mb-3">
                  <MapPin size={14} className="text-vermilion/60 flex-shrink-0 mt-0.5" />
                  <span className="tracking-wider">{selectedLocation.name}</span>
                </div>

                <p className="text-paper/60 text-sm leading-relaxed font-light">
                  {selectedLocation.description}
                </p>

                {heroLocations.length > 1 && (
                  <div className="mt-4 pt-3 border-t border-gold/[0.08]">
                    <p className="text-slate/30 text-[10px] tracking-wider mb-2">相关地点</p>
                    <div className="flex flex-wrap gap-1.5">
                      {heroLocations.map((loc) => (
                        <button
                          key={loc.id}
                          onClick={() => setSelectedLocation(loc)}
                          className={`px-2.5 py-1 rounded-full text-[10px] tracking-wider
                                     transition-all duration-200
                                     ${selectedLocation.id === loc.id
                                       ? "bg-gold/15 text-gold border border-gold/20"
                                       : "bg-crimson-dark/50 text-slate/40 border border-transparent hover:text-paper/60"
                                     }`}
                        >
                          {loc.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
