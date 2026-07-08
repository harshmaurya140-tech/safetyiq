import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getRiskLevel } from '../hooks/useSensorData';
import { getRiskAssessment } from '../services/groqService';

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ title, value, unit, icon, accentColor, subtext }) {
  return (
    <div className="stat-card flex-1 min-w-0" style={{ '--accent-color': accentColor }}>
      <div className="flex items-start justify-between mb-3">
        <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#64748B' }}>{title}</div>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
          style={{ background: `${accentColor}20` }}>
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-2">
        <div className="text-3xl font-bold tracking-tight" style={{ color: accentColor }}>{value}</div>
        {unit && <div className="text-sm mb-1" style={{ color: '#64748B' }}>{unit}</div>}
      </div>
      {subtext && <div className="text-xs mt-2" style={{ color: '#475569' }}>{subtext}</div>}
    </div>
  );
}

// ─── Risk Level Card ──────────────────────────────────────────────────────────
function RiskLevelCard({ riskScore }) {
  const risk = getRiskLevel(riskScore);
  const isCritical = risk.label === 'CRITICAL';

  return (
    <div
      className={`stat-card flex-1 min-w-0 ${isCritical ? 'critical-card' : ''}`}
      style={{
        '--accent-color': risk.color,
        border: `1px solid ${risk.color}40`,
        background: isCritical ? `rgba(224,59,59,0.08)` : '#141720',
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#64748B' }}>Current Risk Level</div>
        <div className="w-2 h-2 rounded-full blink-dot" style={{ background: risk.color }} />
      </div>
      <div className="text-3xl font-black tracking-tight mb-2" style={{ color: risk.color }}>{risk.label}</div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full" style={{ background: '#1E2535' }}>
          <div
            className="h-full rounded-full progress-bar"
            style={{ width: `${riskScore}%`, background: `linear-gradient(90deg, ${risk.color}80, ${risk.color})` }}
          />
        </div>
        <span className="text-xs font-medium" style={{ color: risk.color }}>{riskScore}/100</span>
      </div>
    </div>
  );
}

// ─── Signal Toggle ────────────────────────────────────────────────────────────
function SignalToggle({ label, description, value, onChange, color }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl transition-all duration-200"
      style={{
        background: value ? `${color}15` : 'rgba(255,255,255,0.03)',
        border: `1px solid ${value ? color + '40' : '#2A3040'}`,
      }}>
      <div>
        <div className="text-sm font-semibold" style={{ color: value ? color : '#94A3B8' }}>{label}</div>
        <div className="text-xs mt-0.5" style={{ color: '#4B5563' }}>{description}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className="relative w-12 h-6 rounded-full transition-all duration-200 flex-shrink-0"
        style={{ background: value ? color : '#2A3040' }}
      >
        <div
          className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200"
          style={{ left: value ? '26px' : '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' }}
        />
      </button>
    </div>
  );
}

// ─── Alert Item ───────────────────────────────────────────────────────────────
function AlertItem({ alert }) {
  const severityColors = {
    CRITICAL: '#E03B3B',
    WARNING: '#F59E0B',
    ELEVATED: '#FF6B2B',
    INFO: '#3B82F6',
  };
  const color = severityColors[alert.severity] || '#3B82F6';

  return (
    <div className="flex items-start gap-3 py-2.5 border-b fade-in-up" style={{ borderColor: '#1E2535' }}>
      <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: color }} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
            {alert.severity}
          </span>
          <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>{alert.zone}</span>
          <span className="text-xs ml-auto" style={{ color: '#4B5563' }}>{alert.time}</span>
        </div>
        <div className="text-xs mt-1" style={{ color: '#64748B' }}>{alert.message}</div>
      </div>
    </div>
  );
}

