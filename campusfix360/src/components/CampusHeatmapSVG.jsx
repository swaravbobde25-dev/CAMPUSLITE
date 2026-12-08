import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, MapPin, AlertCircle } from 'lucide-react';

const CAMPUS_ZONES = [
  { id: 'Library', label: 'Central Library', x: 60, y: 48, w: 170, h: 92, tag: 'LIB' },
  { id: 'Main Block', label: 'Main Academic Block', x: 265, y: 40, w: 210, h: 100, tag: 'MAIN' },
  { id: 'Labs', label: 'Innovation Labs', x: 510, y: 48, w: 170, h: 92, tag: 'LABS' },
  { id: 'Hostel A', label: 'Hostel A', x: 60, y: 178, w: 150, h: 95, tag: 'H-A' },
  { id: 'Auditorium', label: 'Auditorium', x: 275, y: 175, w: 190, h: 90, tag: 'AUD' },
  { id: 'Hostel B', label: 'Hostel B', x: 530, y: 178, w: 150, h: 95, tag: 'H-B' },
  { id: 'Canteen', label: 'Campus Canteen', x: 75, y: 308, w: 165, h: 86, tag: 'CAFE' },
  { id: 'Washrooms', label: 'Washrooms Complex', x: 275, y: 304, w: 185, h: 90, tag: 'WC' },
  { id: 'Playground', label: 'Sports Playground', x: 495, y: 308, w: 185, h: 86, tag: 'PLAY' },
];

function getHeatColor(openCount, maxOpen) {
  if (openCount === 0) {
    return {
      fill: 'rgba(30, 27, 46, 0.85)',
      stroke: 'rgba(139, 92, 246, 0.35)',
      glow: 'none',
      badge: '#64748B',
    };
  }
  const ratio = Math.min(1, openCount / Math.max(3, maxOpen));
  if (ratio >= 0.75) {
    return {
      fill: 'rgba(236, 72, 153, 0.38)',
      stroke: '#F472B6',
      glow: 'drop-shadow(0 0 14px rgba(236, 72, 153, 0.65))',
      badge: '#EC4899',
    };
  }
  if (ratio >= 0.45) {
    return {
      fill: 'rgba(168, 85, 247, 0.36)',
      stroke: '#C084FC',
      glow: 'drop-shadow(0 0 12px rgba(168, 85, 247, 0.55))',
      badge: '#A855F7',
    };
  }
  return {
    fill: 'rgba(139, 92, 246, 0.25)',
    stroke: '#8B5CF6',
    glow: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.4))',
    badge: '#8B5CF6',
  };
}

