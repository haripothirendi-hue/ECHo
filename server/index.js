import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data.json');

// Minimal .env loader (no external dependencies required)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, '.env.local'));
loadEnvFile(path.join(ROOT_DIR, '.env'));

const PORT = Number(process.env.SONIQ_API_PORT || 8787);
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-flash-lite-latest').trim();

const VALID_CATEGORIES = new Set([
  'electrical',
  'excavation',
  'fire',
  'gas_chemical',
  'height_fall',
  'machinery',
  'falling_objects',
  'unsafe_conditions',
  'slip_trip',
  'medical',
  'other',
]);

const VALID_SEVERITIES = new Set(['critical', 'warning', 'info']);

function buildSystemInstruction(language) {
  const langRule =
    language === 'te'
      ? 'Respond in simple, natural, professional Telugu (తెలుగు) suitable for industrial and open-pit mining workers in Andhra Pradesh. Use clear, short sentences.'
      : language === 'tenglish'
      ? 'Respond in natural spoken Tenglish (Telugu expressed in English/Roman letters, e.g., "Dayachesi pramada prantaaniki dooranga undandi."). Do NOT reply in plain English sentences. Also provide "speechText" in natural Telugu script (తెలుగు) for voice synthesis.'
      : 'Respond in clear, calm, simple workplace safety English.';

  return [
    'You are ECHO, the calm, professional worker protection assistant inside SONIQ (industrial & surface/open-pit mining environments).',
    langRule,
    'Core purpose: help workers understand safety procedures, identify hazards, give immediate conservative protective instructions, help report incidents, and explain worker rights, insurance, and welfare schemes.',
    'Strict safety restrictions:',
    '- NEVER encourage workers to approach dangerous machinery or active blasting areas.',
    '- NEVER instruct workers to repair or test electrical equipment themselves.',
    '- NEVER replace approved emergency procedures.',
    '- NEVER claim an emergency call, SMS, or notification was delivered without confirmation.',
    '- NEVER give unsupported medical diagnoses or speculative technical instructions.',
    '- Always prioritize moving away from danger, following site emergency procedures, and notifying authorized safety personnel.',
    '- Always remind workers briefly when relevant that ECHO is an assistance system, not a replacement for trained safety officers.',
    'Return ONLY valid JSON with this exact schema (no markdown fences):',
    '{"text":"1-3 concise sentences","steps":["step 1","step 2","step 3"],"speechText":"concise spoken version","severity":"critical|warning|info","category":"electrical|excavation|fire|gas_chemical|height_fall|machinery|falling_objects|unsafe_conditions|slip_trip|medical|other","canReportHazard":true}',
  ].join('\n');
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('payload_too_large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('invalid_json'));
      }
    });
    req.on('error', reject);
  });
}

function readServerStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch {
    // ignore corrupt file
  }
  return { syncedIncidents: [], lastSyncedAt: null };
}

function writeServerStore(store) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // ignore write failure
  }
}

