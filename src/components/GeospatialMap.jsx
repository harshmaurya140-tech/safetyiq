import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ─── Zone Definitions ─────────────────────────────────────────────────────────
const INITIAL_ZONES = [
  {
    id: 'coke-oven',
    name: 'Coke Oven Battery',
    color: '#E03B3B',
    riskLevel: 'CRITICAL',
    permits: 4,
    lastReading: '68 ppm',
    positions: [[22.685, 88.420], [22.685, 88.428], [22.679, 88.428], [22.679, 88.420]],
    description: 'High-temperature carbonization zone',
  },
  {
    id: 'blast-furnace',
    name: 'Blast Furnace',
    color: '#F59E0B',
    riskLevel: 'WARNING',
    permits: 2,
    lastReading: '41 ppm',
    positions: [[22.692, 88.430], [22.692, 88.438], [22.686, 88.438], [22.686, 88.430]],
    description: 'Primary iron-making zone',
  },
  {
    id: 'gas-storage',
    name: 'Gas Storage',
    color: '#FF6B2B',
    riskLevel: 'ELEVATED',
    permits: 1,
    lastReading: '35 ppm',
    positions: [[22.698, 88.418], [22.698, 88.426], [22.693, 88.426], [22.693, 88.418]],
    description: 'Compressed gas containment area',
  },
  {
    id: 'steel-rolling',
    name: 'Steel Rolling Mill',
    color: '#22C55E',
    riskLevel: 'SAFE',
    permits: 0,
    lastReading: '18 ppm',
    positions: [[22.680, 88.432], [22.680, 88.442], [22.675, 88.442], [22.675, 88.432]],
    description: 'Hot and cold rolling operations',
  },
  {
    id: 'admin-block',
    name: 'Admin Block',
    color: '#22C55E',
    riskLevel: 'SAFE',
    permits: 0,
    lastReading: '12 ppm',
    positions: [[22.703, 88.428], [22.703, 88.434], [22.699, 88.434], [22.699, 88.428]],
    description: 'Administrative and control center',
  },
  {
    id: 'maintenance-bay',
    name: 'Maintenance Bay',
    color: '#3B82F6',
    riskLevel: 'NORMAL',
    permits: 1,
    lastReading: '22 ppm',
    positions: [[22.688, 88.415], [22.688, 88.421], [22.683, 88.421], [22.683, 88.415]],
    description: 'Equipment maintenance workshop',
  },
];

const RISK_LEVELS = ['SAFE', 'NORMAL', 'ELEVATED', 'WARNING', 'CRITICAL'];
const RISK_COLORS = {
  CRITICAL: '#E03B3B',
  WARNING: '#F59E0B',
  ELEVATED: '#FF6B2B',
  SAFE: '#22C55E',
  NORMAL: '#3B82F6',
};

