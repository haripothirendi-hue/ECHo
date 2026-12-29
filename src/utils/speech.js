// Safe browser Web Speech API helpers (no paid APIs, honest state detection).

export function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported() {
  return Boolean(getSpeechRecognitionCtor());
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export async function queryMicrophonePermission() {
  if (typeof navigator === 'undefined') return 'unsupported';
  if (!navigator.mediaDevices?.getUserMedia && !isSpeechRecognitionSupported()) {
    return 'unsupported';
  }
  try {
    if (navigator.permissions?.query) {
      const status = await navigator.permissions.query({ name: 'microphone' });
      return status.state; // 'granted' | 'prompt' | 'denied'
    }
  } catch {
    // Some browsers don't support querying 'microphone' via Permissions API
  }
  return 'prompt';
}

export async function requestMicrophoneAccess() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return { ok: true, skipped: true };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Immediately stop test tracks so SpeechRecognition can claim the mic cleanly
    stream.getTracks().forEach((track) => track.stop());
    return { ok: true };
  } catch (err) {
    const name = err?.name || '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return { ok: false, reason: 'not-allowed' };
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return { ok: false, reason: 'audio-capture' };
    }
    return { ok: false, reason: name || 'mic-error' };
  }
}

export function getAvailableVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  try {
    return window.speechSynthesis.getVoices?.() || [];
  } catch {
    return [];
  }
}

export function hasVoiceForLang(langCode) {
  if (!langCode) return false;
  const prefix = langCode.slice(0, 2).toLowerCase();
  return getAvailableVoices().some(
    (v) => v.lang && v.lang.toLowerCase().startsWith(prefix)
  );
}

export function stopSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synthesis cancel errors
  }
}

export function speakText(
  text,
  langCode = 'en-IN',
  { onStart, onEnd, onError, fallbackLang = 'en-IN' } = {}
) {
  if (!isSpeechSynthesisSupported() || !text) {
    onEnd?.();
    return { started: false, usedFallbackVoice: false };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = getAvailableVoices();

    const exactMatch = voices.find(
      (v) => v.lang && v.lang.toLowerCase() === langCode.toLowerCase()
    );
    const prefixMatch = voices.find(
      (v) => v.lang && v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())
    );
    const fallbackMatch = voices.find(
      (v) => v.lang && v.lang.toLowerCase().startsWith(fallbackLang.slice(0, 2).toLowerCase())
    );

    const chosenVoice = exactMatch || prefixMatch || fallbackMatch || null;
    const usedFallbackVoice = !exactMatch && !prefixMatch && langCode.toLowerCase().startsWith('te');

    utterance.lang = chosenVoice?.lang || langCode;
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }
    utterance.rate = langCode.startsWith('te') ? 0.92 : 0.96;
    utterance.pitch = 1.0;

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onError?.();

    window.speechSynthesis.speak(utterance);
    return { started: true, usedFallbackVoice };
  } catch {
    onError?.();
    return { started: false, usedFallbackVoice: false };
  }
}