// ─── Gas Live Chart ───────────────────────────────────────────────────────────
function GasSparkline({ history }) {
  if (history.length < 2) return null;
  const max = 80;
  const w = 200, h = 40;
  const pts = history.map((v, i) => {
    const x = (i / (history.length - 1)) * w;
    const y = h - (v / max) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={h} className="opacity-60">
      <polyline points={pts} fill="none" stroke="#FF6B2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill="url(#gasGrad)" stroke="none"/>
      <defs>
        <linearGradient id="gasGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#FF6B2B" stopOpacity="0.3"/>
          <stop offset="100%" stopColor="#FF6B2B" stopOpacity="0"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── AI Assessment Panel ──────────────────────────────────────────────────────
function AIAssessmentPanel({ sensorState }) {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    setResponse('');
    try {
      const text = await getRiskAssessment(sensorState);
      setResponse(text);
    } catch (err) {
      setError('Failed to reach AI agent. Check your API key or network connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl p-5" style={{ background: '#141720', border: '1px solid #2A3040' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base">🤖</span>
            <h3 className="font-semibold text-white">AI Risk Agent</h3>
          </div>
          <div className="text-xs mt-0.5" style={{ color: '#4B5563' }}>Powered by Llama 3.1 via Groq</div>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
          style={{
            background: loading ? 'rgba(0,201,167,0.1)' : 'linear-gradient(135deg, #00C9A7, #00A88D)',
            color: loading ? '#00C9A7' : 'white',
            border: '1px solid rgba(0,201,167,0.3)',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? (
            <>
              <div className="spinner" style={{ borderTopColor: '#00C9A7' }} />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>⚡</span>
              <span>Send to AI Agent</span>
            </>
          )}
        </button>
      </div>

      {response && (
        <div className="ai-card p-4 fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full" style={{ background: '#00C9A7' }} />
            <span className="text-xs font-semibold" style={{ color: '#00C9A7' }}>AI ASSESSMENT</span>
            <span className="text-xs ml-auto" style={{ color: '#4B5563' }}>
              {new Date().toLocaleTimeString()}
            </span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: '#CBD5E1' }}>{response}</p>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl text-sm fade-in-up" style={{ background: 'rgba(224,59,59,0.1)', border: '1px solid rgba(224,59,59,0.3)', color: '#E03B3B' }}>
          ⚠️ {error}
        </div>
      )}

      {!response && !error && !loading && (
        <div className="text-center py-6 text-sm" style={{ color: '#374151' }}>
          Click "Send to AI Agent" to get an AI-powered risk analysis based on current sensor readings.
        </div>
      )}
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard({ sensorData, clock }) {
  const { gasLevel, temperature, o2Level, riskScore } = sensorData;
  const risk = getRiskLevel(riskScore);

  const [ptwActive, setPtwActive] = useState(false);
  const [shiftChangeover, setShiftChangeover] = useState(false);
  const [criticalAlert, setCriticalAlert] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, severity: 'INFO', zone: 'Admin Block', message: 'System startup — all sensors online.', time: '14:30:01' },
    { id: 2, severity: 'ELEVATED', zone: 'Blast Furnace', message: 'Gas level approaching threshold: 42 ppm.', time: '14:31:15' },
    { id: 3, severity: 'WARNING', zone: 'Coke Oven Battery', message: 'Temperature spike detected: 398°C.', time: '14:33:47' },
  ]);
  const [gasHistory, setGasHistory] = useState([20]);
  const alertCounterRef = useRef(4);
  const prevRiskRef = useRef('SAFE');

  // Track gas history for sparkline
  useEffect(() => {
    setGasHistory(h => [...h.slice(-19), gasLevel]);
  }, [gasLevel]);

  // Compound risk detection — all 3 signals active
  useEffect(() => {
    const gasTrigger = gasLevel > 40;
    const allActive = gasTrigger && ptwActive && shiftChangeover;
    if (allActive !== criticalAlert) {
      setCriticalAlert(allActive);
      if (allActive) {
        const now = new Date().toLocaleTimeString();
        setAlerts(prev => [
          {
            id: alertCounterRef.current++,
            severity: 'CRITICAL',
            zone: 'Plant-Wide',
            message: `Compound risk triggered: Gas ${gasLevel}ppm + Active PTW + Shift Changeover.`,
            time: now,
          },
          ...prev.slice(0, 4),
        ]);
      }
    }
  }, [gasLevel, ptwActive, shiftChangeover]);

  // Auto-generate alerts on risk level changes
  useEffect(() => {
    if (prevRiskRef.current !== risk.label) {
      const now = new Date().toLocaleTimeString();
      const msgs = {
        CRITICAL: `CRITICAL risk reached — compound sensor threshold exceeded.`,
        WARNING: `WARNING: Elevated gas at ${gasLevel}ppm. Immediate inspection advised.`,
        ELEVATED: `Risk elevated. Gas level at ${gasLevel}ppm, temp ${temperature}°C.`,
        SAFE: `Risk level returned to SAFE. All parameters within limits.`,
      };
      setAlerts(prev => [
        { id: alertCounterRef.current++, severity: risk.label, zone: 'Risk Engine', message: msgs[risk.label], time: now },
        ...prev.slice(0, 4),
      ]);
      prevRiskRef.current = risk.label;
    }
  }, [risk.label]);

  const activePermits = ptwActive ? 3 : 1;
  const workersOnSite = 47 + (shiftChangeover ? 23 : 0);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Critical Alert Banner */}
      {criticalAlert && (
        <div className="critical-banner flex items-center gap-3 px-6 py-3 sticky top-0 z-50"
          style={{ borderBottom: '1px solid rgba(224,59,59,0.5)' }}>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full blink-dot" style={{ background: '#E03B3B' }} />
            <span className="font-black text-sm tracking-wider" style={{ color: '#E03B3B' }}>
              ⚠ CRITICAL ALERT — COMPOUND RISK TRIGGERED — ALL THREE SIGNALS ACTIVE
            </span>
          </div>
          <span className="ml-auto text-xs font-medium" style={{ color: '#E03B3B' }}>{clock}</span>
        </div>
      )}

      <div className="p-6 space-y-6">
        {/* Stat Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <RiskLevelCard riskScore={riskScore} />
          <StatCard
            title="Active Permits"
            value={activePermits}
            icon="📋"
            accentColor="#FF6B2B"
            subtext={ptwActive ? 'PTW system active' : 'Normal operations'}
          />
          <StatCard
            title="Gas Level"
            value={gasLevel}
            unit="ppm"
            icon="💨"
            accentColor={gasLevel > 50 ? '#E03B3B' : gasLevel > 30 ? '#F59E0B' : '#00C9A7'}
            subtext={gasLevel > 50 ? '⚠ Above threshold' : 'Within safe range'}
          />
          <StatCard
            title="Workers On-site"
            value={workersOnSite}
            icon="👷"
            accentColor="#3B82F6"
            subtext={shiftChangeover ? '⚠ Shift changeover' : 'Single shift active'}
          />
        </div>

        {/* Main Grid: Compound Risk Engine + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Compound Risk Engine */}
          <div className="rounded-2xl p-5" style={{ background: '#141720', border: '1px solid #2A3040' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-white flex items-center gap-2">
                  <span>⚙️</span> Compound Risk Engine
                </h2>
                <p className="text-xs mt-0.5" style={{ color: '#4B5563' }}>
                  Simultaneous activation triggers CRITICAL alert
                </p>
              </div>
              {criticalAlert && (
                <span className="text-xs font-bold px-2 py-1 rounded-full blink-dot"
                  style={{ background: 'rgba(224,59,59,0.2)', color: '#E03B3B', border: '1px solid rgba(224,59,59,0.4)' }}>
                  ALL ACTIVE
                </span>
              )}
            </div>

            <div className="space-y-3">
              {/* Gas Sensor — live read-only */}
              <div className="p-4 rounded-xl" style={{
                background: gasLevel > 40 ? 'rgba(224,59,59,0.1)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${gasLevel > 40 ? 'rgba(224,59,59,0.4)' : '#2A3040'}`,
              }}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-sm font-semibold" style={{ color: gasLevel > 40 ? '#E03B3B' : '#94A3B8' }}>
                      Signal 1 — Gas Sensor
                    </div>
                    <div className="text-xs" style={{ color: '#4B5563' }}>Live PPM feed (auto-updates every 3s)</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black" style={{ color: gasLevel > 40 ? '#E03B3B' : '#FF6B2B' }}>
                      {gasLevel}
                    </div>
                    <div className="text-xs" style={{ color: '#4B5563' }}>ppm</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <GasSparkline history={gasHistory} />
                  <div className="flex flex-col gap-1 text-xs ml-auto" style={{ color: '#4B5563' }}>
                    <span>Threshold: 50 ppm</span>
                    <span className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: gasLevel > 40 ? '#E03B3B' : '#00C9A7' }} />
                      {gasLevel > 40 ? 'TRIGGERED' : 'Normal'}
                    </span>
                  </div>
                </div>
              </div>

              <SignalToggle
                label="Signal 2 — Active PTW"
                description="Permit-to-Work system override (toggle to activate)"
                value={ptwActive}
                onChange={setPtwActive}
                color="#F59E0B"
              />

              <SignalToggle
                label="Signal 3 — Shift Changeover"
                description="Active shift transition period (toggle to activate)"
                value={shiftChangeover}
                onChange={setShiftChangeover}
                color="#FF6B2B"
              />
            </div>

            {/* Compound status */}
            <div className="mt-4 p-3 rounded-xl flex items-center gap-3"
              style={{
                background: criticalAlert ? 'rgba(224,59,59,0.12)' : 'rgba(0,201,167,0.08)',
                border: `1px solid ${criticalAlert ? 'rgba(224,59,59,0.4)' : 'rgba(0,201,167,0.3)'}`,
              }}>
              <div className="w-2 h-2 rounded-full blink-dot"
                style={{ background: criticalAlert ? '#E03B3B' : '#00C9A7' }} />
              <span className="text-xs font-semibold"
                style={{ color: criticalAlert ? '#E03B3B' : '#00C9A7' }}>
                {criticalAlert ? '⚠ COMPOUND RISK — Immediate evacuation protocol advised' : 'Compound risk engine nominal — monitoring...'}
              </span>
            </div>
          </div>

          {/* Live Alert Feed */}
          <div className="rounded-2xl p-5" style={{ background: '#141720', border: '1px solid #2A3040' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-white flex items-center gap-2">
                <span>🔔</span> Live Alert Feed
              </h2>
              <span className="text-xs px-2 py-1 rounded-full"
                style={{ background: 'rgba(255,107,43,0.1)', color: '#FF6B2B', border: '1px solid rgba(255,107,43,0.2)' }}>
                {alerts.length} Active
              </span>
            </div>
            <div className="space-y-0 overflow-y-auto" style={{ maxHeight: '280px' }}>
              {alerts.map(alert => (
                <AlertItem key={alert.id} alert={alert} />
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Sensor Data */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-4" style={{ background: '#141720', border: '1px solid #2A3040' }}>
            <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#64748B' }}>Temperature</div>
            <div className="text-2xl font-bold" style={{ color: temperature > 400 ? '#E03B3B' : '#FF6B2B' }}>{temperature}°C</div>
            <div className="text-xs mt-1" style={{ color: '#4B5563' }}>Normal: 280–380°C</div>
            <div className="h-1 rounded-full mt-3" style={{ background: '#1E2535' }}>
              <div className="h-full rounded-full progress-bar"
                style={{ width: `${((temperature - 280) / 140) * 100}%`, background: temperature > 400 ? '#E03B3B' : '#FF6B2B' }} />
            </div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: '#141720', border: '1px solid #2A3040' }}>
            <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#64748B' }}>O₂ Level</div>
            <div className="text-2xl font-bold" style={{ color: o2Level < 19.5 ? '#E03B3B' : '#00C9A7' }}>{o2Level}%</div>
            <div className="text-xs mt-1" style={{ color: '#4B5563' }}>Normal: 20.9% — Danger: &lt;19.5%</div>
            <div className="h-1 rounded-full mt-3" style={{ background: '#1E2535' }}>
              <div className="h-full rounded-full progress-bar"
                style={{ width: `${(o2Level / 20.9) * 100}%`, background: o2Level < 19.5 ? '#E03B3B' : '#00C9A7' }} />
            </div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: '#141720', border: '1px solid #2A3040' }}>
            <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#64748B' }}>Compound Score</div>
            <div className="text-2xl font-bold" style={{ color: risk.color }}>{riskScore}/100</div>
            <div className="text-xs mt-1" style={{ color: '#4B5563' }}>Gas + Temp + O₂ composite</div>
            <div className="h-1 rounded-full mt-3" style={{ background: '#1E2535' }}>
              <div className="h-full rounded-full progress-bar"
                style={{ width: `${riskScore}%`, background: `linear-gradient(90deg, ${risk.color}80, ${risk.color})` }} />
            </div>
          </div>
        </div>

        {/* AI Assessment */}
        <AIAssessmentPanel sensorState={{ gasLevel, temperature, o2Level, riskScore, ptw: ptwActive, shiftChangeover }} />
      </div>
    </div>
  );
}