// ─── Geospatial Map Component ─────────────────────────────────────────────────
export default function GeospatialMap() {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const polygonsRef = useRef({});
  const [zones, setZones] = useState(INITIAL_ZONES);
  const [selectedZone, setSelectedZone] = useState(null);
  const [lastUpdate, setLastUpdate] = useState('');
  const zonesRef = useRef(zones);

  useEffect(() => { zonesRef.current = zones; }, [zones]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    const map = L.map(mapRef.current, {
      center: [22.689, 88.428],
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });

    // Dark CartoDB tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© SafetyIQ | CartoDB',
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    // Attribution styled small
    L.control.attribution({ prefix: '© SafetyIQ' }).addTo(map);

    leafletMapRef.current = map;

    // Draw all zone polygons
    INITIAL_ZONES.forEach(zone => {
      const polygon = L.polygon(zone.positions, {
        color: zone.color,
        fillColor: zone.color,
        fillOpacity: 0.25,
        weight: 2,
        opacity: 0.9,
      }).addTo(map);

      // Zone label
      const center = polygon.getBounds().getCenter();
      const label = L.divIcon({
        html: `<div style="
          background: rgba(14,16,20,0.85);
          border: 1px solid ${zone.color};
          color: ${zone.color};
          font-size: 10px;
          font-weight: 700;
          padding: 3px 7px;
          border-radius: 6px;
          white-space: nowrap;
          backdrop-filter: blur(4px);
          letter-spacing: 0.04em;
        ">${zone.name.toUpperCase()}</div>`,
        className: '',
        iconAnchor: [60, 12],
      });
      L.marker(center, { icon: label }).addTo(map);

      // Popup on click
      polygon.on('click', () => {
        const currentZone = zonesRef.current.find(z => z.id === zone.id);
        const color = RISK_COLORS[currentZone?.riskLevel] || zone.color;
        setSelectedZone(currentZone || zone);

        polygon.bindPopup(`
          <div style="min-width: 200px; font-family: 'Inter', sans-serif;">
            <div style="font-size: 13px; font-weight: 800; color: ${color}; margin-bottom: 8px; letter-spacing: 0.03em;">
              ${currentZone?.name || zone.name}
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: #64748B;">Risk Level</span>
                <span style="font-size: 11px; font-weight: 700; color: ${color}; background: ${color}20; padding: 2px 8px; border-radius: 20px; border: 1px solid ${color}40;">
                  ${currentZone?.riskLevel || zone.riskLevel}
                </span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: #64748B;">Active Permits</span>
                <span style="font-size: 11px; font-weight: 600; color: #E2E8F0;">${currentZone?.permits ?? zone.permits}</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: #64748B;">Last Reading</span>
                <span style="font-size: 11px; font-weight: 600; color: #E2E8F0;">${currentZone?.lastReading || zone.lastReading}</span>
              </div>
              <div style="font-size: 10px; color: #475569; margin-top: 4px; padding-top: 6px; border-top: 1px solid #2A3040;">
                ${currentZone?.description || zone.description}
              </div>
            </div>
          </div>
        `).openPopup();
      });

      polygonsRef.current[zone.id] = polygon;
    });

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Live zone risk updates every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setZones(prev => {
        const updated = [...prev];
        const randomIdx = Math.floor(Math.random() * updated.length);
        const zone = { ...updated[randomIdx] };
        const levelIdx = Math.floor(Math.random() * RISK_LEVELS.length);
        zone.riskLevel = RISK_LEVELS[levelIdx];
        zone.color = RISK_COLORS[zone.riskLevel];
        zone.lastReading = `${Math.round(10 + Math.random() * 70)} ppm`;
        updated[randomIdx] = zone;

        // Update polygon color on map
        const polygon = polygonsRef.current[zone.id];
        if (polygon) {
          polygon.setStyle({
            color: zone.color,
            fillColor: zone.color,
          });
        }

        setLastUpdate(new Date().toLocaleTimeString());
        return updated;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 flex items-center justify-between border-b" style={{ borderColor: '#1E2535' }}>
        <div>
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <span>🗺️</span> Geospatial Safety Heatmap
          </h1>
          <p className="text-xs mt-0.5" style={{ color: '#4B5563' }}>
            Live zone risk monitoring — Durgapur Steel Plant, West Bengal
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdate && (
            <span className="text-xs" style={{ color: '#4B5563' }}>
              Last update: <span style={{ color: '#00C9A7' }}>{lastUpdate}</span>
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full blink-dot" style={{ background: '#00C9A7' }} />
            <span className="text-xs font-medium" style={{ color: '#00C9A7' }}>Live</span>
          </div>
        </div>
      </div>

      {/* Map + Side Panel */}
      <div className="flex flex-1 min-h-0">
        {/* Map Container */}
        <div className="relative flex-1">
          <div ref={mapRef} className="w-full h-full" />

          {/* Map Legend */}
          <div className="absolute bottom-6 left-6 z-[1000] rounded-xl p-4"
            style={{ background: 'rgba(14,16,20,0.92)', border: '1px solid #2A3040', backdropFilter: 'blur(12px)' }}>
            <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#64748B' }}>Risk Legend</div>
            {Object.entries(RISK_COLORS).map(([level, color]) => (
              <div key={level} className="flex items-center gap-2 mb-1.5">
                <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: color, opacity: 0.85 }} />
                <span className="text-xs font-medium" style={{ color }}>{level}</span>
              </div>
            ))}
          </div>

          {/* Zone Update Toast */}
          {lastUpdate && (
            <div className="absolute top-4 right-4 z-[1000] rounded-xl px-3 py-2 fade-in-up"
              style={{ background: 'rgba(14,16,20,0.92)', border: '1px solid rgba(0,201,167,0.3)', backdropFilter: 'blur(8px)' }}>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#00C9A7' }} />
                <span className="text-xs" style={{ color: '#00C9A7' }}>Zone risk updated</span>
              </div>
            </div>
          )}
        </div>

        {/* Zone List Panel */}
        <div className="w-72 flex-shrink-0 overflow-y-auto border-l" style={{ borderColor: '#1E2535', background: '#0A0C10' }}>
          <div className="px-4 py-3 border-b" style={{ borderColor: '#1E2535' }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: '#64748B' }}>Zone Overview</div>
          </div>
          <div className="p-3 space-y-2">
            {zones.map(zone => (
              <button
                key={zone.id}
                onClick={() => {
                  setSelectedZone(zone);
                  const polygon = polygonsRef.current[zone.id];
                  if (polygon && leafletMapRef.current) {
                    leafletMapRef.current.fitBounds(polygon.getBounds(), { padding: [40, 40] });
                    polygon.fire('click');
                  }
                }}
                className="w-full text-left rounded-xl p-3 transition-all duration-200"
                style={{
                  background: selectedZone?.id === zone.id ? `${zone.color}15` : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${selectedZone?.id === zone.id ? zone.color + '40' : '#2A3040'}`,
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold" style={{ color: '#E2E8F0' }}>{zone.name}</span>
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                    style={{ background: `${zone.color}20`, color: zone.color, border: `1px solid ${zone.color}40` }}>
                    {zone.riskLevel}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs" style={{ color: '#4B5563' }}>
                  <span>📋 {zone.permits} permits</span>
                  <span>💨 {zone.lastReading}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
