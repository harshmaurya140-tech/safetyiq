import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import GeospatialMap from './components/GeospatialMap';
import IncidentReport from './components/IncidentReport';
import { useSensorData, getRiskLevel } from './hooks/useSensorData';

// ─── Header ───────────────────────────────────────────────────────────────────
function Header({ clock, riskScore, view }) {
  const risk = getRiskLevel(riskScore);
  const titles = {
    dashboard: 'Live Risk Dashboard',
    heatmap: 'Geospatial Safety Heatmap',
    incident: 'Incident Report Generator',
  };

  return (
    <header className="flex items-center justify-between px-6 py-3 flex-shrink-0"
      style={{ background: '#0A0C10', borderBottom: '1px solid #1E2535' }}>
      <div>
        <h1 className="text-sm font-bold" style={{ color: '#94A3B8' }}>
          SafetyIQ — Industrial Safety Intelligence
        </h1>
        <p className="text-xs" style={{ color: '#374151' }}>{titles[view]}</p>
      </div>
      <div className="flex items-center gap-4">
        {/* Risk badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: `${risk.color}15`, border: `1px solid ${risk.color}30` }}>
          <div className="w-1.5 h-1.5 rounded-full blink-dot" style={{ background: risk.color }} />
          <span className="text-xs font-bold tracking-wider" style={{ color: risk.color }}>{risk.label}</span>
          <span className="text-xs" style={{ color: '#4B5563' }}>· {riskScore}/100</span>
        </div>

        {/* Live clock */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #2A3040' }}>
          <div className="w-1.5 h-1.5 rounded-full blink-dot" style={{ background: '#00C9A7' }} />
          <span className="text-xs font-mono font-medium text-white">{clock}</span>
        </div>
      </div>
    </header>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [clock, setClock] = useState('');
  const sensorData = useSensorData();
  const risk = getRiskLevel(sensorData.riskScore);
  const isCritical = risk.label === 'CRITICAL';

  // Live clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(now.toLocaleTimeString('en-IN', { hour12: false }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0D0F14' }}>
      {/* Sidebar */}
      <Sidebar activeView={activeView} onViewChange={setActiveView} criticalAlert={isCritical} />

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header clock={clock} riskScore={sensorData.riskScore} view={activeView} />

        {/* View content */}
        <main className="flex-1 min-h-0 overflow-hidden relative">
          {/* Critical border glow on entire viewport */}
          {isCritical && (
            <div className="absolute inset-0 pointer-events-none z-50"
              style={{
                boxShadow: 'inset 0 0 60px rgba(224,59,59,0.12)',
                border: '2px solid rgba(224,59,59,0.3)',
              }}
            />
          )}

          {activeView === 'dashboard' && (
            <Dashboard sensorData={sensorData} clock={clock} />
          )}
          {activeView === 'heatmap' && (
            <GeospatialMap />
          )}
          {activeView === 'incident' && (
            <IncidentReport />
          )}
        </main>
      </div>
    </div>
  );
}