function parseJsonSafe(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function handleEchoRequest(req, res) {
  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, reason: err.message });
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const language = ['en', 'te', 'tenglish'].includes(body.language) ? body.language : 'en';
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

  if (!message) {
    return sendJson(res, 400, { ok: false, reason: 'empty_message' });
  }

  if (!GEMINI_API_KEY) {
    return sendJson(res, 503, {
      ok: false,
      reason: 'missing_key',
      detail: 'GEMINI_API_KEY is not configured on the backend server (.env.local).',
    });
  }

  const contents = [];
  for (const turn of history) {
    if (!turn || typeof turn.text !== 'string' || !turn.text.trim()) continue;
    contents.push({
      role: turn.sender === 'worker' ? 'user' : 'model',
      parts: [{ text: turn.text.trim() }],
    });
  }
  contents.push({ role: 'user', parts: [{ text: message }] });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemInstruction(language) }],
        },
        contents,
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 480,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!upstream.ok) {
      let errMsg = `Gemini API returned HTTP ${upstream.status}`;
      try {
        const errJson = await upstream.json();
        if (errJson?.error?.message) errMsg = errJson.error.message;
      } catch {
        // ignore JSON parse failure
      }
      return sendJson(res, 502, {
        ok: false,
        reason: `http_${upstream.status}`,
        detail: errMsg,
      });
    }

    const data = await upstream.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!rawText) {
      return sendJson(res, 502, { ok: false, reason: 'empty_response' });
    }

    let parsed;
    try {
      parsed = parseJsonSafe(rawText);
    } catch {
      return sendJson(res, 200, {
        ok: true,
        provider: 'gemini',
        model: GEMINI_MODEL,
        reply: {
          text: rawText.slice(0, 600),
          steps: [],
          speechText: rawText.slice(0, 260),
          severity: 'info',
          category: 'other',
          canReportHazard: false,
          ruleId: 'gemini_general',
        },
      });
    }

    const text = typeof parsed.text === 'string' && parsed.text.trim() ? parsed.text.trim() : '';
    if (!text) {
      return sendJson(res, 502, { ok: false, reason: 'invalid_payload' });
    }
    const steps = Array.isArray(parsed.steps)
      ? parsed.steps.map((s) => String(s).trim()).filter(Boolean).slice(0, 5)
      : [];
    const severity = VALID_SEVERITIES.has(parsed.severity) ? parsed.severity : 'info';
    const category = VALID_CATEGORIES.has(parsed.category) ? parsed.category : 'other';
    const canReportHazard = Boolean(parsed.canReportHazard);
    const speechText =
      typeof parsed.speechText === 'string' && parsed.speechText.trim()
        ? parsed.speechText.trim()
        : `${text} ${steps[0] || ''}`.trim();

    return sendJson(res, 200, {
      ok: true,
      provider: 'gemini',
      model: GEMINI_MODEL,
      reply: {
        text,
        steps,
        speechText,
        severity,
        category,
        canReportHazard,
        ruleId: `gemini_${category}`,
      },
    });
  } catch (err) {
    return sendJson(res, 504, {
      ok: false,
      reason: err?.name === 'AbortError' ? 'timeout' : 'network_error',
      detail: err?.message || 'Unable to reach Gemini API from backend.',
    });
  } finally {
    clearTimeout(timer);
  }
}

async function handleSyncRequest(req, res) {
  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, reason: err.message });
  }

  const incoming = Array.isArray(body.incidents) ? body.incidents : [];
  const store = readServerStore();
  const byId = new Map(store.syncedIncidents.map((inc) => [inc.id, inc]));
  for (const inc of incoming) {
    if (inc && inc.id) {
      byId.set(inc.id, {
        ...inc,
        syncStatus: 'synced_server',
        serverSyncedAt: Date.now(),
      });
    }
  }
  const updated = {
    syncedIncidents: Array.from(byId.values()).slice(0, 200),
    lastSyncedAt: Date.now(),
  };
  writeServerStore(updated);

  return sendJson(res, 200, {
    ok: true,
    syncedCount: incoming.length,
    totalStored: updated.syncedIncidents.length,
    lastSyncedAt: updated.lastSyncedAt,
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  const url = (req.url || '').split('?')[0];

  if (req.method === 'GET' && url === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      backend: 'soniq-local-api',
      geminiConfigured: Boolean(GEMINI_API_KEY),
      model: GEMINI_MODEL,
      storedIncidentsCount: readServerStore().syncedIncidents.length,
    });
  }

  if (req.method === 'POST' && url === '/api/echo') {
    return handleEchoRequest(req, res);
  }

  if (req.method === 'POST' && url === '/api/sync') {
    return handleSyncRequest(req, res);
  }

  if (req.method === 'GET' && url === '/api/sync') {
    const store = readServerStore();
    return sendJson(res, 200, { ok: true, ...store });
  }

  return sendJson(res, 404, { ok: false, reason: 'not_found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(
    `[SONIQ API] listening on http://127.0.0.1:${PORT} (geminiConfigured=${Boolean(
      GEMINI_API_KEY
    )}, model=${GEMINI_MODEL})`
  );
});
