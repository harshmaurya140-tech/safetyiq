import { useState, useEffect, useRef } from 'react';

/**
 * useSensorData - Simulates live industrial sensor data
 * - Gas PPM: drifts 20 → 75 over 60s, then resets
 * - Temperature: random walk 280–420°C
 * - O2 Level: inversely correlated with gas
 * - Risk Score: compound calculation from all three
 */
export function useSensorData() {
  const [gasLevel, setGasLevel] = useState(20);
  const [temperature, setTemperature] = useState(320);
  const [o2Level, setO2Level] = useState(20.9);
  const [riskScore, setRiskScore] = useState(15);

  const cycleRef = useRef(0); // 0-20 steps (each 3s = 60s cycle)
  const tempRef = useRef(320);

  useEffect(() => {
    const interval = setInterval(() => {
      cycleRef.current = (cycleRef.current + 1) % 21;
      const step = cycleRef.current;

      // Gas: drifts 20 → 75 over 20 steps, then resets
      const baseGas = step === 0 ? 20 : 20 + (55 * step / 20);
      const gas = Math.max(0, baseGas + (Math.random() - 0.5) * 4);
      const gasRounded = Math.round(gas * 10) / 10;

      // Temperature: random walk with momentum
      const tempDelta = (Math.random() - 0.5) * 12;
      tempRef.current = Math.min(420, Math.max(280, tempRef.current + tempDelta));
      const temp = Math.round(tempRef.current);

      // O2: inversely correlated — as gas rises, O2 drops from 20.9 to ~19.5
      const o2 = Math.max(18.0, 20.9 - (gas / 75) * 1.4 + (Math.random() - 0.5) * 0.1);
      const o2Rounded = Math.round(o2 * 100) / 100;

      // Risk score: compound formula (0-100)
      const gasScore = Math.min(40, (gas / 75) * 40);       // up to 40 points
      const tempScore = Math.min(30, ((temp - 280) / 140) * 30); // up to 30 points
      const o2Score = Math.min(30, ((20.9 - o2) / 2.9) * 30);   // up to 30 points
      const score = Math.round(gasScore + tempScore + o2Score);

      setGasLevel(gasRounded);
      setTemperature(temp);
      setO2Level(o2Rounded);
      setRiskScore(Math.min(100, score));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return { gasLevel, temperature, o2Level, riskScore };
}

/**
 * getRiskLevel - Maps risk score to level label + styling
 */
export function getRiskLevel(score) {
  if (score >= 75) return { label: 'CRITICAL', color: '#E03B3B', bg: 'rgba(224,59,59,0.15)', badge: 'badge-critical' };
  if (score >= 50) return { label: 'WARNING', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', badge: 'badge-warning' };
  if (score >= 25) return { label: 'ELEVATED', color: '#FF6B2B', bg: 'rgba(255,107,43,0.15)', badge: 'badge-elevated' };
  return { label: 'SAFE', color: '#22C55E', bg: 'rgba(34,197,94,0.15)', badge: 'badge-safe' };
}
