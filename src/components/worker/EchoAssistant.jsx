import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Trash2,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Cpu,
  ShieldAlert,
  Loader2,
} from 'lucide-react';
import { EchoMark } from '../BrandMark';
import {
  ECHO_LANGUAGES,
  ECHO_QUICK_PROMPTS,
  ECHO_WELCOME_MESSAGE,
  generateEchoReply,
} from '../../data/echoKnowledge';
import {
  getSpeechRecognitionCtor,
  hasVoiceForLang,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  queryMicrophonePermission,
  requestMicrophoneAccess,
  speakText,
  stopSpeaking,
} from '../../utils/speech';
import { askGeminiEcho, checkBackendHealth } from '../../utils/gemini';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatTime, generateId } from '../../utils/format';

function formatEchoApiFailure(reason, detail, language) {
  const isTe = language === 'te';
  const isTen = language === 'tenglish';
  if (reason === 'missing_key') {
    return isTe
      ? 'బ్యాకెండ్ .env.local లో GEMINI_API_KEY సెట్ చేయలేదు'
      : isTen
      ? 'Backend .env.local lo GEMINI_API_KEY configure kaaledu'
      : 'GEMINI_API_KEY not configured on backend (.env.local)';
  }
  if (reason === 'backend_unreachable') {
    return isTe
      ? 'లోకల్ SONIQ బ్యాకెండ్ (port 8787) నడవడం లేదు — npm run server ప్రారంభించండి'
      : isTen
      ? 'Local SONIQ backend (port 8787) run avvatledu — npm run server start cheyandi'
      : 'Local SONIQ backend (port 8787) is unreachable — run npm run server';
  }
  if (reason === 'http_400' || reason === 'http_404') {
    return `${reason}${detail ? `: ${detail}` : ''} (permanent config/model error — no retry)`;
  }
  if (reason === 'http_401' || reason === 'http_403') {
    return isTe
      ? `${reason}: API కీ తిరస్కరించబడింది లేదా అనుమతి లేదు`
      : isTen
      ? `${reason}: API key reject ayindi leda permission ledu`
      : `${reason}: API key rejected or lacks Gemini API permission`;
  }
  if (reason === 'http_429') {
    return isTe
      ? 'HTTP 429: Gemini API పరిమితి పూర్తయింది'
      : isTen
      ? 'HTTP 429: Gemini API rate limit / quota daatindi'
      : 'HTTP 429: Gemini API rate limit or quota exceeded';
  }
  if (reason === 'timeout') {
    return isTe
      ? 'Gemini బ్యాకెండ్ సమయం ముగిసింది (timeout)'
      : isTen
      ? 'Gemini backend response late ayindi (timeout)'
      : 'Backend request to Gemini timed out';
  }
  if (reason === 'offline') {
    return isTe ? 'పరికరం ఆఫ్‌లైన్‌లో ఉంది' : isTen ? 'Device offline lo undi' : 'Device is offline';
  }
  return detail ? `${reason}: ${detail}` : reason;
}