export default function CampusHeatmapSVG({
  complaints,
  selectedLocation,
  onSelectLocation,
}) {
  const [hoveredZone, setHoveredZone] = useState(null);

  const zoneStats = useMemo(() => {
    const map = {};
    for (const z of CAMPUS_ZONES) {
      map[z.id] = { openCount: 0, urgentCount: 0, topIssue: null, totalCount: 0 };
    }
    for (const c of complaints) {
      if (!map[c.location]) continue;
      map[c.location].totalCount += 1;
      if (c.status !== 'Resolved') {
        map[c.location].openCount += 1;
        if (c.isUrgent) map[c.location].urgentCount += 1;
        if (
          !map[c.location].topIssue ||
          c.priorityScore > map[c.location].topIssue.priorityScore
        ) {
          map[c.location].topIssue = c;
        }
      }
    }
    return map;
  }, [complaints]);

  const maxOpen = useMemo(() => {
    return Math.max(1, ...Object.values(zoneStats).map((s) => s.openCount));
  }, [zoneStats]);

  const hoveredStats = hoveredZone ? zoneStats[hoveredZone.id] : null;

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-fuchsia-300 mb-1">
            <Flame className="w-4 h-4 text-fuchsia-400" />
            Live Problem Heatmap
          </div>
          <h3 className="text-lg font-bold text-white">
            Interactive Campus Hotspot Map
          </h3>
          <p className="text-xs text-slate-400">
            Click any building to filter complaints below. Brighter magenta indicates higher unresolved density.
          </p>
        </div>

        {/* Heat legend */}
        <div className="flex items-center gap-2 text-[11px] text-slate-300 bg-[#0D0B16] border border-purple-500/20 rounded-xl px-3 py-2 self-start">
          <span>Cool</span>
          <span className="w-4 h-2.5 rounded bg-[#1E1B2E] border border-purple-500/30" />
          <span className="w-4 h-2.5 rounded bg-purple-600/60" />
          <span className="w-4 h-2.5 rounded bg-purple-400/80" />
          <span className="w-4 h-2.5 rounded bg-pink-500" />
          <span>Hotspot</span>
        </div>
      </div>

      <div className="relative rounded-2xl bg-[#090712] border border-purple-500/20 p-3 sm:p-4 overflow-hidden">
        <svg
          viewBox="0 0 740 430"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Campus Problem Heatmap"
        >
          <defs>
            <pattern id="campusGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(139, 92, 246, 0.08)"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          {/* Background Grid */}
          <rect width="740" height="430" fill="url(#campusGrid)" rx="16" />

          {/* Stylized Campus Walkways */}
          <path
            d="M 35 160 L 705 160 M 35 288 L 705 288 M 248 25 L 248 408 M 492 25 L 492 408"
            stroke="rgba(192, 132, 252, 0.14)"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Central Quad Ring */}
          <circle
            cx="370"
            cy="220"
            r="128"
            fill="none"
            stroke="rgba(139, 92, 246, 0.1)"
            strokeDasharray="6 6"
            strokeWidth="1.5"
          />

          {CAMPUS_ZONES.map((zone) => {
            const stats = zoneStats[zone.id];
            const heat = getHeatColor(stats.openCount, maxOpen);
            const isSelected = selectedLocation === zone.id;

            return (
              <g
                key={zone.id}
                onClick={() =>
                  onSelectLocation(isSelected ? 'All' : zone.id)
                }
                onMouseEnter={() => setHoveredZone(zone)}
                onMouseLeave={() => setHoveredZone(null)}
                className="cursor-pointer transition-all duration-200"
                style={{ filter: heat.glow }}
              >
                <motion.rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.w}
                  height={zone.h}
                  rx="14"
                  fill={heat.fill}
                  stroke={isSelected ? '#FFFFFF' : heat.stroke}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.15 }}
                />

                {/* Tag pill */}
                <rect
                  x={zone.x + 10}
                  y={zone.y + 10}
                  width="42"
                  height="18"
                  rx="6"
                  fill="rgba(10, 10, 15, 0.72)"
                  stroke="rgba(192, 132, 252, 0.25)"
                />
                <text
                  x={zone.x + 31}
                  y={zone.y + 22}
                  textAnchor="middle"
                  fill="#C084FC"
                  fontSize="9"
                  fontWeight="700"
                >
                  {zone.tag}
                </text>

                {/* Open count badge */}
                <circle
                  cx={zone.x + zone.w - 20}
                  cy={zone.y + 20}
                  r="12"
                  fill={heat.badge}
                />
                <text
                  x={zone.x + zone.w - 20}
                  y={zone.y + 24}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="800"
                >
                  {stats.openCount}
                </text>

                {/* Building Name */}
                <text
                  x={zone.x + zone.w / 2}
                  y={zone.y + zone.h / 2 + 12}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="13"
                  fontWeight="700"
                >
                  {zone.id}
                </text>
                <text
                  x={zone.x + zone.w / 2}
                  y={zone.y + zone.h / 2 + 28}
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="10"
                >
                  {stats.openCount === 1
                    ? '1 open issue'
                    : `${stats.openCount} open issues`}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Zone Info Bar (never obscures SVG buildings) */}
        <div className="mt-3 min-h-[54px] rounded-xl bg-[#0D0B16]/90 border border-purple-500/25 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          {hoveredZone && hoveredStats ? (
            <>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-fuchsia-400 shrink-0" />
                <span className="text-xs font-bold text-white">
                  {hoveredZone.label}
                </span>
                <span className="text-xs font-semibold text-fuchsia-300 bg-fuchsia-500/15 px-2 py-0.5 rounded-full border border-fuchsia-400/30">
                  {hoveredStats.openCount} open
                </span>
              </div>
              {hoveredStats.topIssue ? (
                <p className="text-xs text-slate-300 flex items-center gap-1.5 truncate">
                  <AlertCircle className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="truncate">
                    <strong className="text-purple-200">Top issue:</strong>{' '}
                    {hoveredStats.topIssue.title}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-emerald-300">
                  All reported issues here are resolved!
                </p>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-400">
              Hover over any campus building to inspect open complaints and its top priority issue.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
