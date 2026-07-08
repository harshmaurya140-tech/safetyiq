import React from 'react';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Live Risk Dashboard',
    shortLabel: 'Dashboard',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    id: 'heatmap',
    label: 'Geospatial Heatmap',
    shortLabel: 'Heatmap',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5"/>
      </svg>
    ),
  },
  {
    id: 'incident',
    label: 'Incident Reports',
    shortLabel: 'Reports',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
];

export default function Sidebar({ activeView, onViewChange, criticalAlert }) {
  return (
    <aside className="flex flex-col w-16 md:w-64 h-full flex-shrink-0 transition-all duration-300"
      style={{ background: '#0A0C10', borderRight: '1px solid #1E2535' }}>
      
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: '#1E2535' }}>
        <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #FF6B2B, #FF8C5A)' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <path d="M12 2L4 6v6c0 5.5 3.5 10.7 8 12 4.5-1.3 8-6.5 8-12V6l-8-4z"/>
            <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
        </div>
        <div className="hidden md:block">
          <div className="font-bold text-white text-lg leading-tight tracking-tight">SafetyIQ</div>
          <div className="text-xs font-medium" style={{ color: '#FF6B2B' }}>Industrial Intelligence</div>
        </div>
      </div>

      {/* Critical alert indicator */}
      {criticalAlert && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg text-center hidden md:block"
          style={{ background: 'rgba(224,59,59,0.15)', border: '1px solid rgba(224,59,59,0.4)' }}>
          <div className="flex items-center gap-2 justify-center">
            <div className="w-2 h-2 rounded-full blink-dot" style={{ background: '#E03B3B' }}/>
            <span className="text-xs font-semibold" style={{ color: '#E03B3B' }}>CRITICAL ALERT</span>
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 pt-4 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className="relative w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group"
              style={{
                background: isActive ? 'rgba(255,107,43,0.12)' : 'transparent',
                color: isActive ? '#FF6B2B' : '#94A3B8',
                border: isActive ? '1px solid rgba(255,107,43,0.25)' : '1px solid transparent',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.color = '#E2E8F0';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#94A3B8';
                }
              }}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                  style={{ background: '#FF6B2B' }} />
              )}
              <span className="flex-shrink-0">{item.icon}</span>
              <span className="hidden md:block font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom status */}
      <div className="p-4 border-t hidden md:block" style={{ borderColor: '#1E2535' }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full blink-dot" style={{ background: '#00C9A7' }}/>
          <span className="text-xs" style={{ color: '#64748B' }}>All systems nominal</span>
        </div>
        <div className="text-xs mt-1" style={{ color: '#374151' }}>v2.4.1 — DGFASLI Compliant</div>
      </div>
    </aside>
  );
}