export function EchoAssistant({
  history,
  language,
  isOffline = false,
  onLanguageChange,
  onAppendMessages,
  onLogActivity,
  onClearHistory,
  onQuickReportHazard,
  onToast,
}) {
  const { t } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [interimText, setInterimText] = useState('');
  const [micNote, setMicNote] = useState('');
  const [micState, setMicState] = useState('prompt'); // granted | prompt | denied | network | unsupported
  const [backendStatus, setBackendStatus] = useState({
    reachable: false,
    geminiConfigured: false,
    model: '',
  });
  const [fallbackNote, setFallbackNote] = useState('');
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  const recognitionRef = useRef(null);
  const isStartingRef = useRef(false);
  const messagesEndRef = useRef(null);

  const sttSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();
  const activeLangMeta = ECHO_LANGUAGES.find((l) => l.id === language) || ECHO_LANGUAGES[0];

  // Check real backend & Gemini key status (never exposes key to browser)
  useEffect(() => {
    let active = true;
    const probe = async () => {
      if (isOffline) {
        if (active) setBackendStatus({ reachable: false, geminiConfigured: false, model: '' });
        return;
      }
      const res = await checkBackendHealth();
      if (active) setBackendStatus(res);
    };
    probe();
    return () => {
      active = false;
    };
  }, [isOffline]);

  // Check real microphone permission status
  useEffect(() => {
    let active = true;
    if (!sttSupported) {
      setMicState('unsupported');
      return undefined;
    }
    queryMicrophonePermission().then((state) => {
      if (!active) return;
      setMicState(state === 'denied' ? 'denied' : state === 'granted' ? 'granted' : 'prompt');
    });
    return () => {
      active = false;
    };
  }, [sttSupported]);

  // Track browser voices asynchronously loaded by Chrome/Edge
  useEffect(() => {
    if (!ttsSupported) return undefined;
    const handleVoices = () => setVoicesLoaded((v) => !v);
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoices);
    };
  }, [ttsSupported]);

  // Cleanly stop active recognition when switching language
  useEffect(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setIsListening(false);
      setInterimText('');
    }
  }, [language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history.length, isProcessing]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      stopSpeaking();
    };
  }, []);

  const hasTeluguVoice = ttsSupported ? hasVoiceForLang('te-IN') : false;
  void voicesLoaded;

  const stopRecognitionSafely = () => {
    isStartingRef.current = false;
    const inst = recognitionRef.current;
    recognitionRef.current = null;
    if (inst) {
      try {
        inst.onend = null;
        inst.onerror = null;
        inst.onresult = null;
        inst.stop();
      } catch {
        try {
          inst.abort();
        } catch {
          // ignore
        }
      }
    }
    setIsListening(false);
    setInterimText('');
  };

  const speakResponse = (msg) => {
    if (!ttsSupported || !voiceOutputEnabled) return;
    const speechSource = msg.speechText || `${msg.text} ${msg.steps?.[0] || ''}`.trim();
    const targetLang = msg.language === 'tenglish' ? 'te-IN' : activeLangMeta.ttsLang;
    speakText(speechSource, targetLang, {
      fallbackLang: activeLangMeta.voiceFallback,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleSubmitMessage = async (rawText, inputMode = 'text') => {
    const text = (rawText || '').trim();
    if (!text || isProcessing) return;

    setMicNote('');
    setInterimText('');
    setFallbackNote('');
    setInputText('');

    const now = Date.now();
    const userMsg = {
      id: generateId('USR'),
      sender: 'worker',
      language,
      timestamp: now,
      text,
    };

    const nextHistory = [...history, userMsg];
    onAppendMessages([userMsg]);

    let reply;
    let simulatedAI = true;

    if (!isOffline) {
      setIsProcessing(true);
      const apiResult = await askGeminiEcho(text, language, nextHistory);
      setIsProcessing(false);

      if (apiResult.ok) {
        reply = apiResult.reply;
        simulatedAI = false;
      } else {
        const readableReason = formatEchoApiFailure(apiResult.reason, apiResult.detail, language);
        setFallbackNote(t('echoExtra.fallbackNote', { reason: readableReason }));
        reply = generateEchoReply(text, language);
        simulatedAI = true;
      }
    } else {
      reply = generateEchoReply(text, language);
      simulatedAI = true;
    }

    const echoMsg = {
      id: generateId('ECH'),
      sender: 'echo',
      language,
      timestamp: Date.now(),
      text: reply.text,
      steps: reply.steps,
      speechText: reply.speechText,
      severity: reply.severity,
      category: reply.category,
      ruleId: reply.ruleId,
      canReportHazard: reply.canReportHazard,
      sourcePrompt: text,
      simulatedAI,
    };

    onAppendMessages([echoMsg]);
    onLogActivity?.({
      query: text,
      language,
      inputMode,
      ruleId: reply.ruleId,
      severity: reply.severity,
      timestamp: now,
      simulatedAI,
    });
    speakResponse(echoMsg);
  };

  const handleToggleListening = async () => {
    // Stop immediately if already listening
    if (isListening || recognitionRef.current) {
      const currentTranscript = interimText.trim();
      stopRecognitionSafely();
      if (currentTranscript) {
        handleSubmitMessage(currentTranscript, 'voice');
      }
      return;
    }

    if (isStartingRef.current) return;

    if (!sttSupported) {
      setMicState('unsupported');
      setMicNote(t('echo.sttUnsupported'));
      return;
    }

    if (isOffline) {
      setMicNote(
        language === 'te'
          ? 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు — బ్రౌజర్ వాయిస్ గుర్తింపు ఆఫ్‌లైన్‌లో పనిచేయదు.'
          : language === 'tenglish'
          ? 'Meeru offline lo unnaru — browser voice recognition offline lo pani cheyadu.'
          : 'You are offline — browser cloud speech recognition is unavailable offline.'
      );
      return;
    }

    stopSpeaking();
    setIsSpeaking(false);
    setMicNote('');
    isStartingRef.current = true;

    // Request real microphone permission first so denials are reported accurately
    const perm = await requestMicrophoneAccess();
    if (!perm.ok) {
      isStartingRef.current = false;
      if (perm.reason === 'not-allowed') {
        setMicState('denied');
        setMicNote(t('echo.micDenied'));
      } else {
        setMicState('unsupported');
        setMicNote(t('echo.micStartError'));
      }
      return;
    }
    setMicState('granted');

    // Guard against stale instance
    stopRecognitionSafely();

    const Ctor = getSpeechRecognitionCtor();
    const recognition = new Ctor();
    recognition.lang = activeLangMeta.recognitionLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';
    let latestTranscript = '';

    recognition.onstart = () => {
      isStartingRef.current = false;
      setIsListening(true);
      setMicNote('');
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalTranscript += `${piece} `;
        } else {
          interim += piece;
        }
      }
      latestTranscript = (finalTranscript || interim).trim();
      setInterimText(latestTranscript);
    };

    recognition.onerror = (event) => {
      isStartingRef.current = false;
      recognitionRef.current = null;
      setIsListening(false);
      setInterimText('');

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicState('denied');
        setMicNote(t('echo.micDenied'));
      } else if (event.error === 'network') {
        setMicState('network');
        setMicNote(t('echoStatus.networkCompactNote'));
      } else if (event.error === 'no-speech') {
        setMicNote(t('echo.noSpeech'));
      } else if (event.error === 'audio-capture') {
        setMicState('unsupported');
        setMicNote(t('echo.micStartError'));
      } else if (event.error !== 'aborted') {
        setMicNote(t('echo.micError', { error: event.error }));
      }
    };

    recognition.onend = () => {
      isStartingRef.current = false;
      recognitionRef.current = null;
      setIsListening(false);
      const cleaned = (finalTranscript || latestTranscript).trim();
      setInterimText('');
      if (cleaned) {
        handleSubmitMessage(cleaned, 'voice');
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      stopRecognitionSafely();
      setMicNote(t('echo.micStartError'));
    }
  };

  const handleToggleVoiceOutput = () => {
    if (voiceOutputEnabled) {
      stopSpeaking();
      setIsSpeaking(false);
      setVoiceOutputEnabled(false);
      onToast?.(t('toasts.voiceMuted'));
    } else {
      setVoiceOutputEnabled(true);
      onToast?.(t('toasts.voiceEnabled'));
    }
  };

  const stageState = isListening
    ? 'listening'
    : isProcessing
    ? 'speaking'
    : isSpeaking
    ? 'speaking'
    : 'idle';

  // Separate honest status labels for Microphone vs AI Engine
  const micBadgeLabel = isListening
    ? t('echoStatus.micListening')
    : isProcessing
    ? t('echoStatus.micProcessing')
    : isSpeaking
    ? t('echoStatus.micSpeaking')
    : isOffline
    ? t('echoStatus.micOffline')
    : micState === 'denied'
    ? t('echoStatus.micDenied')
    : micState === 'network'
    ? t('echoStatus.micNetworkIssue')
    : micState === 'unsupported'
    ? t('echoStatus.micUnavailable')
    : micState === 'granted'
    ? t('echoStatus.micGranted')
    : t('echoStatus.micPrompt');

  const micBadgeTone =
    micState === 'denied' || micState === 'unsupported'
      ? 'critical'
      : isListening
      ? 'active-amber'
      : micState === 'network' || isOffline
      ? 'active-amber'
      : isSpeaking || isProcessing
      ? 'steel'
      : 'safe';

  const aiBadgeLabel = isOffline
    ? t('echoStatus.aiOffline')
    : !backendStatus.reachable
    ? t('echoStatus.aiUnreachable')
    : !backendStatus.geminiConfigured
    ? t('echoStatus.aiNoKey')
    : t('echoStatus.aiLive');

  const aiBadgeTone =
    !isOffline && backendStatus.reachable && backendStatus.geminiConfigured ? 'safe' : 'active-amber';

  const getMessageDisplay = (msg) => {
    if (msg.isWelcome || msg.id === 'MSG-INIT') {
      const w = ECHO_WELCOME_MESSAGE[language] || ECHO_WELCOME_MESSAGE.en;
      return {
        text: w.text,
        steps: w.steps,
        speechText: w.speechText || `${w.text} ${w.steps?.[0] || ''}`.trim(),
        language,
      };
    }
    return msg;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Sparkles size={13} />
            {t('echo.eyebrow')}
          </div>
          <h1 className="page-title">{t('echo.title')}</h1>
          <p className="page-desc">{t('echo.desc')}</p>
        </div>
      </div>

      <div className="echo-layout">
        {/* Left Voice Console */}
        <section className="echo-console" aria-label={t('echo.title')}>
          <div className="echo-console-top">
            <div className="echo-id">
              <EchoMark size={34} />
              <div>
                <div className="echo-id-title">ECHO</div>
                <div className="echo-id-sub">{t('echo.subTitle')}</div>
              </div>
            </div>

            <button
              type="button"
              className="echo-audio-toggle"
              onClick={handleToggleVoiceOutput}
              aria-pressed={voiceOutputEnabled}
            >
              {voiceOutputEnabled && ttsSupported ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{voiceOutputEnabled && ttsSupported ? t('echo.audioOn') : t('echo.muted')}</span>
            </button>
          </div>

          {/* Separate Microphone & AI Engine Status Pills */}
          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
            }}
          >
            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                padding: '7px 9px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <span style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', color: '#9cb0c4', textTransform: 'uppercase' }}>
                {t('echoStatus.micStatusLabel')}
              </span>
              <span className={`status-pill ${micBadgeTone}`} style={{ fontSize: '0.68rem', padding: '2px 7px' }}>
                <span className="dot" />
                <span>{micBadgeLabel}</span>
              </span>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                padding: '7px 9px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <span style={{ fontSize: '0.64rem', fontFamily: 'var(--font-mono)', color: '#9cb0c4', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Cpu size={10} />
                {t('echoStatus.aiStatusLabel')}
              </span>
              <span className={`status-pill ${aiBadgeTone}`} style={{ fontSize: '0.68rem', padding: '2px 7px' }}>
                <span className="dot" />
                <span>{aiBadgeLabel}</span>
              </span>
            </div>
          </div>

          {/* Language Selector */}
          <div style={{ width: '100%' }}>
            <div className="echo-lang-bar" role="group" aria-label={t('echo.chooseLangAria')}>
              {ECHO_LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  className={`echo-lang-btn${language === lang.id ? ' active' : ''}`}
                  onClick={() => onLanguageChange(lang.id)}
                  aria-pressed={language === lang.id}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Large Circular Orange Mic Orb */}
          <div className={`echo-mic-stage ${stageState}`}>
            <span className="echo-ring r1" aria-hidden="true" />
            <span className="echo-ring r2" aria-hidden="true" />
            <button
              type="button"
              className={`echo-mic-btn ${isListening ? 'listening' : isSpeaking || isProcessing ? 'speaking' : ''}`}
              onClick={handleToggleListening}
              disabled={isProcessing}
              aria-label={isListening ? t('echo.stopListeningAria') : t('echo.startListeningAria')}
            >
              {isProcessing ? (
                <Loader2 size={34} style={{ animation: 'spin 1s linear infinite' }} />
              ) : isListening ? (
                <MicOff size={34} />
              ) : (
                <Mic size={34} />
              )}
              <span>
                {isProcessing
                  ? t('echoStatus.micProcessing')
                  : isListening
                  ? t('echo.listening')
                  : isSpeaking
                  ? t('echo.speaking')
                  : t('echo.tapToSpeak')}
              </span>
            </button>
          </div>

          {/* State Readout */}
          <div className="echo-state-readout" aria-live="polite">
            <div className="echo-state-label">
              {isListening && (
                <span className="eq-bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              )}
              {isSpeaking && (
                <span className="eq-bars speaking" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              )}
              <span>
                {isProcessing
                  ? t('echoStatus.processingState')
                  : isListening
                  ? t('echo.listeningLang', { lang: activeLangMeta.recognitionLang })
                  : isSpeaking
                  ? t('echo.echoSpeaking')
                  : t('echo.readyState')}
              </span>
            </div>
            <p className="echo-state-hint">
              {isListening
                ? t('echo.hintListening')
                : isSpeaking
                ? t('echo.hintSpeaking')
                : t('echo.hintIdle')}
            </p>
          </div>

          {isListening && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleToggleListening}
            >
              <MicOff size={14} /> {t('echoStatus.stopListeningBtn')}
            </button>
          )}

          {isSpeaking && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                stopSpeaking();
                setIsSpeaking(false);
              }}
            >
              <VolumeX size={14} /> {t('echo.stopSpeaking')}
            </button>
          )}

          {/* Prominent Live Transcription Panel */}
          {(isListening || interimText) && (
            <div className="echo-interim" aria-live="polite" style={{ textAlign: 'left' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.66rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#f0b084',
                  marginBottom: 4,
                  fontStyle: 'normal',
                }}
              >
                {t('echoExtra.liveTranscriptLabel')}
              </div>
              <div>{interimText ? `“${interimText}”` : t('echoExtra.listeningPlaceholder')}</div>
            </div>
          )}

          {/* Calm, compact mic/network notice */}
          {micNote && (
            <div
              className="echo-capability-note"
              style={{ borderColor: 'rgba(201, 106, 50, 0.45)', color: '#f3d1b7' }}
              role="status"
            >
              <AlertTriangle size={14} />
              <span>{micNote}</span>
            </div>
          )}

          {/* Clear assistance disclaimer */}
          <div className="echo-capability-note">
            <ShieldAlert size={14} />
            <span>
              {t('echoStatus.aiDisclaimer')}
              {(language === 'te' || language === 'tenglish') && ttsSupported && !hasTeluguVoice
                ? ` ${t('echo.noTeluguVoiceNote')}`
                : ''}
            </span>
          </div>
        </section>

        {/* Right Conversation Panel */}
        <section className="echo-chat-panel" aria-label={t('echo.historyTitle')}>
          <div className="echo-chat-header">
            <div>
              <h3>{t('echo.historyTitle')}</h3>
              <p>{t('echo.historySub', { count: history.length })}</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                stopSpeaking();
                setIsSpeaking(false);
                onClearHistory();
              }}
            >
              <Trash2 size={14} />
              {t('echo.clearChat')}
            </button>
          </div>

          {/* Quick Prompts */}
          <div className="echo-prompts-strip" aria-label={t('echo.promptsAria')}>
            {(ECHO_QUICK_PROMPTS[language] || ECHO_QUICK_PROMPTS.en).map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="echo-prompt-chip"
                onClick={() => handleSubmitMessage(prompt, 'text')}
                disabled={isProcessing}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="echo-messages">
            {history.map((rawMsg) => {
              const msg = getMessageDisplay(rawMsg);
              const msgLangBadge =
                msg.language === 'te' ? 'తెలుగు' : msg.language === 'tenglish' ? 'Tenglish' : 'EN';
              return (
                <article
                  key={rawMsg.id}
                  className={`echo-msg ${rawMsg.sender}${
                    rawMsg.severity ? ` severity-${rawMsg.severity}` : ''
                  }`}
                >
                  <div className="echo-msg-meta">
                    <span>{rawMsg.sender === 'echo' ? 'ECHO' : t('echo.youLabel')}</span>
                    <span>·</span>
                    <span>{formatTime(rawMsg.timestamp)}</span>
                    <span>·</span>
                    <span>{msgLangBadge}</span>
                    {rawMsg.sender === 'echo' && !rawMsg.isWelcome && rawMsg.id !== 'MSG-INIT' && (
                      <>
                        <span>·</span>
                        <span>
                          {rawMsg.simulatedAI === false
                            ? t('echoExtra.liveAiBadge')
                            : t('echoExtra.simulatedAiBadge')}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="echo-bubble">
                    <p>{msg.text}</p>
                    {msg.steps && msg.steps.length > 0 && (
                      <ul className="echo-steps">
                        {msg.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {rawMsg.sender === 'echo' && (
                    <div className="echo-bubble-actions">
                      {ttsSupported && (
                        <button
                          type="button"
                          className="echo-mini-btn"
                          onClick={() => speakResponse(msg)}
                        >
                          <RotateCcw size={12} />
                          {t('echo.replayVoice')}
                        </button>
                      )}
                      {rawMsg.canReportHazard && (
                        <button
                          type="button"
                          className="echo-mini-btn report"
                          onClick={() =>
                            onQuickReportHazard({
                              category: rawMsg.category,
                              description: rawMsg.sourcePrompt || msg.text,
                            })
                          }
                        >
                          <AlertTriangle size={12} />
                          {t('echo.logHazard')}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {isProcessing && (
              <div className="echo-msg echo">
                <div className="echo-bubble" style={{ fontStyle: 'italic', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
                  {t('echoExtra.thinking')}
                </div>
              </div>
            )}

            {fallbackNote && (
              <div className="proto-notice amber" style={{ fontSize: '0.78rem' }} role="status">
                {fallbackNote}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Text Input Fallback */}
          <form
            className="echo-composer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmitMessage(inputText, 'text');
            }}
          >
            <label htmlFor="echo-text-input" className="sr-only">
              {t('echo.inputAria')}
            </label>
            <input
              id="echo-text-input"
              type="text"
              className="input"
              placeholder={t('echo.inputPlaceholder')}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={!inputText.trim() || isProcessing}>
              <Send size={16} />
              {t('common.send')}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
