import React, { useState, useCallback } from 'react';
import { generateIncidentReport } from '../services/groqService';

const ZONES = [
  'Coke Oven Battery',
  'Blast Furnace',
  'Gas Storage',
  'Steel Rolling Mill',
  'Admin Block',
  'Maintenance Bay',
];

const TRIGGER_SIGNALS = [
  { id: 'gas', label: 'Gas Sensor Trigger', description: 'Gas level exceeded threshold (>50 ppm)' },
  { id: 'ptw', label: 'Active PTW', description: 'Permit-to-Work was active during incident' },
  { id: 'shift', label: 'Shift Changeover', description: 'Incident occurred during shift transition' },
  { id: 'temp', label: 'Temperature Spike', description: 'Temperature exceeded safe operating range' },
  { id: 'o2', label: 'O₂ Deficiency', description: 'Oxygen level dropped below 19.5%' },
];

function generateIncidentId() {
  const date = new Date();
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = date.getFullYear().toString().slice(-2);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INC-${yy}${mm}${dd}-${rand}`;
}

function calcRiskScore(zone, triggers) {
  let score = 0;
  const zoneBaseScores = {
    'Coke Oven Battery': 30,
    'Blast Furnace': 25,
    'Gas Storage': 22,
    'Steel Rolling Mill': 12,
    'Admin Block': 5,
    'Maintenance Bay': 10,
  };
  score += zoneBaseScores[zone] || 10;
  score += triggers.includes('gas') ? 20 : 0;
  score += triggers.includes('ptw') ? 15 : 0;
  score += triggers.includes('shift') ? 10 : 0;
  score += triggers.includes('temp') ? 10 : 0;
  score += triggers.includes('o2') ? 15 : 0;
  return Math.min(100, score);
}

// ─── Report Display Component ─────────────────────────────────────────────────
function ReportDisplay({ report, incidentId, zone, triggers, riskScore, timestamp }) {
  const riskColor = riskScore >= 75 ? '#E03B3B' : riskScore >= 50 ? '#F59E0B' : riskScore >= 25 ? '#FF6B2B' : '#22C55E';
  const riskLabel = riskScore >= 75 ? 'CRITICAL' : riskScore >= 50 ? 'WARNING' : riskScore >= 25 ? 'ELEVATED' : 'SAFE';

  const handlePrint = () => {
    window.print();
  };

  // Format the AI report text with some structure
  const lines = report.split('\n').filter(l => l.trim());

  return (
    <div className="fade-in-up space-y-4">
      {/* Report Header Card */}
      <div className="rounded-2xl p-5 ai-card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full" style={{ background: '#00C9A7' }} />
              <span className="text-xs font-bold tracking-wider" style={{ color: '#00C9A7' }}>DGFASLI INCIDENT REPORT</span>
            </div>
            <h2 className="text-xl font-black text-white">{incidentId}</h2>
            <p className="text-xs mt-1" style={{ color: '#4B5563' }}>{timestamp}</p>
          </div>
          <div className="text-right">
            <div className="text-xs mb-1" style={{ color: '#64748B' }}>Risk Score</div>
            <div className="text-3xl font-black" style={{ color: riskColor }}>{riskScore}</div>
            <div className="text-xs font-bold" style={{ color: riskColor }}>{riskLabel}</div>
          </div>
        </div>

        {/* Meta row */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          <div className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <div className="text-xs" style={{ color: '#4B5563' }}>Location</div>
            <div className="text-sm font-semibold text-white mt-0.5">{zone}</div>
          </div>
          <div className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <div className="text-xs" style={{ color: '#4B5563' }}>Triggers</div>
            <div className="text-sm font-semibold text-white mt-0.5">{triggers.length} Signal{triggers.length !== 1 ? 's' : ''}</div>
          </div>
          <div className="rounded-xl p-3 col-span-2 md:col-span-1" style={{ background: 'rgba(0,0,0,0.3)' }}>
            <div className="text-xs" style={{ color: '#4B5563' }}>Regulatory Refs</div>
            <div className="text-xs font-semibold mt-0.5" style={{ color: '#00C9A7' }}>OISD-105 · FA-1948 §87</div>
          </div>
        </div>

        {/* Trigger badges */}
        {triggers.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {triggers.map(t => {
              const sig = TRIGGER_SIGNALS.find(s => s.id === t);
              return (
                <span key={t} className="text-xs px-2.5 py-1 rounded-full font-medium"
                  style={{ background: 'rgba(224,59,59,0.15)', color: '#E03B3B', border: '1px solid rgba(224,59,59,0.3)' }}>
                  ⚠ {sig?.label}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Report Body */}
      <div className="rounded-2xl p-5" style={{ background: '#141720', border: '1px solid #2A3040' }}>
        <div className="flex items-center gap-2 mb-4">
          <span>📄</span>
          <h3 className="font-bold text-white">Full Report — AI Generated</h3>
          <span className="text-xs ml-auto px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(0,201,167,0.1)', color: '#00C9A7', border: '1px solid rgba(0,201,167,0.2)' }}>
            Llama 3.1 · Groq
          </span>
        </div>
        <div className="prose-sm space-y-2 overflow-y-auto" style={{ maxHeight: '400px' }}>
          {lines.map((line, i) => {
            const isHeading = /^[0-9]+\.|^#{1,3}\s/.test(line.trim()) || line.trim().toUpperCase() === line.trim() && line.trim().length < 60;
            if (isHeading) {
              return (
                <div key={i} className="text-sm font-bold mt-4 mb-1" style={{ color: '#FF6B2B' }}>
                  {line.replace(/^#{1,3}\s/, '')}
                </div>
              );
            }
            return (
              <p key={i} className="text-sm leading-relaxed" style={{ color: '#CBD5E1' }}>
                {line}
              </p>
            );
          })}
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={handlePrint}
        className="w-full flex items-center justify-center gap-3 py-3 rounded-xl font-semibold transition-all duration-200"
        style={{
          background: 'linear-gradient(135deg, #FF6B2B, #FF8C5A)',
          color: 'white',
          border: 'none',
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
        onMouseLeave={e => e.currentTarget.style.opacity = '1'}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Download as PDF (Print Dialog)
      </button>
    </div>
  );
}

// ─── Main Incident Report Page ────────────────────────────────────────────────
export default function IncidentReport() {
  const [incidentId] = useState(generateIncidentId);
  const [zone, setZone] = useState('Coke Oven Battery');
  const [triggers, setTriggers] = useState([]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [reportTimestamp, setReportTimestamp] = useState('');

  const riskScore = calcRiskScore(zone, triggers);
  const riskColor = riskScore >= 75 ? '#E03B3B' : riskScore >= 50 ? '#F59E0B' : riskScore >= 25 ? '#FF6B2B' : '#22C55E';
  const riskLabel = riskScore >= 75 ? 'CRITICAL' : riskScore >= 50 ? 'WARNING' : riskScore >= 25 ? 'ELEVATED' : 'SAFE';

  const toggleTrigger = (id) => {
    setTriggers(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const handleGenerate = async () => {
    if (!description.trim()) {
      setError('Please provide an incident description.');
      return;
    }
    setLoading(true);
    setError('');
    setReport(null);
    const ts = new Date().toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'medium' });
    setReportTimestamp(ts);
    try {
      const triggerLabels = triggers.map(t => TRIGGER_SIGNALS.find(s => s.id === t)?.label || t);
      const text = await generateIncidentReport({
        incidentId,
        zone,
        triggers: triggerLabels,
        riskScore,
        description,
        timestamp: ts,
      });
      setReport(text);
    } catch (err) {
      setError('Failed to generate report. Check your API key or network connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-3">
            <span className="text-2xl">📋</span>
            Incident Report Generator
          </h1>
          <p className="text-sm mt-1" style={{ color: '#4B5563' }}>
            DGFASLI-compliant incident reporting with AI-assisted documentation
          </p>
        </div>

        {/* Form */}
        <div className="rounded-2xl p-6 space-y-5" style={{ background: '#141720', border: '1px solid #2A3040' }}>
          {/* ID + Zone Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748B' }}>
                Incident ID
              </label>
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl"
                style={{ background: '#0D0F14', border: '1px solid #2A3040' }}>
                <span className="text-sm font-mono font-bold" style={{ color: '#FF6B2B' }}>{incidentId}</span>
                <span className="text-xs ml-auto" style={{ color: '#374151' }}>Auto-generated</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748B' }}>
                Zone / Location
              </label>
              <select
                value={zone}
                onChange={e => setZone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium appearance-none"
                style={{
                  background: '#0D0F14',
                  border: '1px solid #2A3040',
                  color: '#E2E8F0',
                  outline: 'none',
                }}
              >
                {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
          </div>

          {/* Risk Score Auto-Calc */}
          <div className="p-4 rounded-xl" style={{ background: '#0D0F14', border: `1px solid ${riskColor}40` }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#64748B' }}>
                Auto-Calculated Risk Score
              </span>
              <span className="text-sm font-black" style={{ color: riskColor }}>{riskLabel} — {riskScore}/100</span>
            </div>
            <div className="h-2 rounded-full" style={{ background: '#1E2535' }}>
              <div className="h-full rounded-full progress-bar"
                style={{ width: `${riskScore}%`, background: `linear-gradient(90deg, ${riskColor}80, ${riskColor})` }} />
            </div>
            <p className="text-xs mt-2" style={{ color: '#374151' }}>Score increases with zone criticality and trigger signals selected</p>
          </div>

          {/* Trigger Signals */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#64748B' }}>
              Trigger Signals
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {TRIGGER_SIGNALS.map(sig => (
                <label
                  key={sig.id}
                  className="flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200"
                  style={{
                    background: triggers.includes(sig.id) ? 'rgba(224,59,59,0.1)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${triggers.includes(sig.id) ? 'rgba(224,59,59,0.4)' : '#2A3040'}`,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={triggers.includes(sig.id)}
                    onChange={() => toggleTrigger(sig.id)}
                    className="mt-0.5 flex-shrink-0 accent-orange-500"
                    style={{ accentColor: '#FF6B2B' }}
                  />
                  <div>
                    <div className="text-sm font-semibold" style={{ color: triggers.includes(sig.id) ? '#E03B3B' : '#94A3B8' }}>
                      {sig.label}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: '#4B5563' }}>{sig.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#64748B' }}>
              Incident Description *
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe what happened, when it was noticed, immediate actions taken, and personnel involved..."
              className="w-full px-4 py-3 rounded-xl text-sm resize-none"
              style={{
                background: '#0D0F14',
                border: `1px solid ${description ? '#2A3040' : error ? 'rgba(224,59,59,0.4)' : '#2A3040'}`,
                color: '#E2E8F0',
                outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = '#FF6B2B'}
              onBlur={e => e.target.style.borderColor = '#2A3040'}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(224,59,59,0.1)', border: '1px solid rgba(224,59,59,0.3)', color: '#E03B3B' }}>
              ⚠️ {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-base transition-all duration-200"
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
                <span>Generating DGFASLI Report...</span>
              </>
            ) : (
              <>
                <span>🤖</span>
                <span>Generate AI Report</span>
              </>
            )}
          </button>
        </div>

        {/* Generated Report */}
        {report && (
          <ReportDisplay
            report={report}
            incidentId={incidentId}
            zone={zone}
            triggers={triggers}
            riskScore={riskScore}
            timestamp={reportTimestamp}
          />
        )}
      </div>
    </div>
  );
}
