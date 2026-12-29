// Secure frontend API client for SONIQ backend (/api/*).
// NEVER holds or exposes the Gemini API key in browser JavaScript.

export async function checkBackendHealth({ timeoutMs = 4000 } = {}) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { reachable: false, geminiConfigured: false, reason: 'offline' };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/api/health', { signal: controller.signal });
    if (!res.ok) {
      return { reachable: false, geminiConfigured: false, reason: `http_${res.status}` };
    }
    const data = await res.json();
    return {
      reachable: true,
      geminiConfigured: Boolean(data.geminiConfigured),
      model: data.model || '',
      storedIncidentsCount: data.storedIncidentsCount || 0,
    };
  } catch {
    return { reachable: false, geminiConfigured: false, reason: 'backend_unreachable' };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function askGeminiEcho(message, language = 'en', history = [], { timeoutMs = 16000 } = {}) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, reason: 'offline' };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('/api/echo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message,
        language,
        history: history.slice(-8).map((m) => ({
          sender: m.sender,
          text: m.text,
        })),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        reason: data.reason || `http_${res.status}`,
        detail: data.detail || '',
      };
    }

    return {
      ok: true,
      reply: {
        ...data.reply,
        provider: 'gemini',
        model: data.model || '',
      },
    };
  } catch (err) {
    return {
      ok: false,
      reason: err?.name === 'AbortError' ? 'timeout' : 'backend_unreachable',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function syncIncidentsToBackend(incidents = [], { timeoutMs = 6000 } = {}) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, reason: 'offline' };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ incidents }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return { ok: false, reason: data.reason || `http_${res.status}` };
    }
    return { ok: true, ...data };
  } catch {
    return { ok: false, reason: 'backend_unreachable' };
  } finally {
    window.clearTimeout(timer);
  }
}
