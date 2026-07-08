/**
 * Groq API service using direct fetch calls (browser-safe, no SDK dependency issues)
 * Model: llama-3.1-8b-instant
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

async function callGroq(messages, maxTokens = 400) {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages,
      max_tokens: maxTokens,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'No response from AI.';
}

/**
 * Calls Groq API for a concise 3-sentence risk assessment
 */
export async function getRiskAssessment({ gasLevel, temperature, o2Level, riskScore, ptw, shiftChangeover }) {
  const prompt = `You are an industrial safety AI for a steel plant. Analyze the following live sensor readings and provide a 3-sentence risk assessment for the plant safety team.

Sensor Data:
- Gas Level: ${gasLevel} ppm (threshold: 50 ppm)
- Temperature: ${temperature}°C (normal range: 280–380°C)
- O2 Level: ${o2Level}% (normal: 20.9%)
- Compound Risk Score: ${riskScore}/100
- Active Permit-to-Work: ${ptw ? 'YES' : 'NO'}
- Shift Changeover Active: ${shiftChangeover ? 'YES' : 'NO'}

Provide: (1) Current risk status, (2) Key hazard factors, (3) Immediate recommended actions. Be direct, technical, and concise.`;

  return callGroq([{ role: 'user', content: prompt }], 300);
}

/**
 * Calls Groq API to generate a formal DGFASLI-compliant incident report
 */
export async function generateIncidentReport({ incidentId, zone, triggers, riskScore, description, timestamp }) {
  const triggerList = triggers.join(', ') || 'None';

  const prompt = `You are a certified industrial safety officer. Generate a formal DGFASLI-compliant incident report for the following incident at a steel manufacturing plant.

Incident Details:
- Incident ID: ${incidentId}
- Timestamp: ${timestamp}
- Zone: ${zone}
- Trigger Signals: ${triggerList}
- Risk Score: ${riskScore}/100
- Description: ${description}

Generate a structured formal report with:
1. INCIDENT SUMMARY (2-3 sentences)
2. HAZARD ANALYSIS (what went wrong and why)
3. REGULATORY REFERENCES: Cite OISD-STD-105, Factory Act 1948 Section 87, and any other relevant standards
4. IMMEDIATE CORRECTIVE ACTIONS (numbered list of 4-5 actions)
5. PREVENTIVE MEASURES (numbered list of 3-4 long-term measures)
6. REPORTING AUTHORITY: State authority to whom this must be reported per DGFASLI guidelines

Be formal, precise, and technically accurate for Indian industrial safety regulations.`;

  return callGroq([{ role: 'user', content: prompt }], 800);
}
